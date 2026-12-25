//! Finding other nodes, the way Bitcoin Core does.
//!
//! The SDK already asks its peers for more peers. This adds the other three:
//! remembering peers between runs, looking up seeds in DNS, and asking the
//! router to let other nodes in.

use std::{
    collections::{BTreeMap, HashSet},
    fs, io,
    net::{IpAddr, Ipv4Addr, SocketAddr},
    num::NonZeroU16,
    path::{Path, PathBuf},
    sync::Arc,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use futures::StreamExt;
use hickory_resolver::{proto::rr::RData, TokioResolver};
use iani_runtime::opaque::Block;
use sc_network::{
    config::MultiaddrWithPeerId, multiaddr::Protocol, service::traits::NetworkService, DhtEvent,
    Event, Multiaddr, PeerId,
};
use sc_network_sync::SyncingService;

const LOG: &str = "peers";
const FILE: &str = "peers.txt";

/// How often to save peers, how long an address is kept after it last worked,
/// and how long to wait before asking DNS. All three are Bitcoin Core's.
const SAVE_EVERY: Duration = Duration::from_secs(15 * 60);
const FORGET_AFTER: Duration = Duration::from_secs(30 * 24 * 60 * 60);
const DNS_DELAY: Duration = Duration::from_secs(11);

/// How often to look while there is no peer to save.
const RETRY_EVERY: Duration = Duration::from_secs(60);
/// DNS is skipped with at least this many peers, so that seed operators don't
/// learn about every start of every node.
const ENOUGH_PEERS: usize = 2;
const MAX_SAVED: usize = 1000;
/// A peer reports its own addresses, so one peer must not fill the file.
const MAX_PER_PEER: usize = 8;
const MAX_PER_SEED: usize = 32;

/// How long the router keeps the port open for, and how often to ask again.
/// Also Bitcoin Core's.
const LEASE: Duration = Duration::from_secs(40 * 60);
const RENEW_EVERY: Duration = Duration::from_secs(20 * 60);

/// Addresses that worked, and when each last did, in seconds since 1970.
#[derive(Debug, Default, PartialEq)]
struct Saved(BTreeMap<String, u64>);

impl Saved {
    /// Reads lines of `<seconds> <address>`, skipping any it can't use.
    fn parse(text: &str, now: u64) -> Self {
        let mut saved = Self::default();
        for line in text.lines() {
            let Some((seen, address)) = line.split_once(' ') else {
                continue;
            };
            let (Ok(seen), Ok(address)) = (seen.parse(), address.parse::<MultiaddrWithPeerId>())
            else {
                continue;
            };
            // A clock that was wrong once must not keep an address for ever.
            saved.0.insert(address.to_string(), now.min(seen));
        }
        saved.trim(now);
        saved
    }

    fn trim(&mut self, now: u64) {
        self.0
            .retain(|_, seen| now.saturating_sub(*seen) <= FORGET_AFTER.as_secs());
        if self.0.len() > MAX_SAVED {
            let mut newest: Vec<_> = std::mem::take(&mut self.0).into_iter().collect();
            newest.sort_by_key(|(_, seen)| std::cmp::Reverse(*seen));
            newest.truncate(MAX_SAVED);
            self.0 = newest.into_iter().collect();
        }
    }

    fn add(&mut self, peer_id: PeerId, addresses: Vec<Multiaddr>, now: u64) {
        for multiaddr in addresses.into_iter().take(MAX_PER_PEER) {
            // Some addresses already end in the peer's identity.
            let multiaddr = multiaddr
                .iter()
                .filter(|part| !matches!(part, Protocol::P2p(_)))
                .collect();
            let address = MultiaddrWithPeerId { multiaddr, peer_id };
            self.0.insert(address.to_string(), now);
        }
        self.trim(now);
    }

    fn addresses(&self) -> impl Iterator<Item = MultiaddrWithPeerId> + '_ {
        self.0.keys().filter_map(|address| address.parse().ok())
    }

    /// Writes a new file and swaps it in, so a crash can't leave half of one.
    fn write(&self, path: &Path) -> io::Result<()> {
        let text: String = self
            .0
            .iter()
            .map(|(address, seen)| format!("{seen} {address}\n"))
            .collect();
        let new = path.with_extension("new");
        fs::write(&new, text)?;
        fs::rename(new, path)
    }
}

fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |time| time.as_secs())
}

/// Tries the peers this node knew last time, then DNS if that wasn't enough,
/// and keeps saving the peers it is connected to.
pub async fn find(
    network: Arc<dyn NetworkService>,
    sync: Arc<SyncingService<Block>>,
    folder: Option<PathBuf>,
    dns_seeds: Vec<String>,
) {
    let path = folder.map(|folder| folder.join(FILE));
    let text = path.as_ref().and_then(|path| fs::read_to_string(path).ok());
    let mut saved = Saved::parse(&text.unwrap_or_default(), now());
    if !saved.0.is_empty() {
        log::info!(target: LOG, "Trying {} saved addresses", saved.0.len());
        for address in saved.addresses() {
            network.add_known_address(address.peer_id, address.multiaddr);
        }
    }

    tokio::time::sleep(DNS_DELAY).await;
    if sync.num_connected_peers() < ENOUGH_PEERS {
        for seed in &dns_seeds {
            let found = ask_dns(seed).await;
            log::info!(target: LOG, "DNS seed {seed} gave {} addresses", found.len());
            for address in found {
                network.add_known_address(address.peer_id, address.multiaddr);
            }
        }
    }

    let Some(path) = path else { return };
    loop {
        let connected = connected_addresses(&*network, &sync).await;
        let wait = if connected.is_empty() {
            RETRY_EVERY
        } else {
            SAVE_EVERY
        };
        for (peer, addresses) in connected {
            saved.add(peer, addresses, now());
        }
        if let Err(error) = saved.write(&path) {
            log::warn!(target: LOG, "Could not save peers to {}: {error}", path.display());
        }
        tokio::time::sleep(wait).await;
    }
}

/// The addresses of the peers this node is following the chain with. Others
/// that the network mentions may not exist, so they aren't worth saving.
async fn connected_addresses(
    network: &dyn NetworkService,
    sync: &SyncingService<Block>,
) -> Vec<(PeerId, Vec<Multiaddr>)> {
    let connected: HashSet<PeerId> = match sync.peers_info().await {
        Ok(peers) => peers.into_iter().map(|(peer, _)| peer).collect(),
        Err(_) => return Vec::new(),
    };
    if connected.is_empty() {
        return Vec::new();
    }
    let target = PeerId::random();
    let mut events = network.event_stream("iani-peers");
    network.find_closest_peers(target);
    let answer = async {
        while let Some(event) = events.next().await {
            match event {
                Event::Dht(DhtEvent::ClosestPeersFound(to, peers)) if to == target => return peers,
                Event::Dht(DhtEvent::ClosestPeersNotFound(to)) if to == target => break,
                _ => {}
            }
        }
        Vec::new()
    };
    let mut peers = tokio::time::timeout(Duration::from_secs(30), answer)
        .await
        .unwrap_or_default();
    peers.retain(|(peer, addresses)| connected.contains(peer) && !addresses.is_empty());
    peers
}

/// Bitcoin's DNS seeds answer with plain IP addresses. A node here also has to
/// know who it is calling, so these answer with libp2p's `dnsaddr` text records.
async fn ask_dns(seed: &str) -> Vec<MultiaddrWithPeerId> {
    let resolver = match TokioResolver::builder_tokio().and_then(|builder| builder.build()) {
        Ok(resolver) => resolver,
        Err(error) => {
            log::warn!(target: LOG, "Could not use DNS: {error}");
            return Vec::new();
        }
    };
    match resolver.txt_lookup(format!("_dnsaddr.{seed}.")).await {
        Ok(answer) => answer
            .answers()
            .iter()
            .filter_map(|record| match &record.data {
                RData::TXT(text) => parse_dnsaddr(&text.to_string()),
                _ => None,
            })
            .take(MAX_PER_SEED)
            .collect(),
        Err(error) => {
            log::warn!(target: LOG, "DNS seed {seed} did not answer: {error}");
            Vec::new()
        }
    }
}

fn parse_dnsaddr(text: &str) -> Option<MultiaddrWithPeerId> {
    text.strip_prefix("dnsaddr=")?.parse().ok()
}

/// A port that the router passes on to this computer, always under the same
/// number, so the address others have saved keeps working.
pub struct OpenPort {
    port: NonZeroU16,
    router: Router,
}

enum Router {
    /// PCP, or NAT-PMP before it. These are the two that Bitcoin Core uses.
    Pcp(crab_nat::PortMapping),
    /// UPnP, which is all that many home routers speak.
    Upnp(
        igd_next::aio::Gateway<igd_next::aio::tokio::Tokio>,
        SocketAddr,
    ),
}

/// Asks the router to pass connections from the internet to this node, and
/// returns the address others can use.
pub async fn open_port(listen: &[Multiaddr]) -> Option<(OpenPort, Multiaddr)> {
    let port = listen.iter().find_map(tcp_port)?;
    let (router, ip) = match ask_router(port).await {
        Ok(opened) => opened,
        Err(problem) => {
            log::warn!(
                target: LOG,
                "The router did not open port {port} ({problem}). This node still works, but \
                 others can't call it. To allow that, forward TCP port {port} to this computer in \
                 the router's settings.",
            );
            return None;
        }
    };
    let open = OpenPort { port, router };
    if !is_public(ip) {
        log::warn!(
            target: LOG,
            "The router opened port {port}, but its own address ({ip}) isn't on the public \
             internet, so others can't call this node. Either there is a second router, or the \
             internet provider shares one address between homes.",
        );
        return None;
    }
    log::info!(target: LOG, "The router opened port {port}. Others can reach this node at {ip}");
    let address = format!("/ip4/{ip}/tcp/{port}/ws");
    Some((open, address.parse().expect("is a valid address")))
}

impl OpenPort {
    /// The router closes the port by itself soon after this stops.
    pub async fn keep(mut self) {
        loop {
            tokio::time::sleep(RENEW_EVERY).await;
            if self.router.renew(self.port).await.is_ok() {
                continue;
            }
            // The router may have restarted, or there may be a new one.
            match ask_router(self.port).await {
                Ok((router, _)) => self.router = router,
                Err(problem) => {
                    log::warn!(target: LOG, "The router no longer opens port {}: {problem}", self.port);
                }
            }
        }
    }
}

impl Router {
    async fn renew(&mut self, port: NonZeroU16) -> Result<(), String> {
        match self {
            Self::Pcp(mapping) => {
                mapping.renew().await.map_err(|error| error.to_string())?;
                same_port(mapping, port)
            }
            Self::Upnp(gateway, local) => add_upnp(gateway, *local).await,
        }
    }
}

async fn ask_router(port: NonZeroU16) -> Result<(Router, Ipv4Addr), String> {
    let gateway = netdev::get_default_gateway()?;
    let gateway = *gateway.ipv4.first().ok_or("no router found")?;
    let local = address_towards(gateway).map_err(|error| error.to_string())?;
    let pcp = match ask_pcp(gateway, local, port).await {
        Ok(opened) => return Ok(opened),
        Err(problem) => problem,
    };
    ask_upnp(SocketAddr::new(local, port.get()))
        .await
        .map_err(|upnp| format!("PCP: {pcp}; UPnP: {upnp}"))
}

/// Which of this computer's addresses the router sees. Nothing is sent.
fn address_towards(gateway: Ipv4Addr) -> io::Result<IpAddr> {
    let socket = std::net::UdpSocket::bind((Ipv4Addr::UNSPECIFIED, 0))?;
    socket.connect((gateway, crab_nat::GATEWAY_PORT))?;
    Ok(socket.local_addr()?.ip())
}

async fn ask_pcp(
    gateway: Ipv4Addr,
    local: IpAddr,
    port: NonZeroU16,
) -> Result<(Router, Ipv4Addr), String> {
    let options = crab_nat::PortMappingOptions {
        external_port: Some(port),
        lifetime_seconds: Some(LEASE.as_secs() as u32),
        timeout_config: None,
    };
    let protocol = crab_nat::InternetProtocol::Tcp;
    let mapping = crab_nat::PortMapping::new(gateway.into(), local, protocol, port, options)
        .await
        .map_err(|error| error.to_string())?;
    if let Err(problem) = same_port(&mapping, port) {
        let _ = mapping.try_drop().await;
        return Err(problem);
    }
    let ip = match mapping.mapping_type() {
        crab_nat::PortMappingType::Pcp { external_ip, .. } => match external_ip.to_canonical() {
            IpAddr::V4(ip) => ip,
            IpAddr::V6(_) => return Err("the router gave no IPv4 address".into()),
        },
        crab_nat::PortMappingType::NatPmp => {
            crab_nat::natpmp::external_address(gateway.into(), None)
                .await
                .map_err(|error| error.to_string())?
        }
    };
    Ok((Router::Pcp(mapping), ip))
}

fn same_port(mapping: &crab_nat::PortMapping, port: NonZeroU16) -> Result<(), String> {
    match mapping.external_port() {
        given if given == port => Ok(()),
        given => Err(format!("port {port} is taken; the router offered {given}")),
    }
}

async fn ask_upnp(local: SocketAddr) -> Result<(Router, Ipv4Addr), String> {
    let gateway = igd_next::aio::tokio::search_gateway(igd_next::SearchOptions {
        // Otherwise a computer with a VPN may look for a router there.
        bind_addr: SocketAddr::new(local.ip(), 0),
        timeout: Some(Duration::from_secs(5)),
        ..Default::default()
    })
    .await
    .map_err(|error| error.to_string())?;
    add_upnp(&gateway, local).await?;
    match gateway.get_external_ip().await {
        Ok(IpAddr::V4(ip)) => Ok((Router::Upnp(gateway, local), ip)),
        Ok(IpAddr::V6(_)) => Err("the router gave no IPv4 address".into()),
        Err(error) => Err(error.to_string()),
    }
}

async fn add_upnp(
    gateway: &igd_next::aio::Gateway<igd_next::aio::tokio::Tokio>,
    local: SocketAddr,
) -> Result<(), String> {
    gateway
        .add_port(
            igd_next::PortMappingProtocol::TCP,
            local.port(),
            local,
            LEASE.as_secs() as u32,
            "IANI node",
        )
        .await
        .map_err(|error| error.to_string())
}

fn tcp_port(address: &Multiaddr) -> Option<NonZeroU16> {
    address.iter().find_map(|part| match part {
        Protocol::Tcp(port) => NonZeroU16::new(port),
        _ => None,
    })
}

fn is_public(ip: Ipv4Addr) -> bool {
    let [a, b, ..] = ip.octets();
    let shared_by_provider = a == 100 && (64..128).contains(&b);
    !(ip.is_private()
        || ip.is_loopback()
        || ip.is_link_local()
        || ip.is_unspecified()
        || shared_by_provider)
}

#[cfg(test)]
mod tests {
    use super::*;

    const NOW: u64 = 1_800_000_000;
    const DAY: u64 = 24 * 60 * 60;

    fn address(port: u16) -> Multiaddr {
        format!("/ip4/192.0.2.1/tcp/{port}/ws").parse().unwrap()
    }

    #[test]
    fn saved_peers_survive_a_restart() {
        let folder = tempfile::tempdir().unwrap();
        let path = folder.path().join(FILE);
        let peer = PeerId::random();
        let mut saved = Saved::default();
        saved.add(peer, vec![address(1), address(2)], NOW);
        saved.write(&path).unwrap();

        let read = Saved::parse(&fs::read_to_string(path).unwrap(), NOW);
        assert_eq!(read, saved);
        let first = read.addresses().next().unwrap();
        assert_eq!((first.peer_id, first.multiaddr), (peer, address(1)));
    }

    #[test]
    fn an_address_that_already_names_its_peer_is_not_doubled() {
        let peer = PeerId::random();
        let mut saved = Saved::default();
        saved.add(
            peer,
            vec![address(1), address(1).with(Protocol::P2p(peer.into()))],
            NOW,
        );
        assert_eq!(saved.0.len(), 1);
    }

    #[test]
    fn damaged_and_old_lines_are_skipped() {
        let peer = PeerId::random();
        let good = format!("/ip4/192.0.2.1/tcp/1/ws/p2p/{peer}");
        let text = format!(
            "\nnonsense\n{NOW} /ip4/192.0.2.1/tcp/2/ws\nx {good}\n{} /ip4/192.0.2.1/tcp/3/ws/p2p/{peer}\n{NOW} {good}\n{NOW} /ip4/19",
            NOW - 31 * DAY,
        );
        let saved = Saved::parse(&text, NOW);
        assert_eq!(saved.0.into_iter().collect::<Vec<_>>(), [(good, NOW)]);
    }

    #[test]
    fn a_time_in_the_future_counts_as_now() {
        let line = format!(
            "{} /ip4/192.0.2.1/tcp/1/ws/p2p/{}",
            u64::MAX,
            PeerId::random()
        );
        let mut saved = Saved::parse(&line, NOW);
        assert_eq!(saved.0.values().copied().collect::<Vec<_>>(), [NOW]);
        saved.trim(NOW + 31 * DAY);
        assert!(saved.0.is_empty());
    }

    #[test]
    fn neither_one_peer_nor_many_can_fill_the_file() {
        let mut saved = Saved::default();
        saved.add(PeerId::random(), (1..500).map(address).collect(), NOW);
        assert_eq!(saved.0.len(), MAX_PER_PEER);

        for age in 0..1100 {
            saved.add(PeerId::random(), vec![address(1)], NOW + age);
        }
        assert_eq!(saved.0.len(), MAX_SAVED);
        assert!(saved.0.values().all(|seen| *seen >= NOW + 100));
    }

    #[test]
    fn dns_answers_need_an_address_and_an_identity() {
        let peer = PeerId::random();
        let good = format!("/ip4/192.0.2.1/tcp/30333/ws/p2p/{peer}");
        assert_eq!(
            parse_dnsaddr(&format!("dnsaddr={good}"))
                .unwrap()
                .to_string(),
            good
        );
        for bad in [
            good.as_str(),
            "dnsaddr=/ip4/192.0.2.1/tcp/30333/ws",
            "v=spf1 -all",
            "",
        ] {
            assert!(parse_dnsaddr(bad).is_none(), "{bad}");
        }
    }

    #[test]
    fn only_internet_addresses_are_announced() {
        assert!(is_public(Ipv4Addr::new(8, 8, 8, 8)));
        for ip in [
            [10, 0, 0, 1],
            [192, 168, 1, 1],
            [100, 64, 0, 1],
            [127, 0, 0, 1],
            [0, 0, 0, 0],
        ] {
            assert!(!is_public(ip.into()), "{ip:?}");
        }
    }
}
