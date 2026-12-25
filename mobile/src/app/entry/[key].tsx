import { useLocalSearchParams } from 'expo-router';
import { formatIani } from '@wallet/amount';
import { ago, short, status } from '@wallet/words';
import { titleOf } from '@/arrived';
import { Copy, Facts, Loading, Missing, Notice, Screen } from '@/ui/parts';
import { useClock, useLive, useWallet } from '@/wallet';

/** The receipt for one thing sent or received. */
export default function Receipt() {
  const live = useLive();
  const { activity, seen } = useWallet();
  const { key } = useLocalSearchParams<{ key: string }>();
  const now = useClock();
  if (!live) return <Loading back />;
  const { snapshot } = live;

  const arrival = seen.arrivals.find((a) => a.key === key);
  if (arrival) {
    return (
      <Screen title={titleOf(arrival, snapshot)} back>
        <Facts
          rows={[
            [arrival.goods?.used ? 'Seller' : 'From', short(arrival.from)],
            ...(BigInt(arrival.amount) > 0n
              ? [['Received', formatIani(BigInt(arrival.amount))] as [string, string]]
              : []),
            ['When', ago(arrival.at, now)],
            ['Block', `#${arrival.block.height}`],
          ]}
        />
        <Copy text={arrival.from} label="Copy address" />
      </Screen>
    );
  }

  const entry = activity.find((e) => e.hash === key);
  if (!entry) return <Missing what="That is not in this phone's activity." />;
  return (
    <Screen title={entry.title} back>
      <Notice tone={entry.error ? 'bad' : entry.state === 'confirmed' ? 'good' : 'plain'}>
        {status(entry, snapshot.height)}
      </Notice>
      <Facts
        rows={[
          ...(entry.rows ?? []),
          ...(entry.fee ? [['Fee', formatIani(BigInt(entry.fee))] as [string, string]] : []),
          ...(entry.at ? [['Sent', ago(entry.at, now)] as [string, string]] : []),
          ...(entry.block ? [['Block', `#${entry.block.height}`] as [string, string]] : []),
        ]}
      />
      <Copy text={entry.hash} label="Copy transaction number" />
    </Screen>
  );
}
