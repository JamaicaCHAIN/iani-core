import type { Entry } from '@wallet/activity';
import { ago, status } from '@wallet/words';
import { router } from 'expo-router';
import { timeline, titleOf } from '@/arrived';
import { Loading, RoundIcon, Row, Screen, Text } from '@/ui/parts';
import { color } from '@/ui/theme';
import { useClock, useLive, useWallet } from '@/wallet';

function look(entry: Entry) {
  if (entry.error || entry.state === 'expired') return <RoundIcon name="close" tint={color.bad} />;
  if (entry.state === 'confirmed') return <RoundIcon name="checkmark" tint={color.green} />;
  return <RoundIcon name="time-outline" />;
}

export default function Activity() {
  const live = useLive();
  const { activity, seen } = useWallet();
  const now = useClock();
  if (!live) return <Loading title="Activity" />;
  const items = timeline(activity, seen.arrivals);
  return (
    <Screen title="Activity" pull>
      {items.length === 0 && (
        <Text kind="soft">What you send, buy, sell and receive on this phone shows up here.</Text>
      )}
      {items.map(({ at, entry, arrival }) => {
        const key = entry ? entry.hash : arrival.key;
        return (
          <Row
            key={key}
            icon={entry ? look(entry) : <RoundIcon name="arrow-down" tint={color.green} />}
            title={entry ? entry.title : titleOf(arrival, live.snapshot)}
            detail={[
              ...(entry ? [status(entry, live.snapshot.height)] : []),
              ...(at ? [ago(at, now)] : []),
            ].join(', ')}
            onPress={() => router.push(`/entry/${key}`)}
          />
        );
      })}
    </Screen>
  );
}
