import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { parseIani, parseUnits } from '@wallet/amount';
import * as asks from '@wallet/asks';
import { COIN_NAMES } from '@wallet/chain/calls';
import { utf8 } from '@wallet/chain/codec';
import { spotText, writePromise, type Words } from '@wallet/places';
import { set } from '@wallet/session';
import { same } from '@wallet/words';
import { useCards } from '@/places';
import { Button, Field, Loading, RoundIcon, Row, Screen, Text, Toggle } from '@/ui/parts';
import { color } from '@/ui/theme';
import { useLive } from '@/wallet';

const HOUR = 3600;
const LENGTHS = [
  ['6 hours', 6 * HOUR],
  ['1 day', 24 * HOUR],
  ['3 days', 72 * HOUR],
  ['1 week', 168 * HOUR],
] as const;
const UPFRONT = [
  ['0%', 0],
  ['10%', 10],
  ['25%', 25],
  ['50%', 50],
] as const;
// Limits from crates/rules/src/goods.rs.
const MAX_SYMBOL = 12;
const MAX_TEXT = 96;
const MAX_LIFETIME = 525_600;

function Choice(props: {
  label: string;
  hint: string;
  options: readonly (readonly [string, number])[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <View style={{ gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel={props.label}>
      <Text kind="label">{props.label}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {props.options.map(([label, value]) => {
          const on = value === props.value;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => props.onChange(value)}
              style={{
                flex: 1,
                minHeight: 46,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? color.gold : color.card,
              }}
            >
              <Text kind="strong" style={{ fontSize: 14, color: on ? color.onGold : color.ink }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text kind="label">{props.hint}</Text>
    </View>
  );
}

export default function NewListing() {
  const live = useLive();
  const [symbol, setSymbol] = useState('');
  const [text, setText] = useState('');
  const [price, setPrice] = useState('');
  const [units, setUnits] = useState('10');
  const [upfront, setUpfront] = useState<number>(25);
  const [onMap, setOnMap] = useState(true);
  const cards = useCards();
  const [length, setLength] = useState<number>(24 * HOUR);
  if (!live) return <Loading title="New listing" back />;
  const { snapshot, network, account } = live;
  const shop = cards.find((card) => same(card.seller, account.id));

  // The place and website share the text's limit. The website goes first.
  const words: Words = { redeemsFor: text.trim(), spot: onMap && shop ? shop.spot : null, site: null };
  const long = (what: Words) => utf8(writePromise(what)).length > MAX_TEXT;
  const withSite = { ...words, site: words.spot ? (shop?.site ?? null) : null };
  const promise = long(withSite) ? words : withSite;

  const errors = {
    symbol:
      COIN_NAMES.includes(symbol)
        ? `${symbol} is a name for the coin. Choose another.`
        : symbol && !/^[A-Z0-9]+$/.test(symbol)
          ? 'Use letters and digits only.'
          : null,
    text:
      long(words)
        ? `Shorten it to ${MAX_TEXT - utf8(writePromise({ ...words, redeemsFor: '' })).length - (words.spot ? 1 : 0)} characters or fewer.`
        : null,
    price: price && !parseIani(price) ? 'Write an amount like 2 or 0.5.' : null,
    units: units && !parseUnits(units) ? 'Write a whole number.' : null,
  };
  const ready =
    symbol && text.trim() && parseIani(price) && parseUnits(units) && !Object.values(errors).some(Boolean);

  const review = () => {
    const blocks = Math.min(Math.ceil(length / network.spacing), MAX_LIFETIME);
    const listing = {
      symbol,
      redeemsFor: writePromise(promise),
      price: parseIani(price)!,
      upfrontBps: upfront * 100,
      maxUnits: parseUnits(units)!,
      expiresAt: BigInt(snapshot.height + blocks),
    };
    set({ ask: asks.list(listing, blocks, network.spacing) });
  };

  return (
    <Screen title="New listing" back>
      <Field
        label="Short name"
        hint="Like JERK or APPLE"
        error={errors.symbol}
        value={symbol}
        maxLength={MAX_SYMBOL}
        autoCapitalize="characters"
        onChangeText={(value) => setSymbol(value.toUpperCase())}
      />
      <Field
        label="What one gets you"
        hint="Exactly what they receive, such as one quarter jerk chicken"
        error={errors.text}
        value={text}
        onChangeText={setText}
      />
      <Field
        label="Price in IANI"
        error={errors.price}
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
      />
      <Field
        label="How many"
        error={errors.units}
        value={units}
        onChangeText={setUnits}
        keyboardType="number-pad"
      />
      <Choice
        label="Paid to you at sale"
        hint={`The other ${100 - upfront}% is locked until you hand over the goods.`}
        options={UPFRONT}
        value={upfront}
        onChange={setUpfront}
      />
      <Choice
        label="Open for"
        hint="Shorter is safer for you, because the price of IANI moves."
        options={LENGTHS}
        value={length}
        onChange={setLength}
      />
      {shop ? (
        <Toggle
          title="Show it on everyone's map"
          detail={
            onMap && shop.site && !promise.site && text.trim()
              ? `At ${shop.name}, ${spotText(shop.spot)}. There is no room left for your website.`
              : `At ${shop.name}, ${spotText(shop.spot)}. This is public and can't be erased.`
          }
          on={onMap}
          onChange={setOnMap}
        />
      ) : (
        <Row
          icon={<RoundIcon name="location" />}
          title="Put it on the map"
          detail="Add your shop first, so people nearby can find it"
          onPress={() => router.push('/my-shop')}
        />
      )}
      <Button label="Review" disabled={!ready} onPress={review} />
    </Screen>
  );
}
