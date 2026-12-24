import { router } from 'expo-router';
import { Loading, Screen, Text, TokenRow } from '@/ui/parts';
import { useLive } from '@/wallet';

export default function Shop() {
  const live = useLive();
  if (!live) return <Loading title="For sale" />;
  const { snapshot, network } = live;
  const open = snapshot.listings
    .filter((l) => l.expiresAt >= snapshot.height && l.sold < l.maxUnits)
    .reverse();
  return (
    <Screen title="For sale" pull>
      {open.length === 0 && <Text kind="soft">Nobody is selling anything right now.</Text>}
      {open.map((listing) => (
        <TokenRow
          key={`${listing.id}`}
          listing={listing}
          height={snapshot.height}
          spacing={network.spacing}
          onPress={() => router.push(`/goods/${listing.id}`)}
        />
      ))}
    </Screen>
  );
}
