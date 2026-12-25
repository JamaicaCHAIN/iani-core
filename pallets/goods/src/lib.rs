//! Goods tokens on the networked chain. The rules are in
//! `iani_rules::goods`; this moves the IANI and keeps the records.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;

#[frame_support::pallet]
pub mod pallet {
    use frame_support::{
        pallet_prelude::*,
        traits::{
            fungible::{Balanced, Credit, Mutate},
            tokens::{Fortitude, Precision, Preservation},
            OnUnbalanced,
        },
        PalletId,
    };
    use frame_system::pallet_prelude::*;
    use iani_rules::goods::{self, GoodsId, Listing, Order, RedemptionId, Refused};
    use sp_runtime::{
        traits::{AccountIdConversion, IdentifyAccount, SaturatedConversion, Verify, Zero},
        DispatchError,
    };

    /// Holds the IANI locked behind goods tokens.
    pub const ESCROW: PalletId = PalletId(*b"goods/es");

    #[pallet::pallet]
    // Listing text has no static bound, but `Listing::is_valid` limits it
    // before anything is stored.
    #[pallet::without_storage_info]
    pub struct Pallet<T>(_);

    #[pallet::config]
    pub trait Config: frame_system::Config<RuntimeEvent: From<Event<Self>>> {
        type Currency: Mutate<Self::AccountId, Balance = u128> + Balanced<Self::AccountId>;
        /// What a holder signs an order with.
        type Signature: Parameter + Verify<Signer: IdentifyAccount<AccountId = Self::AccountId>>;
        /// Taken out of the locked IANI for each order redeemed.
        type RedeemFee: Get<u128>;
        /// Where that fee goes.
        type Fees: OnUnbalanced<Credit<Self::AccountId, Self::Currency>>;
    }

    #[pallet::storage]
    pub type Goods<T: Config> =
        StorageMap<_, Twox64Concat, GoodsId, goods::Goods<T::AccountId>, OptionQuery>;

    #[pallet::storage]
    pub type Holdings<T: Config> =
        StorageDoubleMap<_, Twox64Concat, GoodsId, Blake2_128Concat, T::AccountId, u64, ValueQuery>;

    #[pallet::storage]
    pub type Redemptions<T: Config> =
        StorageMap<_, Twox64Concat, RedemptionId, goods::Redemption<T::AccountId>, OptionQuery>;

    /// Orders already redeemed, by the last block at which they were good.
    #[pallet::storage]
    pub type UsedOrders<T: Config> = StorageDoubleMap<
        _,
        Twox64Concat,
        u64,
        Blake2_128Concat,
        (T::AccountId, u64),
        (),
        OptionQuery,
    >;

    #[pallet::storage]
    pub type NextGoods<T> = StorageValue<_, GoodsId, ValueQuery>;

    #[pallet::storage]
    pub type NextRedemption<T> = StorageValue<_, RedemptionId, ValueQuery>;

    /// Blocks a seller has to answer before a holder can withdraw.
    #[pallet::storage]
    pub type RedemptionWindow<T> = StorageValue<_, u64, ValueQuery>;

    #[pallet::genesis_config]
    pub struct GenesisConfig<T> {
        pub redemption_window: u64,
        #[serde(skip)]
        pub _config: PhantomData<T>,
    }

    impl<T> Default for GenesisConfig<T> {
        fn default() -> Self {
            Self {
                redemption_window: 30,
                _config: PhantomData,
            }
        }
    }

    #[pallet::genesis_build]
    impl<T: Config> BuildGenesisConfig for GenesisConfig<T> {
        fn build(&self) {
            RedemptionWindow::<T>::put(self.redemption_window);
        }
    }

    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        Listed {
            goods: GoodsId,
            seller: T::AccountId,
        },
        Bought {
            goods: GoodsId,
            buyer: T::AccountId,
            units: u64,
            cost: u128,
        },
        Sent {
            goods: GoodsId,
            from: T::AccountId,
            to: T::AccountId,
            units: u64,
        },
        Presented {
            redemption: RedemptionId,
            goods: GoodsId,
            holder: T::AccountId,
            units: u64,
        },
        /// Handed over: the units are gone and the seller has been paid.
        Fulfilled {
            redemption: RedemptionId,
            paid: u128,
        },
        Cancelled {
            redemption: RedemptionId,
        },
        Refunded {
            goods: GoodsId,
            holder: T::AccountId,
            units: u64,
            repaid: u128,
        },
        /// Handed over on a signed order. The seller got `paid` and the miner
        /// `fee`, both out of the locked IANI.
        Redeemed {
            goods: GoodsId,
            holder: T::AccountId,
            seller: T::AccountId,
            units: u64,
            number: u64,
            paid: u128,
            fee: u128,
        },
    }

    #[pallet::error]
    pub enum Error<T> {
        UnknownGoods,
        UnknownRedemption,
        InsufficientUnits,
        BadListing,
        NoUnits,
        SoldOut,
        Expired,
        NotExpired,
        NotYours,
        TooEarly,
        Overflow,
        OrderOver,
        OrderTooLong,
        BelowFee,
        OrderUsed,
        BadSignature,
    }

    impl<T> From<Refused> for Error<T> {
        fn from(why: Refused) -> Self {
            match why {
                Refused::BadListing => Self::BadListing,
                Refused::NoUnits => Self::NoUnits,
                Refused::SoldOut => Self::SoldOut,
                Refused::Expired => Self::Expired,
                Refused::NotExpired => Self::NotExpired,
                Refused::NotYours => Self::NotYours,
                Refused::TooEarly => Self::TooEarly,
                Refused::Overflow => Self::Overflow,
                Refused::OrderOver => Self::OrderOver,
                Refused::OrderTooLong => Self::OrderTooLong,
                Refused::BelowFee => Self::BelowFee,
            }
        }
    }

    /// Placeholder until each call is benchmarked on ordinary hardware. Set
    /// well above what these few reads and writes should cost.
    fn weight<T: Config>() -> Weight {
        Weight::from_parts(100_000_000, 0).saturating_add(T::DbWeight::get().reads_writes(8, 8))
    }

    /// The same, with room for checking a signature.
    pub fn redeem_weight<T: Config>() -> Weight {
        weight::<T>().saturating_add(Weight::from_parts(200_000_000, 0))
    }

    #[pallet::hooks]
    impl<T: Config> Hooks<BlockNumberFor<T>> for Pallet<T> {
        fn on_initialize(now: BlockNumberFor<T>) -> Weight {
            let now: u64 = now.saturated_into();
            let last = now.saturating_sub(1);
            // One block's worth of orders at most, since each ends at one block
            // out of the next few and blocks have limited room.
            let gone = UsedOrders::<T>::drain_prefix(last).count() as u64;
            T::DbWeight::get().reads_writes(1 + gone, gone)
        }
    }

    // A call that returns an error leaves no trace except its fee: FRAME runs
    // each one in a storage transaction.
    #[pallet::call]
    impl<T: Config> Pallet<T> {
        /// List something real for sale as a token.
        #[pallet::call_index(0)]
        #[pallet::weight(weight::<T>())]
        pub fn list(origin: OriginFor<T>, listing: Listing) -> DispatchResult {
            let seller = ensure_signed(origin)?;
            let goods = goods::Goods::list(seller.clone(), listing, Self::height())
                .map_err(Error::<T>::from)?;
            let id = NextGoods::<T>::mutate(|next| {
                *next += 1;
                *next - 1
            });
            Goods::<T>::insert(id, goods);
            Self::deposit_event(Event::Listed { goods: id, seller });
            Ok(())
        }

        /// Buy newly issued units at the listed price.
        #[pallet::call_index(1)]
        #[pallet::weight(weight::<T>())]
        pub fn buy(origin: OriginFor<T>, goods: GoodsId, units: u64) -> DispatchResult {
            let buyer = ensure_signed(origin)?;
            let mut g = Goods::<T>::get(goods).ok_or(Error::<T>::UnknownGoods)?;
            let sale = g.sell(Self::height(), units).map_err(Error::<T>::from)?;
            Self::pay(&buyer, &Self::escrow(), sale.cost - sale.upfront)?;
            Self::pay(&buyer, &g.issuer, sale.upfront)?;
            Goods::<T>::insert(goods, g);
            Self::add_units(goods, &buyer, units);
            Self::deposit_event(Event::Bought {
                goods,
                buyer,
                units,
                cost: sale.cost,
            });
            Ok(())
        }

        #[pallet::call_index(2)]
        #[pallet::weight(weight::<T>())]
        pub fn send(
            origin: OriginFor<T>,
            goods: GoodsId,
            to: T::AccountId,
            units: u64,
        ) -> DispatchResult {
            let from = ensure_signed(origin)?;
            Self::take_units(goods, &from, units)?;
            Self::add_units(goods, &to, units);
            Self::deposit_event(Event::Sent {
                goods,
                from,
                to,
                units,
            });
            Ok(())
        }

        /// Holder: "I am here for my order." Locks the units.
        #[pallet::call_index(3)]
        #[pallet::weight(weight::<T>())]
        pub fn present(origin: OriginFor<T>, goods: GoodsId, units: u64) -> DispatchResult {
            let holder = ensure_signed(origin)?;
            let g = Goods::<T>::get(goods).ok_or(Error::<T>::UnknownGoods)?;
            g.check_present(Self::height(), units)
                .map_err(Error::<T>::from)?;
            Self::take_units(goods, &holder, units)?;
            let id = NextRedemption::<T>::mutate(|next| {
                *next += 1;
                *next - 1
            });
            Redemptions::<T>::insert(
                id,
                goods::Redemption {
                    goods,
                    holder: holder.clone(),
                    units,
                    opened_at: Self::height(),
                },
            );
            Self::deposit_event(Event::Presented {
                redemption: id,
                goods,
                holder,
                units,
            });
            Ok(())
        }

        /// Seller: "Handed over." Burns the units and pays out their escrow.
        #[pallet::call_index(4)]
        #[pallet::weight(weight::<T>())]
        pub fn fulfil(origin: OriginFor<T>, redemption: RedemptionId) -> DispatchResult {
            let seller = ensure_signed(origin)?;
            let r = Redemptions::<T>::take(redemption).ok_or(Error::<T>::UnknownRedemption)?;
            let mut g = Goods::<T>::get(r.goods).ok_or(Error::<T>::UnknownGoods)?;
            let paid = g.fulfil(&seller, r.units).map_err(Error::<T>::from)?;
            Goods::<T>::insert(r.goods, g);
            Self::pay(&Self::escrow(), &seller, paid)?;
            Self::deposit_event(Event::Fulfilled { redemption, paid });
            Ok(())
        }

        /// Seller declines, or the holder withdraws after waiting long enough.
        #[pallet::call_index(5)]
        #[pallet::weight(weight::<T>())]
        pub fn cancel(origin: OriginFor<T>, redemption: RedemptionId) -> DispatchResult {
            let who = ensure_signed(origin)?;
            let r = Redemptions::<T>::take(redemption).ok_or(Error::<T>::UnknownRedemption)?;
            let g = Goods::<T>::get(r.goods).ok_or(Error::<T>::UnknownGoods)?;
            let window = RedemptionWindow::<T>::get();
            r.check_cancel(&who, &g.issuer, Self::height(), window)
                .map_err(Error::<T>::from)?;
            Self::add_units(r.goods, &r.holder, r.units);
            Self::deposit_event(Event::Cancelled { redemption });
            Ok(())
        }

        /// Return expired units for the IANI locked behind them.
        #[pallet::call_index(6)]
        #[pallet::weight(weight::<T>())]
        pub fn refund(origin: OriginFor<T>, goods: GoodsId, units: u64) -> DispatchResult {
            let holder = ensure_signed(origin)?;
            let mut g = Goods::<T>::get(goods).ok_or(Error::<T>::UnknownGoods)?;
            Self::take_units(goods, &holder, units)?;
            let repaid = g.refund(Self::height(), units).map_err(Error::<T>::from)?;
            Goods::<T>::insert(goods, g);
            Self::pay(&Self::escrow(), &holder, repaid)?;
            Self::deposit_event(Event::Refunded {
                goods,
                holder,
                units,
                repaid,
            });
            Ok(())
        }

        /// Burn units on an order their holder signed, and pay the seller what
        /// was locked, less the fee. Nobody has to sign this or pay for it:
        /// whoever sends it, only the seller named in the order is paid.
        #[pallet::call_index(7)]
        #[pallet::weight(redeem_weight::<T>())]
        #[pallet::weight_of_authorize(Weight::zero())]
        #[pallet::authorize(|_source, order, signature| Self::check_order(order, signature))]
        pub fn redeem(
            origin: OriginFor<T>,
            order: Order<T::AccountId>,
            signature: T::Signature,
        ) -> DispatchResult {
            // The signature was checked on the way in.
            let _ = signature;
            ensure_authorized(origin)?;
            let fee = T::RedeemFee::get();
            let (g, paid) = Self::try_order(&order, fee)?;
            Self::take_units(order.goods, &order.holder, order.units)?;
            Goods::<T>::insert(order.goods, g);
            UsedOrders::<T>::insert(order.last_block, (&order.holder, order.number), ());
            let credit = T::Currency::withdraw(
                &Self::escrow(),
                fee,
                Precision::Exact,
                Preservation::Expendable,
                Fortitude::Polite,
            )?;
            T::Fees::on_unbalanced(credit);
            Self::pay(&Self::escrow(), &order.seller, paid)?;
            Self::deposit_event(Event::Redeemed {
                goods: order.goods,
                holder: order.holder,
                seller: order.seller,
                units: order.units,
                number: order.number,
                paid,
                fee,
            });
            Ok(())
        }
    }

    impl<T: Config> Pallet<T> {
        /// Everything an order must pass, other than its signature. Returns the
        /// listing as it will be, and the seller's share.
        fn try_order(
            order: &Order<T::AccountId>,
            fee: u128,
        ) -> Result<(goods::Goods<T::AccountId>, u128), Error<T>> {
            let used = (&order.holder, order.number);
            ensure!(
                !UsedOrders::<T>::contains_key(order.last_block, used),
                Error::<T>::OrderUsed
            );
            let mut g = Goods::<T>::get(order.goods).ok_or(Error::<T>::UnknownGoods)?;
            // First, so that asking for too many is always refused as just that.
            ensure!(
                Holdings::<T>::get(order.goods, &order.holder) >= order.units,
                Error::<T>::InsufficientUnits
            );
            let paid = g.redeem(Self::height(), order, fee)?;
            Ok((g, paid))
        }

        /// Decides whether an order may go into a block at all. One that can't
        /// be redeemed never does, so it costs nobody anything.
        fn check_order(
            order: &Order<T::AccountId>,
            signature: &T::Signature,
        ) -> TransactionValidityWithRefund {
            let refuse = |why: Error<T>| {
                // Wallets get the same number a refused transaction would show.
                let code = match DispatchError::from(why) {
                    DispatchError::Module(module) => module.error[0],
                    _ => u8::MAX,
                };
                TransactionValidityError::from(InvalidTransaction::Custom(code))
            };
            Self::try_order(order, T::RedeemFee::get()).map_err(refuse)?;
            let genesis = frame_system::Pallet::<T>::block_hash(BlockNumberFor::<T>::zero());
            let message = order.message(genesis.as_ref());
            if !signature.verify(&message[..], &order.holder) {
                return Err(refuse(Error::BadSignature));
            }
            let valid = ValidTransaction::with_tag_prefix("iani-order")
                // Orders run out within a few blocks, so they go first. They
                // pay the same rate as everything else.
                .priority(TransactionPriority::MAX / 2)
                .longevity(order.last_block.saturating_sub(Self::height()) + 1)
                // One waiting order per holder and listing. Otherwise a single
                // unit could fill the queue with orders that cannot all work.
                .and_provides((order.goods, &order.holder))
                .build()?;
            Ok((valid, Weight::zero()))
        }

        pub fn escrow() -> T::AccountId {
            ESCROW.into_account_truncating()
        }

        fn height() -> u64 {
            frame_system::Pallet::<T>::block_number().saturated_into()
        }

        fn pay(from: &T::AccountId, to: &T::AccountId, amount: u128) -> DispatchResult {
            if amount > 0 {
                T::Currency::transfer(from, to, amount, Preservation::Expendable)?;
            }
            Ok(())
        }

        fn add_units(goods: GoodsId, who: &T::AccountId, units: u64) {
            Holdings::<T>::mutate(goods, who, |held| *held += units);
        }

        fn take_units(goods: GoodsId, who: &T::AccountId, units: u64) -> Result<(), Error<T>> {
            ensure!(units > 0, Error::<T>::NoUnits);
            let left = Holdings::<T>::get(goods, who)
                .checked_sub(units)
                .ok_or(Error::<T>::InsufficientUnits)?;
            if left == 0 {
                Holdings::<T>::remove(goods, who);
            } else {
                Holdings::<T>::insert(goods, who, left);
            }
            Ok(())
        }
    }
}
