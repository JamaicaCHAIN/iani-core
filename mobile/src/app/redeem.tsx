import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { formatIani } from '@wallet/amount';
import { REDEEM_FEE } from '@wallet/chain/calls';
import { lockedPerUnit } from '@wallet/chain/node';
import { judge, read } from '@wallet/links';
import { explain, redeem } from '@wallet/session';
import { find, JUDGED, plural, who } from '@wallet/words';
import { Button, Facts, Loading, Missing, Notice, Screen, Text } from '@/ui/parts';
import { useLive } from '@/wallet';

/** What the seller sees after scanning a signed order: one tap and it is done. */
export default function TakeOrder() {
  const live = useLive();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [step, setStep] = useState<'ready' | 'sending' | 'taken'>('ready');
  const [error, setError] = useState('');
  if (!live) return <Loading back />;
  const link = code ? read(code) : null;
  if (link?.page !== 'redeem') return <Missing what="That is not an order." />;
  const { snapshot, network, account } = live;
  const { units, holder } = link.order;
  const listing = find(snapshot, link.order.goods);
  const judged = judge(link, listing, account.id, network.genesis, snapshot.height);
  if (!listing || (judged !== 'good' && step === 'ready')) {
    return (
      <Screen title="Order" back>
        <Notice tone="bad">Do not hand anything over. {judged !== 'good' && JUDGED[judged]}</Notice>
        <Button label="Scan again" onPress={() => router.replace('/scan')} />
      </Screen>
    );
  }
  const take = async () => {
    setStep('sending');
    setError('');
    try {
      await redeem(link, listing);
      setStep('taken');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    } catch (e) {
      setError(explain(e));
      setStep('ready');
    }
  };
  return (
    <Screen title="Order" back>
      <Text style={{ textAlign: 'center', fontSize: 40, lineHeight: 48, fontWeight: '800' }}>
        {plural(units, listing.symbol)}
      </Text>
      <Text style={{ textAlign: 'center' }}>{listing.redeemsFor}</Text>
      <Facts
        rows={[
          ['Customer', who(holder)],
          ['You will receive', formatIani(lockedPerUnit(listing) * units - REDEEM_FEE)],
          ['Fee, out of the locked IANI', formatIani(REDEEM_FEE)],
        ]}
      />
      {/* Down here, where a card about another sale can't cover it. */}
      {step === 'taken' && (
        <Notice tone="good">Hand it over now. The order is on its way to the chain.</Notice>
      )}
      {error !== '' && <Notice tone="bad">{error}</Notice>}
      {step === 'taken' ? (
        <Button label="Next customer" onPress={() => router.replace('/scan')} />
      ) : (
        <Button
          label={step === 'sending' ? 'Checking…' : 'Take this order'}
          disabled={step === 'sending'}
          onPress={() => void take()}
        />
      )}
    </Screen>
  );
}
