import { router, useLocalSearchParams } from 'expo-router';
import * as asks from '@wallet/asks';
import { set } from '@wallet/session';
import { find } from '@wallet/words';
import { Button, Loading, Missing, Screen, Text, TokenFacts } from '@/ui/parts';
import { useLive } from '@/wallet';

/** A token this person holds, and what they can do with it. */
export default function Token() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  if (!live) return <Loading back />;
  const { snapshot, network } = live;
  const listing = find(snapshot, id);
  const held = snapshot.held.get(id) ?? 0n;
  if (!listing || held === 0n) return <Missing what="You don't hold any of these." />;
  return (
    <Screen title={`${held} ${listing.symbol}`} back>
      <TokenFacts listing={listing} height={snapshot.height} spacing={network.spacing} />
      {listing.expiresAt >= snapshot.height ? (
        <>
          <Button label="Use at the counter" onPress={() => router.push(`/use/${id}`)} />
          <Button kind="second" label="Give" onPress={() => router.push(`/give/${id}`)} />
        </>
      ) : (
        <>
          <Text>This listing expired. You can take back the IANI locked behind it.</Text>
          <Button
            label="Take back locked IANI"
            onPress={() => set({ ask: asks.refund(listing, held) })}
          />
        </>
      )}
    </Screen>
  );
}
