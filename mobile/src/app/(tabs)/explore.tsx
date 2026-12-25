// The map of places nearby, and the same places as a list.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { distance, howFar, type Spot } from '@wallet/places';
import { same } from '@wallet/words';
import {
  iconOf,
  nameOf,
  placesFor,
  setNear,
  showAll,
  takeLook,
  useCards,
  useHidden,
  useNear,
  type Place,
} from '@/places';
import { askWhere, useWhere } from '@/device/where';
import { Above } from '@/ui/above';
import { Bird } from '@/ui/bird';
import { Flower, PETAL } from '@/ui/flower';
import { Map } from '@/ui/map';
import type { MapHandle, MapView, Pin } from '@/ui/map-kind';
import { hasStreets, START, STREET_ZOOM } from '@/ui/map-style';
import { Button, Card, Field, Loading, Notice, RoundIcon, Row, Text } from '@/ui/parts';
import { PlaceSheet } from '@/ui/place';
import { Sheet } from '@/ui/sheet';
import { Sides } from '@/ui/sides';
import { BAR, color } from '@/ui/theme';
import { RoundButton } from '@/ui/top';
import { useLive } from '@/wallet';

/** Closer than this, a place is a flower. Further out it is a dot. */
const FLOWER_ZOOM = 12.5;
/** More than this on the screen at once is a blur, and slow. */
const MOST = 60;

export default function Explore() {
  const live = useLive();
  const cards = useCards();
  const hiding = useHidden();
  const near = useNear();
  const inset = useSafeAreaInsets();
  const map = useRef<MapHandle>(null);
  const [focused, setFocused] = useState(false);
  const [view, setView] = useState<MapView>(START);
  const [open, setOpen] = useState<string | null>(null);
  const closePlace = useCallback(() => setOpen(null), []);
  const [listing, setListing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [broken, setBroken] = useState(false);
  const [search, setSearch] = useState('');
  const me = useWhere(near && focused);
  const going = useRef(false);
  useEffect(() => {
    if (!me || !going.current) return;
    going.current = false;
    map.current?.go({ spot: me, zoom: STREET_ZOOM });
  }, [me]);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      const spot = takeLook();
      let flight: ReturnType<typeof setTimeout> | undefined;
      if (spot) {
        setListing(false);
        setOpen(null);
        // The map has no size to fly in until this tab is on the screen.
        flight = setTimeout(() => map.current?.go({ spot, zoom: 17 }), 120);
      }
      return () => {
        clearTimeout(flight);
        setFocused(false);
      };
    }, []),
  );

  const places = useMemo(() => (live ? placesFor(live, cards, hiding) : []), [live, cards, hiding]);
  const from = me ?? view.spot;
  const nearest = useMemo(() => {
    const far = (place: Place) => distance(from, place.spot);
    return [...places].sort((a, b) => far(a) - far(b));
  }, [places, from]);
  const away = (spot: Spot) => (me ? howFar(distance(me, spot)) : null);

  if (!live) return <Loading title="Explore" />;

  const far = view.zoom < FLOWER_ZOOM;
  const drawn = [...places]
    .sort((a, b) => distance(view.spot, a.spot) - distance(view.spot, b.spot))
    .slice(0, MOST);
  const pins: Pin[] = drawn.map((place) => ({
    key: place.key,
    spot: place.spot,
    view: <Flower place={place} far={far} onPress={() => setOpen(place.key)} />,
  }));
  if (me) {
    pins.push({
      key: 'me',
      spot: me,
      view: (
        <View pointerEvents="none" style={styles.me}>
          <Bird size={76} />
          <View style={styles.shadow} />
        </View>
      ),
    });
  }

  const go = async () => {
    const { allowed, spot } = me ? { allowed: true, spot: me } : await askWhere();
    setNear(allowed);
    if (spot) map.current?.go({ spot, zoom: STREET_ZOOM });
    // The phone is still working out where it is.
    else going.current = allowed;
  };

  const wanted = search.trim().toLowerCase();
  const shown = nearest.filter((place) =>
    [nameOf(place), place.card?.kind, ...place.selling.map((l) => `${l.symbol} ${l.redeemsFor}`)]
      .join(' ')
      .toLowerCase()
      .includes(wanted),
  );
  const place = places.find((p) => p.key === open);
  const mine = cards.some((card) => same(card.seller, live.account.id));
  const bottom = inset.bottom + BAR + 20;

  const sheet = asking ? (
    <Sheet close={() => setAsking(false)} closeLabel="Close">
      <Text kind="heading">Show where you are?</Text>
      <Text>
        LIGNUM puts you on the map while it is open. Your location stays on this phone. It is never
        sent, saved or shown to anyone, and the map is already inside the app.
      </Text>
      <Button
        label="Use my location"
        onPress={() => {
          setAsking(false);
          void go();
        }}
      />
      <Button kind="second" label="Not now" onPress={() => setAsking(false)} />
    </Sheet>
  ) : place && !listing ? (
    <PlaceSheet place={place} live={live} away={away(place.spot)} close={closePlace} />
  ) : null;

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Map ref={map} start={START} pins={pins} onMoved={setView} onFail={() => setBroken(true)} />
      {listing && (
        <ScrollView
          style={styles.list}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 20, paddingTop: inset.top + 80, paddingBottom: bottom + 70, gap: 12 }}
        >
          <Field label="Search places" placeholder="Jerk chicken" value={search} onChangeText={setSearch} />
          {shown.map((p) => (
            <Row
              key={p.key}
              icon={<RoundIcon name={iconOf(p)} tint={p.waiting ? color.gold : PETAL} />}
              title={nameOf(p)}
              detail={p.selling.map((l) => l.redeemsFor).join(', ') || p.card?.kind || 'Pick up here'}
              side={away(p.spot) ?? undefined}
              onPress={() => {
                setListing(false);
                setOpen(p.key);
                map.current?.go({ spot: p.spot, zoom: 17 });
              }}
            />
          ))}
          {shown.length === 0 && (
            <Text kind="soft">{wanted ? 'Nothing matches that.' : 'No places on the map yet.'}</Text>
          )}
          {hiding.length > 0 && (
            <Button kind="plain" label={`Show hidden sellers (${hiding.length})`} onPress={showAll} />
          )}
        </ScrollView>
      )}

      <View pointerEvents="box-none" style={[styles.top, { top: inset.top + 12 }]}>
        <Sides on="Map" />
        <RoundButton icon="globe-outline" label="Open a link" onPress={() => router.push('/browser')} />
      </View>

      <View pointerEvents="box-none" style={[styles.dock, { bottom }]}>
        {broken && !listing && <Notice tone="bad">The map could not be drawn. The list still works.</Notice>}
        {!listing && view.zoom > 9 && !hasStreets(view.spot) && (
          <Card>
            <Text kind="soft">Streets are only drawn for Jamaica and Haiti so far. Places still show here.</Text>
          </Card>
        )}
        {!listing && places.length === 0 && (
          <Card>
            <Text kind="strong">No places here yet</Text>
            <Text kind="soft">Scan a shop's code to add it, or put your own on the map.</Text>
          </Card>
        )}
        <View pointerEvents="box-none" style={styles.buttons}>
          <Button
            kind="second"
            label={mine ? 'My shop' : 'Add my shop'}
            onPress={() => router.push('/my-shop')}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!listing && <RoundButton icon="locate" label="Show where I am" onPress={() => (near ? void go() : setAsking(true))} />}
            <RoundButton
              icon={listing ? 'map' : 'list'}
              label={listing ? 'Show the map' : 'Show as a list'}
              onPress={() => setListing(!listing)}
            />
          </View>
        </View>
        {!listing && (
          <Text style={styles.credit}>© OpenStreetMap contributors, Overture Maps, Natural Earth</Text>
        )}
      </View>

      {sheet && <Above>{sheet}</Above>}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { ...StyleSheet.absoluteFill, backgroundColor: color.ground },
  top: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  dock: { position: 'absolute', left: 20, right: 20, gap: 10 },
  buttons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  credit: { fontSize: 10, lineHeight: 13, color: color.soft, textAlign: 'center' },
  me: { width: 84, height: 88, alignItems: 'center', justifyContent: 'flex-end' },
  shadow: { width: 34, height: 9, borderRadius: 5, backgroundColor: color.night, opacity: 0.7 },
});
