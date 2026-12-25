//! Links one person's devices, so they can send each other text without a
//! server that can read it. A trial: see README.md for what is missing.
//!
//! Each device has its own key, which is not a wallet key. A connection only
//! opens if the other side holds the key it was dialled by, and the computer
//! only accepts devices that have shown its one-time code.

use std::{
    collections::{HashMap, VecDeque},
    path::{Path, PathBuf},
    sync::{Arc, Mutex, MutexGuard},
    time::{Duration, Instant},
};

use anyhow::{bail, ensure, Context, Result};
use data_encoding::BASE32_NOPAD;
use iroh::{
    endpoint::{presets, Connection, RecvStream, SendStream},
    Endpoint, EndpointAddr, EndpointId, SecretKey,
};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use subtle::ConstantTimeEq;
use tokio::{sync::mpsc, time::timeout};

pub use iroh::RelayMode;

const PROTOCOL: &[u8] = b"iani/link-trial/0";
const CODE_PREFIX: &str = "IANILINK0";
/// How long a pairing code works. It also stops working once used.
pub const CODE_LIFETIME: Duration = Duration::from_secs(300);
/// Longest text in one message, in bytes.
pub const MAX_TEXT: usize = 64 * 1024;
const MAX_HELLO: usize = 1024;
const PATIENCE: Duration = Duration::from_secs(10);
const REMEMBERED: usize = 1024;

const NOT_PAIRED: u32 = 1;
const REMOVED: u32 = 2;

type Secret = [u8; 16];

#[derive(Serialize, Deserialize)]
struct Hello {
    name: String,
    secret: Option<Secret>,
}

#[derive(Serialize, Deserialize)]
struct Message {
    id: [u8; 16],
    text: String,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct Peer {
    pub name: String,
    /// Where to dial it. Only the side that scanned the code knows this.
    addr: Option<EndpointAddr>,
}

#[derive(Serialize, Deserialize)]
struct Saved {
    key: [u8; 32],
    peers: HashMap<EndpointId, Peer>,
}

#[derive(Debug, PartialEq)]
pub enum Event {
    Paired { peer: EndpointId, name: String },
    Connected { peer: EndpointId },
    Disconnected { peer: EndpointId },
    Text { peer: EndpointId, text: String },
}

struct Shared {
    endpoint: Endpoint,
    name: String,
    file: PathBuf,
    peers: Mutex<HashMap<EndpointId, Peer>>,
    invite: Mutex<Option<(Secret, Instant)>>,
    live: Mutex<HashMap<EndpointId, Connection>>,
    seen: Mutex<VecDeque<(EndpointId, [u8; 16])>>,
    events: mpsc::UnboundedSender<Event>,
}

#[derive(Clone)]
pub struct Link(Arc<Shared>);

fn lock<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

/// Other devices choose their names and texts, so they must not be able to
/// send commands to a terminal.
fn printable(text: &str, keep_lines: bool) -> String {
    text.chars()
        .filter(|c| !c.is_control() || (keep_lines && matches!(c, '\n' | '\t')))
        .collect()
}

fn short_name(name: &str) -> String {
    printable(name, false).chars().take(40).collect()
}

impl Link {
    /// Opens the device whose key and paired devices are kept in `folder`,
    /// making a new one the first time.
    pub async fn open(
        folder: &Path,
        name: &str,
        relays: RelayMode,
    ) -> Result<(Self, mpsc::UnboundedReceiver<Event>)> {
        let builder = Endpoint::builder(presets::Minimal).relay_mode(relays);
        Self::open_with(folder, name, builder).await
    }

    /// The same, for tests that need to change how the network is reached.
    pub async fn open_with(
        folder: &Path,
        name: &str,
        builder: iroh::endpoint::Builder,
    ) -> Result<(Self, mpsc::UnboundedReceiver<Event>)> {
        std::fs::create_dir_all(folder)?;
        let file = folder.join("device");
        let saved = match std::fs::read(&file) {
            Ok(bytes) => postcard::from_bytes(&bytes).context("the device file is damaged")?,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Saved {
                key: rand::random(),
                peers: HashMap::new(),
            },
            Err(e) => return Err(e.into()),
        };
        let endpoint = builder
            .secret_key(SecretKey::from_bytes(&saved.key))
            .alpns(vec![PROTOCOL.to_vec()])
            .bind()
            .await?;
        let (events, inbox) = mpsc::unbounded_channel();
        let link = Self(Arc::new(Shared {
            endpoint,
            name: short_name(name),
            file,
            peers: Mutex::new(saved.peers),
            invite: Mutex::default(),
            live: Mutex::default(),
            seen: Mutex::default(),
            events,
        }));
        link.save()?;
        tokio::spawn(link.clone().accept());
        for (id, peer) in link.peers() {
            if let Some(addr) = peer.addr {
                tokio::spawn(link.clone().stay_connected(id, addr));
            }
        }
        Ok((link, inbox))
    }

    pub fn id(&self) -> EndpointId {
        self.0.endpoint.id()
    }

    pub fn peers(&self) -> HashMap<EndpointId, Peer> {
        lock(&self.0.peers).clone()
    }

    pub fn is_connected(&self, peer: EndpointId) -> bool {
        lock(&self.0.live).contains_key(&peer)
    }

    /// Makes a code for one new device. A new code replaces the last one.
    pub async fn invite(&self) -> String {
        // Without a relay the code still works on the same network.
        let _ = timeout(PATIENCE, self.0.endpoint.online()).await;
        let secret: Secret = rand::random();
        *lock(&self.0.invite) = Some((secret, Instant::now()));
        let body = postcard::to_stdvec(&(self.0.endpoint.addr(), secret)).expect("plain data");
        format!("{CODE_PREFIX}{}", BASE32_NOPAD.encode(&body))
    }

    /// Pairs with the computer that made this code.
    pub async fn join(&self, code: &str) -> Result<EndpointId> {
        let code: String = code.split_whitespace().collect::<String>().to_uppercase();
        let body = code.strip_prefix(CODE_PREFIX);
        let body = body.context("this is not a link code")?;
        let body = BASE32_NOPAD.decode(body.as_bytes());
        let body = body.context("the code is damaged or cut short")?;
        let (addr, secret): (EndpointAddr, Secret) =
            postcard::from_bytes(&body).context("the code is damaged or cut short")?;
        let id = addr.id;
        ensure!(id != self.id(), "this code is from this device");
        let (conn, name) = self.dial(addr.clone(), Some(secret)).await?;
        let peer = Peer {
            name: name.clone(),
            addr: Some(addr.clone()),
        };
        let known = lock(&self.0.peers).insert(id, peer).is_some();
        self.save()?;
        self.tell(Event::Paired { peer: id, name });
        self.serve(conn);
        if !known {
            tokio::spawn(self.clone().stay_connected(id, addr));
        }
        Ok(id)
    }

    /// Removes a device and cuts it off at once.
    pub fn forget(&self, peer: EndpointId) -> Result<()> {
        lock(&self.0.peers).remove(&peer);
        if let Some(conn) = lock(&self.0.live).remove(&peer) {
            conn.close(REMOVED.into(), b"removed");
        }
        self.save()
    }

    /// Returns once the other device has the text. Waits a little for a
    /// device that is reconnecting.
    pub async fn send(&self, peer: EndpointId, text: &str) -> Result<()> {
        ensure!(
            text.len() <= MAX_TEXT,
            "this text is too long for one message"
        );
        let message = postcard::to_stdvec(&Message {
            id: rand::random(),
            text: text.into(),
        })?;
        let deadline = Instant::now() + PATIENCE * 2;
        while Instant::now() < deadline {
            ensure!(
                lock(&self.0.peers).contains_key(&peer),
                "that device is not paired"
            );
            let conn = lock(&self.0.live).get(&peer).cloned();
            if let Some(conn) = conn {
                // A repeat keeps its id, so the other side shows it once.
                if let Ok(Ok(())) = timeout(PATIENCE, deliver(&conn, &message)).await {
                    return Ok(());
                }
            }
            tokio::time::sleep(Duration::from_millis(250)).await;
        }
        bail!("the other device can't be reached")
    }

    /// How messages travel right now: "direct" or "relay", and the delay.
    pub fn route(&self, peer: EndpointId) -> Option<(&'static str, Duration)> {
        let conn = lock(&self.0.live).get(&peer).cloned()?;
        let paths = conn.paths();
        let path = paths.iter().find(|p| p.is_selected())?;
        let kind = if path.is_relay() { "relay" } else { "direct" };
        Some((kind, path.rtt()))
    }

    pub async fn close(&self) {
        self.0.endpoint.close().await;
    }

    fn tell(&self, event: Event) {
        let _ = self.0.events.send(event);
    }

    /// Written beside the old file and moved over it, so a power cut can't
    /// leave half a file.
    fn save(&self) -> Result<()> {
        let peers = lock(&self.0.peers);
        let bytes = postcard::to_stdvec(&Saved {
            key: self.0.endpoint.secret_key().to_bytes(),
            peers: peers.clone(),
        })?;
        let new = self.0.file.with_extension("new");
        let mut options = std::fs::OpenOptions::new();
        options.write(true).create(true).truncate(true);
        #[cfg(unix)]
        std::os::unix::fs::OpenOptionsExt::mode(&mut options, 0o600);
        let mut file = options.open(&new)?;
        std::io::Write::write_all(&mut file, &bytes)?;
        file.sync_all()?;
        drop(file);
        Ok(std::fs::rename(new, &self.0.file)?)
    }

    async fn dial(
        &self,
        addr: EndpointAddr,
        secret: Option<Secret>,
    ) -> Result<(Connection, String)> {
        let hello = Hello {
            name: self.0.name.clone(),
            secret,
        };
        let greet = async {
            let conn = self.0.endpoint.connect(addr, PROTOCOL).await?;
            let (mut send, mut recv) = conn.open_bi().await?;
            write(&mut send, &hello).await?;
            let answer: Hello = read(&mut recv, MAX_HELLO).await?;
            anyhow::Ok((conn, short_name(&answer.name)))
        };
        timeout(PATIENCE * 2, greet)
            .await
            .context("the computer didn't answer")?
            .context("the computer refused, or can't be reached")
    }

    async fn stay_connected(self, id: EndpointId, addr: EndpointAddr) {
        let mut pause = Duration::from_secs(1);
        while lock(&self.0.peers).contains_key(&id) && !self.0.endpoint.is_closed() {
            let live = lock(&self.0.live).get(&id).cloned();
            if let Some(conn) = live {
                conn.closed().await;
                pause = Duration::from_secs(1);
            } else if let Ok((conn, _)) = self.dial(addr.clone(), None).await {
                self.serve(conn);
                continue;
            } else {
                pause = (pause * 2).min(Duration::from_secs(30));
            }
            tokio::time::sleep(pause).await;
        }
    }

    async fn accept(self) {
        while let Some(incoming) = self.0.endpoint.accept().await {
            let link = self.clone();
            tokio::spawn(async move {
                let Ok(Ok(conn)) = timeout(PATIENCE, incoming).await else {
                    return;
                };
                match timeout(PATIENCE, link.admit(&conn)).await {
                    Ok(Ok(())) => link.serve(conn),
                    _ => conn.close(NOT_PAIRED.into(), b"not paired"),
                }
            });
        }
    }

    /// Lets in a device that is paired, or that shows the current code.
    async fn admit(&self, conn: &Connection) -> Result<()> {
        let id = conn.remote_id();
        let (mut send, mut recv) = conn.accept_bi().await?;
        let hello: Hello = read(&mut recv, MAX_HELLO).await?;
        if let Some(secret) = hello.secret {
            ensure!(self.use_code(&secret), "wrong, used or expired code");
            let name = short_name(&hello.name);
            let peer = Peer {
                name: name.clone(),
                addr: None,
            };
            lock(&self.0.peers).insert(id, peer);
            self.save()?;
            self.tell(Event::Paired { peer: id, name });
        }
        ensure!(lock(&self.0.peers).contains_key(&id), "not paired");
        let answer = Hello {
            name: self.0.name.clone(),
            secret: None,
        };
        write(&mut send, &answer).await
    }

    fn use_code(&self, secret: &Secret) -> bool {
        let mut invite = lock(&self.0.invite);
        let good = invite.as_ref().is_some_and(|(expected, made)| {
            made.elapsed() < CODE_LIFETIME && bool::from(expected.ct_eq(secret))
        });
        if good {
            *invite = None;
        }
        good
    }

    /// Takes texts from an admitted device until the connection ends.
    fn serve(&self, conn: Connection) {
        let id = conn.remote_id();
        {
            // Checked under the lock, so `forget` can't miss this connection.
            let mut live = lock(&self.0.live);
            if !lock(&self.0.peers).contains_key(&id) {
                return conn.close(REMOVED.into(), b"removed");
            }
            live.insert(id, conn.clone());
        }
        self.tell(Event::Connected { peer: id });
        let link = self.clone();
        tokio::spawn(async move {
            while let Ok((mut send, mut recv)) = conn.accept_bi().await {
                let received = timeout(PATIENCE, read(&mut recv, MAX_TEXT + 64)).await;
                let Ok(Ok(Message { id: number, text })) = received else {
                    continue;
                };
                if link.is_new(id, number) {
                    let text = printable(&text, true);
                    link.tell(Event::Text { peer: id, text });
                }
                let _ = write(&mut send, &true).await;
            }
            let mut live = lock(&link.0.live);
            if live.get(&id).map(Connection::stable_id) == Some(conn.stable_id()) {
                live.remove(&id);
            }
            if !live.contains_key(&id) {
                link.tell(Event::Disconnected { peer: id });
            }
        });
    }

    fn is_new(&self, peer: EndpointId, number: [u8; 16]) -> bool {
        let mut seen = lock(&self.0.seen);
        if seen.contains(&(peer, number)) {
            return false;
        }
        if seen.len() == REMEMBERED {
            seen.pop_front();
        }
        seen.push_back((peer, number));
        true
    }
}

async fn deliver(conn: &Connection, message: &[u8]) -> Result<()> {
    let (mut send, mut recv) = conn.open_bi().await?;
    send.write_all(message).await?;
    send.finish()?;
    ensure!(read::<bool>(&mut recv, 1).await?, "not accepted");
    Ok(())
}

async fn write(send: &mut SendStream, value: &impl Serialize) -> Result<()> {
    send.write_all(&postcard::to_stdvec(value)?).await?;
    Ok(send.finish()?)
}

async fn read<T: DeserializeOwned>(recv: &mut RecvStream, limit: usize) -> Result<T> {
    Ok(postcard::from_bytes(&recv.read_to_end(limit).await?)?)
}
