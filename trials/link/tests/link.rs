use std::{
    path::PathBuf,
    time::{Duration, Instant},
};

use iroh::{
    endpoint::{presets, Builder},
    test_utils::run_relay_server,
    tls::CaTlsConfig,
    Endpoint, EndpointId, RelayMode,
};
use link_trial::{Event, Link, MAX_TEXT};
use tokio::{sync::mpsc::UnboundedReceiver, time::timeout};

type Inbox = UnboundedReceiver<Event>;

struct Folder(PathBuf);

impl Folder {
    fn new() -> Self {
        Self(std::env::temp_dir().join(format!("link-trial-{:032x}", rand::random::<u128>())))
    }
    async fn open(&self, name: &str) -> (Link, Inbox) {
        self.open_with(name, plain()).await
    }
    async fn open_with(&self, name: &str, builder: Builder) -> (Link, Inbox) {
        Link::open_with(&self.0, name, builder).await.unwrap()
    }
}

impl Drop for Folder {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

/// Reaches other devices on this computer only.
fn plain() -> Builder {
    Endpoint::builder(presets::Minimal).relay_mode(RelayMode::Disabled)
}

async fn text(inbox: &mut Inbox) -> String {
    let next = async {
        loop {
            if let Event::Text { text, .. } = inbox.recv().await.unwrap() {
                return text;
            }
        }
    };
    timeout(Duration::from_secs(15), next)
        .await
        .expect("no text came")
}

async fn until(what: &str, ready: impl Fn() -> bool) {
    let start = Instant::now();
    while !ready() {
        assert!(start.elapsed() < Duration::from_secs(20), "{what}");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

async fn pair(computer: &Link, phone: &Link) -> (EndpointId, EndpointId) {
    let computer_id = phone.join(&computer.invite().await).await.unwrap();
    until("never connected", || computer.is_connected(phone.id())).await;
    (computer_id, phone.id())
}

#[tokio::test(flavor = "multi_thread")]
async fn both_sides_can_send() {
    let (a, b) = (Folder::new(), Folder::new());
    let (computer, mut on_computer) = a.open("PC").await;
    let (phone, mut on_phone) = b.open("Phone").await;
    let (pc, ph) = pair(&computer, &phone).await;
    phone.send(pc, "hello from the phone").await.unwrap();
    assert_eq!(text(&mut on_computer).await, "hello from the phone");
    computer.send(ph, "irie ✊🏾\nsecond line").await.unwrap();
    assert_eq!(text(&mut on_phone).await, "irie ✊🏾\nsecond line");
    let long = "x".repeat(MAX_TEXT);
    phone.send(pc, &long).await.unwrap();
    assert_eq!(text(&mut on_computer).await, long);
    assert!(phone.send(pc, &"x".repeat(MAX_TEXT + 1)).await.is_err());
    phone.send(pc, "\x1b[2Jhidden\x07").await.unwrap();
    assert_eq!(text(&mut on_computer).await, "[2Jhidden");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_code_works_once_and_only_the_newest() {
    let folders = [Folder::new(), Folder::new(), Folder::new()];
    let (computer, _c) = folders[0].open("PC").await;
    let (phone, _p) = folders[1].open("Phone").await;
    let (thief, _t) = folders[2].open("Thief").await;
    let old = computer.invite().await;
    let code = computer.invite().await;
    assert!(thief.join(&old).await.is_err());
    phone.join(&code).await.unwrap();
    assert!(thief.join(&code).await.is_err());
    assert_eq!(computer.peers().len(), 1);
    assert!(thief.peers().is_empty());
    for bad in ["", "hello", "IANILINK0", "IANILINK0ABC", &code[..60]] {
        assert!(thief.join(bad).await.is_err());
    }
    assert!(computer.join(&computer.invite().await).await.is_err());
}

#[tokio::test(flavor = "multi_thread")]
async fn a_removed_device_is_cut_off_and_stays_out() {
    let (a, b) = (Folder::new(), Folder::new());
    let (computer, mut on_computer) = a.open("PC").await;
    let (phone, _p) = b.open("Phone").await;
    let (pc, ph) = pair(&computer, &phone).await;
    computer.forget(ph).unwrap();
    assert!(phone.send(pc, "still there?").await.is_err());
    assert!(!computer.is_connected(ph));
    while let Ok(event) = on_computer.try_recv() {
        assert!(!matches!(event, Event::Text { .. }));
    }
    assert!(computer.send(ph, "bye").await.is_err());
}

#[tokio::test(flavor = "multi_thread")]
async fn pairing_survives_a_restart_of_either_side() {
    let (a, b) = (Folder::new(), Folder::new());
    // A fixed port, because the phone remembers where the computer was.
    let port = std::net::UdpSocket::bind("127.0.0.1:0")
        .unwrap()
        .local_addr()
        .unwrap()
        .port();
    let fixed = || {
        plain()
            .clear_ip_transports()
            .bind_addr(("127.0.0.1", port))
            .unwrap()
    };
    let (computer, _c) = a.open_with("PC", fixed()).await;
    let (phone, _p) = b.open("Phone").await;
    let (pc, ph) = pair(&computer, &phone).await;

    phone.close().await;
    let (phone, mut on_phone) = b.open("Phone").await;
    assert_eq!(phone.id(), ph);
    until("phone did not return", || phone.is_connected(pc)).await;
    computer.send(ph, "welcome back").await.unwrap();
    assert_eq!(text(&mut on_phone).await, "welcome back");

    computer.close().await;
    drop(computer); // lets go of the port
    let (computer, mut on_computer) = a.open_with("PC", fixed()).await;
    until("computer did not return", || computer.is_connected(ph)).await;
    phone.send(pc, "you too").await.unwrap();
    assert_eq!(text(&mut on_computer).await, "you too");
}

#[tokio::test(flavor = "multi_thread")]
async fn works_when_only_a_relay_connects_them() {
    let (map, _url, _server) = run_relay_server().await.unwrap();
    // No direct route at all, as on a network that blocks it.
    let relayed = || {
        Endpoint::builder(presets::Minimal)
            .relay_mode(RelayMode::Custom(map.clone()))
            .ca_tls_config(CaTlsConfig::insecure_skip_verify())
            .clear_ip_transports()
    };
    let (a, b) = (Folder::new(), Folder::new());
    let (computer, mut on_computer) = a.open_with("PC", relayed()).await;
    let (phone, _p) = b.open_with("Phone", relayed()).await;
    let (pc, _) = pair(&computer, &phone).await;
    phone.send(pc, "through the relay").await.unwrap();
    assert_eq!(text(&mut on_computer).await, "through the relay");
    assert_eq!(phone.route(pc).unwrap().0, "relay");
}
