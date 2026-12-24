//! Pays whoever mined each block and says how hard the next one is.
//!
//! This is the only code in the runtime that creates JMC.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;

sp_api::decl_runtime_apis! {
    /// What a miner needs to know about the block after this one.
    pub trait MiningApi {
        fn next_target() -> sp_core::U256;
    }
}

#[frame_support::pallet]
pub mod pallet {
    use codec::Decode;
    use frame_support::{
        pallet_prelude::*,
        traits::{
            fungible::{Balanced, Credit, Inspect, Mutate},
            tokens::Preservation,
            OnUnbalanced,
        },
        PalletId,
    };
    use frame_system::pallet_prelude::*;
    use jamaica_rules::{asert, emission};
    use sp_consensus_pow::POW_ENGINE_ID;
    use sp_core::U256;
    use sp_runtime::traits::{AccountIdConversion, SaturatedConversion, UniqueSaturatedInto};

    /// Holds rewards until they mature.
    pub const POT: PalletId = PalletId(*b"jmc/mine");

    #[pallet::pallet]
    pub struct Pallet<T>(_);

    #[pallet::config]
    pub trait Config: frame_system::Config + pallet_timestamp::Config<Moment = u64> {
        type Currency: Mutate<Self::AccountId> + Balanced<Self::AccountId, Balance = u128>;
    }

    /// Rules that differ between networks. Written once, at genesis.
    #[derive(
        Clone,
        Encode,
        Decode,
        TypeInfo,
        MaxEncodedLen,
        PartialEq,
        Eq,
        Debug,
        serde::Serialize,
        serde::Deserialize,
    )]
    pub struct Rules {
        /// Seconds between blocks when on schedule.
        pub spacing: u64,
        /// Seconds behind schedule that double the target.
        pub half_life: u64,
        /// Target of the first two blocks.
        pub first_target: U256,
        /// Blocks before a reward can be spent.
        pub maturity: u32,
    }

    impl Default for Rules {
        fn default() -> Self {
            Self {
                spacing: 120,
                half_life: 12 * 60 * 60,
                first_target: U256::MAX >> 3,
                maturity: 100,
            }
        }
    }

    #[pallet::storage]
    pub type NetworkRules<T> = StorageValue<_, Rules, ValueQuery>;

    /// When the first block was mined, in milliseconds. Difficulty is measured
    /// against this.
    #[pallet::storage]
    pub type ClockStart<T> = StorageValue<_, u64, OptionQuery>;

    /// Fees paid in the block being built.
    #[pallet::storage]
    pub type Fees<T> = StorageValue<_, u128, ValueQuery>;

    /// Rewards waiting to mature, by the block that releases them.
    #[pallet::storage]
    pub type Immature<T: Config> =
        StorageMap<_, Twox64Concat, BlockNumberFor<T>, (T::AccountId, u128), OptionQuery>;

    #[pallet::genesis_config]
    #[derive(frame_support::DefaultNoBound)]
    pub struct GenesisConfig<T> {
        pub rules: Rules,
        #[serde(skip)]
        pub _config: PhantomData<T>,
    }

    #[pallet::genesis_build]
    impl<T: Config> BuildGenesisConfig for GenesisConfig<T> {
        fn build(&self) {
            assert!(self.rules.half_life > 0 && self.rules.maturity > 0);
            NetworkRules::<T>::put(&self.rules);
        }
    }

    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        /// `subsidy` is new JMC; `fees` came from this block's transactions.
        Mined {
            miner: T::AccountId,
            subsidy: u128,
            fees: u128,
        },
        Matured {
            miner: T::AccountId,
            amount: u128,
        },
    }

    #[pallet::hooks]
    impl<T: Config> Hooks<BlockNumberFor<T>> for Pallet<T> {
        fn on_initialize(now: BlockNumberFor<T>) -> Weight {
            if let Some((miner, amount)) = Immature::<T>::take(now) {
                T::Currency::transfer(&Self::pot(), &miner, amount, Preservation::Expendable)
                    .expect("the pot holds every unpaid reward");
                Self::deposit_event(Event::Matured { miner, amount });
            }
            // This hook, plus the work `on_finalize` will do.
            T::DbWeight::get().reads_writes(8, 8)
        }

        fn on_finalize(now: BlockNumberFor<T>) {
            let miner = Self::miner().expect("every block names the account that mined it");
            let height: u64 = now.unique_saturated_into();
            if height == 1 {
                ClockStart::<T>::put(pallet_timestamp::Now::<T>::get());
            }
            let subsidy = emission::subsidy(height);
            let fees = Fees::<T>::take();
            T::Currency::mint_into(&Self::pot(), subsidy).expect("supply is far below the limit");
            let release = now + NetworkRules::<T>::get().maturity.into();
            Immature::<T>::insert(release, (&miner, subsidy + fees));
            Self::deposit_event(Event::Mined {
                miner,
                subsidy,
                fees,
            });
        }
    }

    impl<T: Config> Pallet<T> {
        pub fn pot() -> T::AccountId {
            POT.into_account_truncating()
        }

        /// The account named in this block's proof-of-work digest.
        fn miner() -> Option<T::AccountId> {
            let digest = frame_system::Pallet::<T>::digest();
            let mut named = digest
                .logs
                .iter()
                .filter_map(|log| log.as_pre_runtime())
                .filter(|(engine, _)| *engine == POW_ENGINE_ID);
            let (_, mut id) = named.next()?;
            T::AccountId::decode(&mut id).ok()
        }

        /// Target for the block after the current one.
        pub fn next_target() -> U256 {
            let rules = NetworkRules::<T>::get();
            let Some(start) = ClockStart::<T>::get() else {
                return rules.first_target;
            };
            let height: u64 = frame_system::Pallet::<T>::block_number().saturated_into();
            let params = asert::Params {
                spacing: rules.spacing,
                half_life: rules.half_life,
                max_target: U256::MAX >> 2,
            };
            asert::next_target(
                &params,
                rules.first_target,
                start / 1_000,
                pallet_timestamp::Now::<T>::get() / 1_000,
                height - 1,
            )
        }
    }

    /// Sends every transaction fee to the block's miner.
    pub struct FeesToMiner<T>(PhantomData<T>);

    impl<T: Config> OnUnbalanced<Credit<T::AccountId, T::Currency>> for FeesToMiner<T> {
        fn on_nonzero_unbalanced(fee: Credit<T::AccountId, T::Currency>) {
            use frame_support::traits::Imbalance;
            let amount = fee.peek();
            if T::Currency::resolve(&Pallet::<T>::pot(), fee).is_ok() {
                Fees::<T>::mutate(|total| *total += amount);
            }
        }
    }

    #[cfg(any(feature = "std", test))]
    impl<T: Config> Pallet<T> {
        /// JMC owed to miners must equal what the pot holds.
        pub fn unpaid() -> (u128, u128) {
            let owed = Immature::<T>::iter_values().map(|(_, v)| v).sum();
            (owed, T::Currency::total_balance(&Self::pot()))
        }
    }
}
