import { useLocalSearchParams } from 'expo-router';
import * as asks from '@wallet/asks';
import { set } from '@wallet/session';
import { find } from '@wallet/words';
import { useUnits } from '@/ui/forms';
import { Button, Loading, Missing, Notice, Screen, TokenFacts } from '@/ui/parts';
import { useLive } from '@/wallet';

export default function Use() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  const listing = live && find(live.snapshot, id);
  const held = live?.snapshot.held.get(id) ?? 0n;
  const { units, field } = useUnits(held, `How many of your ${held}`);
  if (!live) return <Loading back />;
  if (!listing || held === 0n) return <Missing what="You don't hold any of these." />;
  const { snapshot, network } = live;
  return (
    <Screen title={`Use ${listing.symbol}`} back>
      <TokenFacts listing={listing} height={snapshot.height} spacing={network.spacing} />
      <Notice tone="warn">
        Only do this at the counter. Once you place the order, the seller can collect the locked IANI.
      </Notice>
      {field}
      <Button
        label="Place the order"
        disabled={!units}
        onPress={() => set({ ask: asks.present(listing, units!, network) })}
      />
    </Screen>
  );
}
