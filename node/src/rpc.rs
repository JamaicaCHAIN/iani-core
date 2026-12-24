use std::sync::Arc;

use jamaica_runtime::{opaque::Block, AccountId, Balance, Nonce};
use jsonrpsee::RpcModule;
use pallet_transaction_payment_rpc::{TransactionPayment, TransactionPaymentApiServer};
use pallet_transaction_payment_rpc_runtime_api::RuntimeDispatchInfo;
use sc_transaction_pool_api::TransactionPool;
use substrate_frame_rpc_system::{System, SystemApiServer};

use crate::service::FullClient;

/// Account and fee queries, on top of the SDK's standard set.
pub fn create<P: TransactionPool + ?Sized + 'static>(
    client: Arc<FullClient>,
    pool: Arc<P>,
) -> Result<RpcModule<()>, Box<dyn std::error::Error + Send + Sync>> {
    let mut module = RpcModule::new(());
    module.merge(SystemApiServer::<_, AccountId, Nonce>::into_rpc(System::<
        _,
        _,
        Block,
    >::new(
        client.clone(),
        pool,
    )))?;
    module.merge(
        TransactionPaymentApiServer::<_, RuntimeDispatchInfo<Balance>>::into_rpc(
            TransactionPayment::<_, Block>::new(client),
        ),
    )?;
    Ok(module)
}
