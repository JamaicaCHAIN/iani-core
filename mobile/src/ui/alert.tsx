// A large card, a sound and a vibration when an order or a payment arrives.

import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { alertsFor, type Alert } from '@/arrived';
import { chime } from '@/device/chime';
import { useLive, useWallet } from '@/wallet';
import { Text } from './parts';
import { makeRoom } from './room';
import { color } from './theme';

const SHOWN = 12_000;
const GAP = 8;
/** A tap this soon was meant for whatever the card has just pushed down. */
const TOO_SOON = 700;

export function Alerts() {
  const live = useLive();
  const { seen } = useWallet();
  const inset = useSafeAreaInsets();
  const known = useRef<{ owner: string; keys: Set<string> } | null>(null);
  const shownAt = useRef(0);
  const [alert, setAlert] = useState<{ newest: Alert; more: number } | null>(null);

  useEffect(() => {
    if (!live) {
      known.current = null;
      setAlert(null);
      return;
    }
    const alerts = alertsFor(live, seen.arrivals);
    const owner = `${live.network.genesis} ${live.account.address}`;
    if (known.current?.owner !== owner) {
      // What was there when the wallet opened is not news.
      known.current = { owner, keys: new Set(alerts.map((a) => a.key)) };
      return;
    }
    const { keys } = known.current;
    const fresh = alerts.filter((a) => !keys.has(a.key));
    if (fresh.length === 0) return;
    fresh.forEach((a) => keys.add(a.key));
    shownAt.current = Date.now();
    setAlert({ newest: fresh[0]!, more: fresh.length - 1 });
    chime();
  }, [live?.snapshot, seen]);

  useEffect(() => {
    if (!alert) {
      makeRoom(0);
      return;
    }
    const timer = setTimeout(() => setAlert(null), SHOWN);
    return () => clearTimeout(timer);
  }, [alert]);

  if (!alert) return null;
  const { newest, more } = alert;
  return (
    <Animated.View
      key={newest.key}
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(180)}
      style={[styles.place, { top: inset.top + GAP }]}
      onLayout={(event) => makeRoom(GAP + event.nativeEvent.layout.height)}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLiveRegion="assertive"
        accessibilityLabel={`${newest.title}. ${newest.detail}`}
        onPress={() => {
          if (Date.now() - shownAt.current < TOO_SOON) return;
          setAlert(null);
          router.push(newest.screen);
        }}
        style={styles.card}
      >
        <Ionicons name="notifications" size={30} color={color.onGold} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
            {newest.title}
          </Text>
          <Text style={styles.detail} numberOfLines={2}>
            {newest.detail}
            {more > 0 && `, and ${more} more`}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={color.onGold} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Under the approval sheet, so it never covers what is about to be signed.
  place: { position: 'absolute', left: 16, right: 16, zIndex: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 26,
    backgroundColor: color.gold,
    // Keeps it apart from a gold button underneath.
    borderWidth: 4,
    borderColor: color.ground,
  },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: color.onGold },
  detail: { fontSize: 15, lineHeight: 20, color: color.onGold },
});
