// A seller's own shop card: made here, signed here, and shown as a code.

import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { textOf } from '@/codes';
import { useGuard } from '@/guard';
import { dropCard, saveCard, setDraft, showOnMap, useCards, useDraft } from '@/places';
import { Button, Copy, exact, Field, Loading, Notice, QrCode, RoundIcon, Row, Screen, Text } from '@/ui/parts';
import { color } from '@/ui/theme';
import { useLive } from '@/wallet';
import { KINDS, MAX_NAME, MAX_SITE, signCard, siteFrom, spotText, type KindOfPlace } from '@wallet/places';
import { same } from '@wallet/words';

export default function MyShop() {
  const live = useLive();
  const cards = useCards();
  const card = live && (cards.find((c) => same(c.seller, live.account.id)) ?? null);
  const [editing, setEditing] = useState(false);
  if (!live) return <Loading title="My shop" back />;
  if (!card || editing) return <Form done={() => setEditing(false)} />;
  return (
    <Screen title="My shop" back>
      <Text kind="heading">{card.name}</Text>
      <QrCode link={{ page: 'shop', card }} label="Your shop code" />
      <Text>
        Customers scan this to add your shop to their map. Print it, or put it up at the counter.
      </Text>
      <Copy label="Copy it as a link" text={textOf({ page: 'shop', card })} />
      <Row
        icon={<RoundIcon name="location" />}
        title="See it on the map"
        detail={spotText(card.spot)}
        onPress={() => showOnMap(card.spot)}
      />
      <Row
        icon={<RoundIcon name="pricetag" />}
        title="Sell something here"
        detail="What you sell shows on everyone's map, even without your code"
        onPress={() => router.push('/list')}
      />
      <Button kind="second" label="Change my shop" onPress={() => setEditing(true)} />
      <Button kind="plain" label="Take it off this phone" onPress={() => dropCard(card.seller)} />
      <Text kind="soft">
        People who already scanned your code keep their copy. If you move, change your shop and have
        them scan it again.
      </Text>
    </Screen>
  );
}

function Form({ done }: { done: () => void }) {
  const live = useLive()!;
  const old = useCards().find((c) => same(c.seller, live.account.id));
  const { resting } = useGuard();
  const spot = useDraft();
  const [name, setName] = useState(old?.name ?? '');
  const [kind, setKind] = useState<KindOfPlace>(old?.kind ?? 'Food');
  const [site, setSite] = useState(old?.site ?? '');
  useEffect(() => {
    setDraft(old?.spot ?? null);
    return () => setDraft(null);
    // Only when the form opens.
  }, []);
  const address = site.trim() ? siteFrom(site) : null;
  const badSite =
    site.trim() && !address
      ? 'Write a web address like myshop.com. It has to be https.'
      : address && address.length > MAX_SITE
        ? 'That address is too long.'
        : null;
  const ready = name.trim() && spot && !badSite && !resting;
  const save = () => {
    const shop = { name: name.trim().replace(/\s+/g, ' '), kind, spot: spot!, site: address };
    saveCard(signCard(live.account, shop, Math.max(Math.floor(Date.now() / 1000), (old?.time ?? 0) + 1)));
    done();
  };
  return (
    <Screen title={old ? 'Change my shop' : 'Add my shop'} back>
      <Field label="Name" placeholder="Kofi's Jerk Centre" value={name} maxLength={MAX_NAME} onChangeText={setName} />
      <View style={{ gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel="Kind of place">
        <Text kind="label">Kind of place</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {KINDS.map((option) => {
            const on = option === kind;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setKind(option)}
                style={{
                  minHeight: 46,
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  justifyContent: 'center',
                  backgroundColor: on ? color.gold : color.card,
                }}
              >
                <Text kind="strong" style={{ fontSize: 14, color: on ? color.onGold : color.ink }}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Row
        icon={<RoundIcon name="location" />}
        title={spot ? 'Place chosen' : 'Choose the place'}
        detail={spot ? `${spotText(spot)}. Tap to change it.` : 'Point to it on the map'}
        onPress={() => router.push('/pin')}
      />
      <Field
        label="Website or app, if you have one"
        placeholder="myshop.com"
        hint="Opens inside LIGNUM when someone taps your shop"
        error={badSite}
        value={site}
        onChangeText={setSite}
        {...exact}
      />
      <Notice tone="warn">Anyone with your code can see the place. Don't use your home.</Notice>
      {resting && <Notice>This phone was left alone. Lock LIGNUM and open it again to save.</Notice>}
      <Button label="Save my shop" disabled={!ready} onPress={save} />
    </Screen>
  );
}
