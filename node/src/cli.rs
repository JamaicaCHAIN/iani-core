use clap::Parser;
use iani_runtime::{AccountId, CANDIDATE, LAB, WASM_BINARY};
use sc_cli::SubstrateCli;
use sc_service::{ChainSpec, ChainType, GenericChainSpec, PartialComponents};
use sp_core::crypto::Ss58Codec;

use crate::service;

/// A private lab network running the runtime this node was built with.
const LAB_FROM_SOURCE: &str = "lab-from-source";

#[derive(Debug, Parser)]
struct Cli {
    #[command(subcommand)]
    subcommand: Option<Subcommand>,

    #[clap(flatten)]
    run: sc_cli::RunCmd,

    /// Mine, and pay rewards to this address. Make one with `key generate`.
    #[arg(long, value_name = "ADDRESS", value_parser = AccountId::from_ss58check)]
    mine: Option<AccountId>,

    /// CPU threads to mine with. Each uses about 256 MB of memory.
    #[arg(long, default_value_t = 1, requires = "mine")]
    threads: u8,

    /// Ask this domain name for nodes to join, if this node has too few. Can be repeated.
    #[arg(long = "dns-seed", value_name = "NAME")]
    dns_seeds: Vec<String>,

    /// Ask the router to let other nodes connect to this one from the internet.
    #[arg(long)]
    open_port: bool,
}

#[derive(Debug, clap::Subcommand)]
enum Subcommand {
    /// Make and inspect keys.
    #[command(subcommand)]
    Key(sc_cli::KeySubcommand),
    /// Use the chain: pay, list goods, buy, present and hand over.
    Wallet(crate::wallet::Wallet),
    /// Print the rules and starting state of a network.
    ExportChainSpec(sc_cli::ExportChainSpecCmd),
    /// Delete this node's copy of the chain.
    PurgeChain(sc_cli::PurgeChainCmd),
    /// Write blocks to a file.
    ExportBlocks(sc_cli::ExportBlocksCmd),
    /// Read and check blocks from a file.
    ImportBlocks(sc_cli::ImportBlocksCmd),
}

impl SubstrateCli for Cli {
    fn impl_name() -> String {
        "IANI node".into()
    }

    fn impl_version() -> String {
        env!("SUBSTRATE_CLI_IMPL_VERSION").into()
    }

    fn description() -> String {
        env!("CARGO_PKG_DESCRIPTION").into()
    }

    fn author() -> String {
        "IANI contributors".into()
    }

    fn support_url() -> String {
        "https://github.com/JamaicaCHAIN/jamaicachain-core/issues".into()
    }

    fn copyright_start_year() -> i32 {
        2026
    }

    fn load_spec(&self, id: &str) -> Result<Box<dyn ChainSpec>, String> {
        let (name, preset) = match id {
            // Two computers can compile the same runtime to different bytes, and
            // the runtime is part of the first block. So the network everyone
            // joins is a file, not whatever this node was built with.
            "" | LAB => {
                let shipped = include_bytes!("../chains/lab.json");
                return Ok(Box::new(<GenericChainSpec>::from_json_bytes(&shipped[..])?));
            }
            LAB_FROM_SOURCE => ("IANI Lab from source", LAB),
            CANDIDATE => ("IANI Candidate", CANDIDATE),
            path => return Ok(Box::new(<GenericChainSpec>::from_json_file(path.into())?)),
        };
        let code = WASM_BINARY.ok_or("this node was built without its runtime")?;
        let properties =
            serde_json::json!({ "tokenSymbol": iani_rules::SYMBOL, "tokenDecimals": 8 });
        let spec = <GenericChainSpec>::builder(code, None)
            .with_name(name)
            .with_id(&format!("iani_{preset}"))
            .with_protocol_id(&format!("iani-{preset}"))
            .with_chain_type(ChainType::Development)
            .with_properties(properties.as_object().expect("is an object").clone())
            .with_genesis_config_preset_name(preset)
            .build();
        Ok(Box::new(spec))
    }
}

pub fn run() -> sc_cli::Result<()> {
    let cli = Cli::from_args();
    match &cli.subcommand {
        Some(Subcommand::Key(cmd)) => cmd.run(&cli),
        Some(Subcommand::Wallet(wallet)) => wallet.run(),
        Some(Subcommand::ExportChainSpec(cmd)) => cmd.run(cli.load_spec(&cmd.chain)?),
        Some(Subcommand::PurgeChain(cmd)) => cli
            .create_runner(cmd)?
            .sync_run(|config| cmd.run(config.database)),
        Some(Subcommand::ExportBlocks(cmd)) => cli.create_runner(cmd)?.async_run(|config| {
            let PartialComponents {
                client,
                task_manager,
                ..
            } = service::new_partial(&config)?;
            Ok((cmd.run(client, config.database), task_manager))
        }),
        Some(Subcommand::ImportBlocks(cmd)) => cli.create_runner(cmd)?.async_run(|config| {
            let PartialComponents {
                client,
                task_manager,
                import_queue,
                ..
            } = service::new_partial(&config)?;
            Ok((cmd.run(client, import_queue), task_manager))
        }),
        None => cli.create_runner(&cli.run)?.run_node_until_exit(|config| {
            let mining = cli.mine.map(|account| (account, cli.threads));
            async move {
                service::new_full(config, mining, cli.dns_seeds, cli.open_port)
                    .await
                    .map_err(sc_cli::Error::Service)
            }
        }),
    }
}
