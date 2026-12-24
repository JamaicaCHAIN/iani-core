import { useLocalSearchParams } from 'expo-router';
import * as asks from '@wallet/asks';
import { set } from '@wallet/session';
import { find } from '@wallet/words';
import { useAddress, useUnits } from '@/ui/forms';
import { Button, Loading, Missing, Screen } from '@/ui/parts';
import { useLive } from '@/wallet';

export default function Give() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  const listing = live && find(live.snapshot, id);
  const held = live?.snapshot.held.get(id) ?? 0n;
  const { to, field: address } = useAddress();
  const { units, field } = useUnits(held, `How many of your ${held}`);
  if (!live) return <Loading back />;
  if (!listing || held === 0n) return <Missing what="You don't hold any of these." />;
  return (
    <Screen title={`Give ${listing.symbol}`} back>
      {address}
      {field}
      <Button
        label="Review"
        disabled={!to || !units}
        onPress={() => set({ ask: asks.give(listing, to!, units!) })}
      />
    </Screen>
  );
}
