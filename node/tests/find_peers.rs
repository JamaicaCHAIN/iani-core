//! Runs real nodes that have to find each other. Looking around the local
//! network is off, so only what a node was told or remembered can help it.

use std::{
    fs,
    net::TcpListener,
    path::{Path, PathBuf},
    process::{Child, Command, Stdio},
    time::{Duration, Instant},
};

use jsonrpsee::{core::client::ClientT, http_client::HttpClient, rpc_params};

struct Node {
    process: Child,
    folder: PathBuf,
    port: u16,
    rpc: HttpClient,
}

impl Drop for Node {
    fn drop(&mut self) {
        let _ = self.process.kill();
        let _ = self.process.wait();
    }
}

fn free_port() -> u16 {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    listener.local_addr().unwrap().port()
}

impl Node {
    fn start(folder: &Path, port: u16, join: Option<&str>) -> Self {
        let rpc_port = free_port();
        let mut command = Command::new(env!("CARGO_BIN_EXE_iani-node"));
        command
            .args(["--no-mdns", "--no-telemetry", "--no-prometheus"])
            .arg("--base-path")
            .arg(folder)
            .args(["--listen-addr", &format!("/ip4/127.0.0.1/tcp/{port}/ws")])
            .args(["--rpc-port", &rpc_port.to_string()]);
        if let Some(address) = join {
            command.args(["--bootnodes", address]);
        }
        let log = fs::File::create(folder.join("node.log")).unwrap();
        Self {
            process: command
                .stdout(Stdio::null())
                .stderr(log)
                .spawn()
                .expect("the node starts"),
            folder: folder.into(),
            port,
            rpc: HttpClient::builder()
                .build(format!("http://127.0.0.1:{rpc_port}"))
                .unwrap(),
        }
    }

    async fn address(&self) -> String {
        let deadline = Instant::now() + Duration::from_secs(120);
        loop {
            let id: Result<String, _> = self.rpc.request("system_localPeerId", rpc_params![]).await;
            if let Ok(id) = id {
                return format!("/ip4/127.0.0.1/tcp/{}/ws/p2p/{id}", self.port);
            }
            assert!(Instant::now() < deadline, "no answer:\n{}", self.log());
            tokio::time::sleep(Duration::from_millis(500)).await;
        }
    }

    async fn wait_for_peers(&self, count: u64) {
        self.wait(&format!("{count} peers"), async || {
            let health: Result<serde_json::Value, _> =
                self.rpc.request("system_health", rpc_params![]).await;
            health.is_ok_and(|health| health["peers"] == count)
        })
        .await;
    }

    async fn wait_until_saved(&self, address: &str) {
        self.wait(&format!("{address} in peers.txt"), async || {
            fs::read_to_string(saved_peers(&self.folder)).is_ok_and(|text| text.contains(address))
        })
        .await;
    }

    async fn wait(&self, what: &str, test: impl AsyncFn() -> bool) {
        let deadline = Instant::now() + Duration::from_secs(180);
        while !test().await {
            assert!(
                Instant::now() < deadline,
                "still waiting for {what}:\n{}",
                self.log()
            );
            tokio::time::sleep(Duration::from_millis(500)).await;
        }
    }

    fn log(&self) -> String {
        fs::read_to_string(self.folder.join("node.log")).unwrap_or_default()
    }
}

fn saved_peers(folder: &Path) -> PathBuf {
    let chains = fs::read_dir(folder.join("chains"));
    chains
        .into_iter()
        .flatten()
        .flatten()
        .map(|chain| chain.path().join("network/peers.txt"))
        .next()
        .unwrap_or_default()
}

#[tokio::test(flavor = "multi_thread")]
async fn nodes_meet_through_a_third_and_remember_each_other() {
    let folders = [(); 3].map(|()| tempfile::tempdir().unwrap());
    let [first, second, third] = [0, 1, 2].map(|n| folders[n].path());
    let port = free_port();

    // The second and third are only told about the first, and must meet.
    let a = Node::start(first, free_port(), None);
    let join = a.address().await;
    let b = Node::start(second, port, Some(&join));
    let c = Node::start(third, free_port(), Some(&join));
    let address = b.address().await;
    b.wait_for_peers(2).await;
    c.wait_for_peers(2).await;
    c.wait_until_saved(&address).await;

    // The first is gone for good, and the second has forgotten everyone. Only
    // what the third saved can bring them back together.
    drop((a, b, c));
    let _ = fs::remove_file(saved_peers(second));
    let b = Node::start(second, port, None);
    assert_eq!(b.address().await, address);
    let c = Node::start(third, free_port(), None);
    c.wait_for_peers(1).await;
    b.wait_for_peers(1).await;
}
