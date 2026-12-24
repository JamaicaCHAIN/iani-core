import { Copy, QrCode, Screen, Text } from '@/ui/parts';
import { useWallet } from '@/wallet';

export default function Receive() {
  const { account } = useWallet();
  if (!account) return null;
  return (
    <Screen title="Receive" back>
      <Text>Show this to someone who is paying you IANI or giving you a token.</Text>
      <QrCode link={{ page: 'pay', to: account.address }} label="Your address as a QR code" />
      <Text kind="code" testID="address" selectable style={{ textAlign: 'center' }}>
        {account.address}
      </Text>
      <Copy text={account.address} label="Copy address" />
    </Screen>
  );
}
