//! Goods tokens on the networked chain. The rules are in
//! `jamaica_rules::goods`; this moves the JMC and keeps the records.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;

#[frame_support::pallet]
pub mod pallet {
    use frame_support::{
        pallet_prelude::*,
        traits::{fungible::Mutate, tokens::Preservation},
        PalletId,
    };
    use frame_system::pallet_prelude::*;
    use jamaica_rules::goods::{self, GoodsId, Listing, RedemptionId, Refused};
    use sp_runtime::traits::{AccountIdConversion, SaturatedConversion};

    /// Holds the JMC locked behind goods tokens.
    pub const ESCROW: PalletId = PalletId(*b"jmc/good");

    #[pallet::pallet]
    // Listing text has no static bound, but `Listing::is_valid` limits it
    // before anything is stored.
    #[pallet::without_storage_info]
    pub struct Pallet<T>(_);

    #[pallet::config]
    pub trait Config: frame_system::Config<RuntimeEvent: From<Event<Self>>> {
        type Currency: Mutate<Self::AccountId, Balance = u128>;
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
            }
        }
    }

    /// Placeholder until each call is benchmarked on ordinary hardware. Set
    /// well above what these few reads and writes should cost.
    fn weight<T: Config>() -> Weight {
        Weight::from_parts(100_000_000, 0).saturating_add(T::DbWeight::get().reads_writes(8, 8))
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

        /// Return expired units for the JMC locked behind them.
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
    }

    impl<T: Config> Pallet<T> {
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
