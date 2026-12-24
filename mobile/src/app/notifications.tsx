import { router } from 'expo-router';
import { newsFor } from '@/news';
import { Loading, RoundIcon, Row, Screen, Text } from '@/ui/parts';
import { useLive, useWallet } from '@/wallet';

export default function Notifications() {
  const live = useLive();
  const { activity } = useWallet();
  if (!live) return <Loading title="Notifications" back />;
  const news = newsFor(live, activity);
  return (
    <Screen title="Notifications" back>
      {news.length === 0 && <Text kind="soft">Nothing needs you right now.</Text>}
      {news.map((item) => (
        <Row
          key={item.key}
          icon={<RoundIcon name={item.icon} />}
          title={item.title}
          detail={item.detail}
          onPress={() => router.push(item.screen)}
        />
      ))}
    </Screen>
  );
}
