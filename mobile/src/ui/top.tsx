// The top of the home screen: who you are, then assistant, scan and bell.

import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { find, short } from '@wallet/words';
import { newsFor } from '@/news';
import { usePicture } from '@/nft';
import { useProfile } from '@/profile';
import { useWallet, type Live, useLive } from '@/wallet';
import { Text, TicketBadge, type IconName } from './parts';
import { color } from './theme';

/** The chosen NFT, else the chosen token if it is still held, else initials, else a plain figure. */
export function Avatar({ size = 40 }: { size?: number }) {
  const live = useLive();
  const { name, token } = useProfile();
  const picture = usePicture();
  const id = token === null ? null : BigInt(token);
  const listing = live && id !== null && live.snapshot.held.has(id) ? find(live.snapshot, id) : null;
  if (picture) {
    return (
      <Image
        source={{ uri: picture.image }}
        accessibilityLabel={picture.name}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color.deep }}
      />
    );
  }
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

export function RoundButton(props: {
  icon: IconName;
  label: string;
  onPress: () => void;
  tint?: string;
  dot?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={props.icon} size={22} color={props.tint ?? color.ink} />
      {props.dot && <View style={styles.dot} />}
    </Pressable>
  );
}

const open = (screen: Href) => () => router.push(screen);

export function Top({ live }: { live: Live }) {
  const { activity } = useWallet();
  const { name } = useProfile();
  const count = newsFor(live, activity).length;
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Profile"
        onPress={open('/profile')}
        style={({ pressed }) => [styles.me, pressed && { opacity: 0.7 }]}
      >
        <Avatar size={42} />
        <View style={{ flexShrink: 1 }}>
          <Text kind="strong" numberOfLines={1}>
            {name || 'My wallet'}
          </Text>
          <Text kind="label" numberOfLines={1}>
            {short(live.account.address)}
          </Text>
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <RoundButton icon="sparkles" label="Ask Lignum" tint={color.gold} onPress={open('/ask')} />
        <RoundButton icon="scan" label="Scan" onPress={open('/scan')} />
        <RoundButton
          icon="notifications-outline"
          label={count ? `Notifications, ${count} new` : 'Notifications'}
          dot={count > 0}
          onPress={open('/notifications')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  me: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 6,
    paddingRight: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
  },
  face: { backgroundColor: color.deep, alignItems: 'center', justifyContent: 'center' },
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: color.ground,
    backgroundColor: color.gold,
  },
});
