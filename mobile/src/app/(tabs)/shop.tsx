// What sellers offer, laid out like a market. Everything shown is read from the
// chain: IANI has no outside price, and a listing's price never moves.

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { formatIani } from '@wallet/amount';
import type { Listing } from '@wallet/chain/node';
import { expiry, record, same, who } from '@wallet/words';
import { useFavourites } from '@/favourites';
import { Button, Field, Loading, RoundIcon, Row, Screen, Text, TicketBadge } from '@/ui/parts';
import { Sides } from '@/ui/sides';
import { color } from '@/ui/theme';
import { RoundButton } from '@/ui/top';
import { useLive } from '@/wallet';

type Sort = 'Favourites' | 'Trending' | 'New' | 'Ending soon';
const SORTS: Sort[] = ['Favourites', 'Trending', 'New', 'Ending soon'];
const more = (a: bigint, b: bigint) => (a < b ? 1 : a > b ? -1 : 0);
const trending = (a: Listing, b: Listing) => more(a.sold, b.sold) || more(a.id, b.id);

export default function Markets() {
  const live = useLive();
  const hearts = useFavourites();
  const { width } = useWindowDimensions();
  const [side, setSide] = useState<'Goods' | 'Sellers'>('Goods');
  const [sort, setSort] = useState<Sort>('Trending');
  const [search, setSearch] = useState('');
  if (!live) return <Loading title="Markets" />;
  const { snapshot, network } = live;

  const wanted = search.trim().toLowerCase();
  const matches = (l: Listing) =>
    `${l.symbol} ${l.redeemsFor} ${who(l.seller)}`.toLowerCase().includes(wanted);
  const open = snapshot.listings.filter(
    (l) => l.expiresAt >= snapshot.height && l.sold < l.maxUnits && matches(l),
  );
  const hot = open.filter((l) => l.sold > 0n).sort(trending).slice(0, 5);
  const shown = open
    .filter((l) => sort !== 'Favourites' || hearts.includes(`${l.id}`))
    .sort(
      sort === 'New'
        ? (a, b) => more(a.id, b.id)
        : sort === 'Ending soon'
          ? (a, b) => a.expiresAt - b.expiresAt
          : trending,
    );
  const sellers = open.filter((l, i) => open.findIndex((o) => same(o.seller, l.seller)) === i);

  return (
    <Screen pull dock={<Button wide kind="second" label="Sell something" onPress={() => router.push('/list')} />}>
      <View style={styles.top}>
        <Sides on="Markets" />
        <RoundButton icon="globe-outline" label="Open a link" onPress={() => router.push('/browser')} />
      </View>
      <View accessibilityRole="tablist" style={styles.switch}>
        {(['Goods', 'Sellers'] as const).map((name) => (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: side === name }}
            onPress={() => setSide(name)}
            style={[styles.half, side === name && { backgroundColor: color.night }]}
          >
            <Text kind="strong" style={side !== name && { color: color.soft }}>
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
      <Field label="Search markets" placeholder="Jerk chicken" value={search} onChangeText={setSearch} />

      {side === 'Goods' && hot.length > 0 && (
        <>
          <View>
            <Text kind="heading">Hot markets</Text>
            <Text kind="soft">Based on what people have bought</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -20 }}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {hot.map((l) => (
              <Pressable
                key={`${l.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${l.symbol}, ${l.redeemsFor}`}
                onPress={() => router.push(`/goods/${l.id}`)}
                style={[styles.hot, { width: hot.length > 1 ? width - 72 : width - 40 }]}
              >
                <View style={styles.line}>
                  <TicketBadge symbol={l.symbol} />
                  <View style={{ flex: 1 }}>
                    <Text kind="strong">{l.symbol}</Text>
                    <Text kind="soft" numberOfLines={1}>
                      {l.redeemsFor}
                    </Text>
                  </View>
                  <View style={styles.price}>
                    <Text kind="strong" style={{ color: color.green }}>
                      {formatIani(l.price)}
                    </Text>
                  </View>
                </View>
                <View style={[styles.line, styles.under]}>
                  <View style={styles.live} />
                  <Text kind="soft" style={{ flex: 1 }}>
                    <Text kind="strong">{`${l.sold}`}</Text> of {`${l.maxUnits}`} sold
                  </Text>
                  <Text kind="soft">{expiry(l, snapshot.height, network.spacing)}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      <Text kind="heading">{side === 'Goods' ? 'Explore markets' : 'Sellers'}</Text>
      {side === 'Goods' && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -20 }}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {SORTS.map((name) => {
            const on = sort === name;
            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={name}
                accessibilityState={{ selected: on }}
                onPress={() => setSort(name)}
                style={[styles.chip, on && { backgroundColor: color.ink }]}
              >
                {name === 'Favourites' ? (
                  <Ionicons name="heart" size={20} color={on ? color.ground : color.ink} />
                ) : (
                  <Text kind="strong" style={{ color: on ? color.ground : color.soft }}>
                    {name}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {side === 'Goods' &&
        shown.map((l) => (
          <Row
            key={`${l.id}`}
            flat
            icon={<TicketBadge symbol={l.symbol} size={52} />}
            title={l.symbol}
            detail={l.redeemsFor}
            side={formatIani(l.price)}
            sideDetail={`${l.maxUnits - l.sold} left`}
            onPress={() => router.push(`/goods/${l.id}`)}
          />
        ))}
      {side === 'Sellers' &&
        sellers.map((l) => {
          const past = record(snapshot, l.seller);
          const selling = open.filter((o) => same(o.seller, l.seller));
          return (
            <Row
              key={who(l.seller)}
              flat
              icon={<RoundIcon name="storefront" />}
              title={who(l.seller)}
              detail={selling.map((o) => o.symbol).join(', ')}
              side={`${past.redeemed}`}
              sideDetail="handed over"
              onPress={() => setSearchTo(who(l.seller))}
            />
          );
        })}
      {(side === 'Goods' ? shown : sellers).length === 0 && (
        <Text kind="soft">
          {wanted
            ? 'Nothing matches that.'
            : sort === 'Favourites' && side === 'Goods'
              ? 'Tap the heart on a listing to keep it here.'
              : 'Nobody is selling anything right now.'}
        </Text>
      )}
    </Screen>
  );

  /** A seller's own goods are the search for that seller. */
  function setSearchTo(seller: string) {
    setSearch(seller);
    setSort('Trending');
    setSide('Goods');
  }
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switch: {
    alignSelf: 'center',
    flexDirection: 'row',
    width: 250,
    height: 54,
    padding: 5,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
  },
  half: { flex: 1, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  hot: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: color.raised,
    backgroundColor: color.card,
    padding: 18,
    gap: 14,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  under: { borderTopWidth: 1, borderTopColor: color.raised, paddingTop: 14 },
  live: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.green },
  price: {
    backgroundColor: color.goodGround,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  chip: {
    height: 48,
    minWidth: 48,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
