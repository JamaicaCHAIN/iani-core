import { useLocalSearchParams } from 'expo-router';
import { formatIani } from '@wallet/amount';
import * as asks from '@wallet/asks';
import { set } from '@wallet/session';
import { find, who } from '@wallet/words';
import { toggleFavourite, useFavourites } from '@/favourites';
import { Record, useUnits } from '@/ui/forms';
import { Button, Loading, Missing, Notice, Screen, Text, TokenFacts } from '@/ui/parts';
import { color } from '@/ui/theme';
import { RoundButton } from '@/ui/top';
import { useLive } from '@/wallet';

export default function Goods() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  const listing = live && find(live.snapshot, id);
  const left = listing ? listing.maxUnits - listing.sold : 0n;
  const liked = useFavourites().includes(`${id}`);
  const { units, field } = useUnits(left, 'How many');
  if (!live) return <Loading back />;
  if (!listing) return <Missing what="There is no listing with that number on this network." />;
  const { snapshot, network } = live;
  const open = listing.expiresAt >= snapshot.height && left > 0n;
  return (
    <Screen
      title={listing.symbol}
      back
      corner={
        <RoundButton
          icon={liked ? 'heart' : 'heart-outline'}
          label={liked ? 'Remove from favourites' : 'Add to favourites'}
          tint={liked ? color.gold : undefined}
          onPress={() => toggleFavourite(id)}
        />
      }
    >
      <TokenFacts listing={listing} height={snapshot.height} spacing={network.spacing} />
      {open ? (
        <>
          <Text kind="soft">
            {`${left}`} of {`${listing.maxUnits}`} left.
          </Text>
          {field}
          <Button
            label={units ? `Buy for ${formatIani(listing.price * units)}` : 'Buy'}
            disabled={!units}
            onPress={() => set({ ask: asks.buy(listing, units!, snapshot.height, network) })}
          />
        </>
      ) : (
        <Notice>{left > 0n ? 'This listing has expired.' : 'Sold out.'}</Notice>
      )}
      <Text kind="heading">This seller so far</Text>
      <Record snapshot={snapshot} seller={listing.seller} />
      <Text kind="soft">
        Anyone can use the name {listing.symbol}. Make sure the seller is {who(listing.seller)}.
      </Text>
    </Screen>
  );
}
