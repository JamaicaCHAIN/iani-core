import { router, useLocalSearchParams } from 'expo-router';
import * as asks from '@wallet/asks';
import { set, showing } from '@wallet/session';
import { find, oneScan } from '@wallet/words';
import { useUnits } from '@/ui/forms';
import { Button, Loading, Missing, Notice, Screen, Text, TokenFacts } from '@/ui/parts';
import { useLive, useWallet } from '@/wallet';

export default function Use() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  const listing = live && find(live.snapshot, id);
  const held = live?.snapshot.held.get(id) ?? 0n;
  const { units, field } = useUnits(held, `How many of your ${held}`);
  const code = showing(useWallet(), id);
  if (!live) return <Loading back />;
  if (!listing || held === 0n) return <Missing what="You don't hold any of these." />;
  const { snapshot, network } = live;
  const quick = !!units && oneScan(listing, units, network);
  return (
    <Screen title={`Use ${listing.symbol}`} back>
      <TokenFacts listing={listing} height={snapshot.height} spacing={network.spacing} />
      <Notice tone="warn">
        Only do this at the counter. Once the seller has your order, they can collect the
        locked IANI.
      </Notice>
      {field}
      {code ? (
        <Button label="Show my code" onPress={() => router.push(`/code/${code.number}`)} />
      ) : (
        quick && (
          <Button
            label="Show my code"
            onPress={() => set({ ask: asks.order(listing, units, network) })}
          />
        )
      )}
      {quick && (
        <Text kind="soft">
          For a large order, the seller may ask you to place it first. That locks your tokens on the
          chain and takes a block or two.
        </Text>
      )}
      <Button
        kind={quick || code ? 'second' : 'main'}
        label="Place the order"
        disabled={!units || !!code}
        onPress={() => set({ ask: asks.present(listing, units!, network) })}
      />
    </Screen>
  );
}
