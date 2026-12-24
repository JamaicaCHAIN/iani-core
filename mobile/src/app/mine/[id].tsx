import { useLocalSearchParams } from 'expo-router';
import { formatIani } from '@wallet/amount';
import { find } from '@wallet/words';
import { Facts, Loading, Missing, QrCode, Screen, Text } from '@/ui/parts';
import { useLive } from '@/wallet';

export default function MyListing() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  if (!live) return <Loading back />;
  const listing = find(live.snapshot, id);
  if (!listing) return <Missing what="There is no listing with that number on this network." />;
  return (
    <Screen title={listing.symbol} back>
      <Text>Customers scan this to buy.</Text>
      <QrCode link={{ page: 'goods', id }} label={`Code to buy ${listing.symbol}`} />
      <Facts
        rows={[
          ['Each one gets the buyer', listing.redeemsFor],
          ['Price', formatIani(listing.price)],
          ['Sold', `${listing.sold} of ${listing.maxUnits}`],
          ['Handed over', `${listing.redeemed}`],
          ['Refunded', `${listing.refunded}`],
          ['Still owed to customers', `${listing.sold - listing.redeemed - listing.refunded}`],
          ['Locked, yours on handover', formatIani(listing.escrow)],
        ]}
      />
    </Screen>
  );
}
