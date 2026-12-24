import { formatIani } from '@wallet/amount';
import type { Entry } from '@wallet/activity';
import { status } from '@wallet/words';
import { Loading, RoundIcon, Row, Screen, Text } from '@/ui/parts';
import { color } from '@/ui/theme';
import { useLive, useWallet } from '@/wallet';

function look(entry: Entry) {
  if (entry.error || entry.state === 'expired') return <RoundIcon name="close" tint={color.bad} />;
  if (entry.state === 'confirmed') return <RoundIcon name="checkmark" tint={color.green} />;
  return <RoundIcon name="time-outline" />;
}

export default function Activity() {
  const live = useLive();
  const { activity } = useWallet();
  if (!live) return <Loading title="Activity" />;
  return (
    <Screen title="Activity" pull>
      {activity.length === 0 && (
        <Text kind="soft">What you send, buy and sell from this phone shows up here.</Text>
      )}
      {activity.map((entry) => (
        <Row
          key={entry.hash}
          icon={look(entry)}
          title={entry.title}
          detail={
            status(entry, live.snapshot.height) +
            (entry.fee ? `. Fee ${formatIani(BigInt(entry.fee))}` : '')
          }
        />
      ))}
    </Screen>
  );
}
