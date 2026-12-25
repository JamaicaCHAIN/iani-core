import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { parseUnits } from '@wallet/amount';
import type { Snapshot } from '@wallet/chain/node';
import { read } from '@wallet/links';
import { forgetWallet } from '@wallet/session';
import { record } from '@wallet/words';
import { forgetFavourites } from '@/favourites';
import { forgetPlaces } from '@/places';
import { forgetProfile } from '@/profile';
import { forgetSites } from '@/sites';
import { Button, exact, Facts, Field, Notice } from './parts';

export function useAddress(start = '') {
  const [text, setText] = useState(start);
  // People paste whole links too.
  const link = read(text);
  const to = link?.page === 'pay' ? link.to : null;
  const field = (
    <Field
      label="To"
      hint="Paste an address, or scan their code"
      error={text && !to ? 'That is not a complete address. Check for a typo.' : null}
      value={text}
      onChangeText={setText}
      {...exact}
    />
  );
  return { to, field };
}

export function useUnits(max: bigint, label: string) {
  const [text, setText] = useState('1');
  const units = parseUnits(text);
  const error = units === null ? 'Choose at least 1.' : units > max ? `The most is ${max}.` : null;
  const field = (
    <Field label={label} error={error} value={text} onChangeText={setText} keyboardType="number-pad" />
  );
  return { units: error ? null : units, field };
}

export function Record(props: { snapshot: Snapshot; seller: Uint8Array }) {
  const r = record(props.snapshot, props.seller);
  return (
    <Facts
      rows={[
        ['Sold', `${r.sold}`],
        ['Handed over', `${r.redeemed}`],
        ['Refunded', `${r.refunded}`],
      ]}
    />
  );
}

export function Forget(props: { cancel: () => void }) {
  return (
    <View style={{ gap: 12 }}>
      <Notice tone="bad">
        This removes the wallet from this phone. Without your 12 words, everything in it is gone for
        good.
      </Notice>
      <Button
        kind="danger"
        label="I have my words, remove it"
        onPress={() => {
          if (router.canDismiss()) router.dismissAll();
          forgetWallet();
          forgetProfile();
          forgetFavourites();
          forgetPlaces();
          forgetSites();
        }}
      />
      <Button kind="second" label="Keep it" onPress={props.cancel} />
    </View>
  );
}
