//! Puts the node together. There is no finality gadget: the branch with the
//! most work is the chain, and deeper blocks are safer blocks.

use std::{sync::Arc, time::Duration};

use codec::Encode;
use iani_runtime::{opaque::Block, AccountId, Hash, RuntimeApi};
use sc_consensus::{DefaultImportQueue, LongestChain};
use sc_consensus_pow::PowBlockImport;
use sc_network::{config::FullNetworkConfiguration, NetworkBackend, NetworkWorker};
use sc_service::{error::Error, Configuration, PartialComponents, TaskManager};
use sc_transaction_pool::TransactionPoolHandle;

use crate::{miner, peers, pow::RandomX, rpc};

pub type FullClient = sc_service::TFullClient<
    Block,
    RuntimeApi,
    sc_executor::WasmExecutor<sp_io::SubstrateHostFunctions>,
>;
type FullBackend = sc_service::TFullBackend<Block>;
/// Despite its name this follows the block import's choice, which is most work.
type BestChain = LongestChain<FullBackend, Block>;

/// Blocks may be this far ahead of our clock. Home computers drift.
const MAX_DRIFT: Duration = Duration::from_secs(600);
/// The timestamp pallet already allows this much.
const BUILT_IN_DRIFT: Duration = Duration::from_secs(30);

type Import = sc_consensus::BoxBlockImport<Block>;

pub fn new_partial(
    config: &Configuration,
) -> Result<
    PartialComponents<
        FullClient,
        FullBackend,
        BestChain,
        DefaultImportQueue<Block>,
        TransactionPoolHandle<Block>,
        (Import, RandomX),
    >,
    Error,
> {
    let executor = sc_service::new_wasm_executor(&config.executor);
    let (client, backend, keystore_container, task_manager) =
        sc_service::new_full_parts::<Block, RuntimeApi, _>(config, None, executor, vec![])?;
    let client = Arc::new(client);
    let select_chain = LongestChain::new(backend.clone());
    let transaction_pool = sc_transaction_pool::Builder::new(
        task_manager.spawn_essential_handle(),
        client.clone(),
        config.role.is_authority().into(),
    )
    .with_options(config.transaction_pool.clone())
    .with_prometheus(config.prometheus_registry())
    .build();

    let pow = RandomX::new(client.clone());
    let block_import = PowBlockImport::new(
        client.clone(),
        client.clone(),
        pow.clone(),
        0,
        select_chain.clone(),
        |_, ()| async {
            let now = sp_timestamp::Timestamp::current().as_millis();
            let extra = (MAX_DRIFT - BUILT_IN_DRIFT).as_millis() as u64;
            Ok(sp_timestamp::InherentDataProvider::new(
                (now + extra).into(),
            ))
        },
    );
    let import_queue = sc_consensus_pow::import_queue(
        Box::new(block_import.clone()),
        None,
        pow.clone(),
        &task_manager.spawn_essential_handle(),
        config.prometheus_registry(),
    )?;

    Ok(PartialComponents {
        client,
        backend,
        task_manager,
        import_queue,
        keystore_container,
        select_chain,
        transaction_pool,
        other: (Box::new(block_import), pow),
    })
}

/// Starts a node, mining to the given account if there is one.
pub async fn new_full(
    mut config: Configuration,
    mining: Option<(AccountId, u8)>,
    dns_seeds: Vec<String>,
    open_port: bool,
) -> Result<TaskManager, Error> {
    let PartialComponents {
        client,
        backend,
        mut task_manager,
        import_queue,
        keystore_container,
        select_chain,
        transaction_pool,
        other: (block_import, pow),
    } = new_partial(&config)?;

    // First, because the network announces only the addresses it starts with.
    if open_port {
        if let Some((port, address)) = peers::open_port(&config.network.listen_addresses).await {
            config.network.public_addresses.push(address);
            task_manager
                .spawn_handle()
                .spawn("open-port", None, port.keep());
        }
    }

    let registry = config.prometheus_registry().cloned();
    let net_config = FullNetworkConfiguration::<_, _, NetworkWorker<_, _>>::new(
        &config.network,
        registry.clone(),
    );
    let metrics = NetworkWorker::<Block, Hash>::register_notification_metrics(registry.as_ref());
    let (network, system_rpc_tx, tx_handler_controller, sync_service, _) =
        sc_service::build_network(sc_service::BuildNetworkParams {
            config: &config,
            net_config,
            client: client.clone(),
            transaction_pool: transaction_pool.clone(),
            spawn_handle: task_manager.spawn_handle(),
            spawn_essential_handle: task_manager.spawn_essential_handle(),
            import_queue,
            block_announce_validator_builder: None,
            warp_sync_config: None,
            block_relay: None,
            metrics,
            gap_sync_body_policy: None,
        })?;

    task_manager.spawn_handle().spawn(
        "find-peers",
        None,
        peers::find(
            network.clone(),
            sync_service.clone(),
            config.network.net_config_path.clone(),
            dns_seeds,
        ),
    );

    let rpc_builder = {
        let (client, pool) = (client.clone(), transaction_pool.clone());
        Box::new(move |_| rpc::create(client.clone(), pool.clone()).map_err(Into::into))
    };
    sc_service::spawn_tasks(sc_service::SpawnTasksParams {
        network,
        client: client.clone(),
        keystore: keystore_container.keystore(),
        task_manager: &mut task_manager,
        transaction_pool: transaction_pool.clone(),
        rpc_builder,
        backend,
        system_rpc_tx,
        tx_handler_controller,
        sync_service: sync_service.clone(),
        config,
        telemetry: None,
        tracing_execute_block: None,
    })?;

    if let Some((account, threads)) = mining {
        let proposer = sc_basic_authorship::ProposerFactory::new(
            task_manager.spawn_handle(),
            client.clone(),
            transaction_pool,
            registry.as_ref(),
            None,
        );
        let (handle, builder) = sc_consensus_pow::start_mining_worker(
            block_import,
            client,
            select_chain,
            pow.clone(),
            proposer,
            sync_service.clone(),
            sync_service,
            Some(account.encode()),
            |_, ()| async { Ok(sp_timestamp::InherentDataProvider::from_system_time()) },
            Duration::from_secs(10),
            Duration::from_secs(5),
        );
        task_manager
            .spawn_essential_handle()
            .spawn_blocking("block-builder", None, builder);
        miner::start(handle, pow, threads);
    }

    Ok(task_manager)
}
