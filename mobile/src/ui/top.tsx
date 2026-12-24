// The bar over the home screen: profile, assistant and bell.

import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { find } from '@wallet/words';
import { newsFor } from '@/news';
import { useProfile } from '@/profile';
import { useLive, useWallet } from '@/wallet';
import { Text, TicketBadge } from './parts';
import { color } from './theme';

/** The chosen token if it is still held, else initials, else a plain figure. */
export function Avatar({ size = 40 }: { size?: number }) {
  const live = useLive();
  const { name, token } = useProfile();
  const id = token === null ? null : BigInt(token);
  const listing = live && id !== null && live.snapshot.held.has(id) ? find(live.snapshot, id) : null;
  if (listing) return <TicketBadge symbol={listing.symbol} size={size} />;
  return (
    <View style={[styles.face, { width: size, height: size, borderRadius: size / 2 }]}>
      {name ? (
        <Text style={{ fontSize: size * 0.42, lineHeight: size * 0.56, fontWeight: '700', color: color.gold }}>
          {[...name][0]!.toUpperCase()}
        </Text>
      ) : (
        <Ionicons name="person" size={size * 0.5} color={color.gold} />
      )}
    </View>
  );
}

export function Top() {
  const live = useLive();
  const { activity } = useWallet();
  const count = live ? newsFor(live, activity).length : 0;
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Profile"
        hitSlop={8}
        onPress={() => router.push('/profile')}
      >
        <Avatar />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ask Jam"
        onPress={() => router.push('/ask')}
        style={({ pressed }) => [styles.ask, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="sparkles" size={18} color={color.gold} />
        <Text kind="strong">Ask Jam</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={count ? `Notifications, ${count} new` : 'Notifications'}
        hitSlop={8}
        onPress={() => router.push('/notifications')}
        style={styles.bell}
      >
        <Ionicons name="notifications-outline" size={26} color={color.ink} />
        {count > 0 && <View style={styles.dot} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  face: { backgroundColor: color.raised, alignItems: 'center', justifyContent: 'center' },
  ask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: color.raised,
  },
  bell: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: color.ground,
    backgroundColor: color.gold,
  },
});
