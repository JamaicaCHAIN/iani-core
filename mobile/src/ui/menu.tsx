// The menu button beside the floating bar, and the sheet it opens.

import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { signOut } from '@wallet/session';
import { Text, type IconName } from './parts';
import { Sheet } from './sheet';
import { BAR, color } from './theme';

const ITEMS: [icon: IconName, label: string, screen: Href][] = [
  ['paper-plane', 'Send', '/pay'],
  ['qr-code', 'Receive', '/receive'],
  ['scan', 'Scan', '/scan'],
  ['swap-horizontal', 'Markets', '/shop'],
  ['pricetag', 'Sell something', '/list'],
  ['sparkles', 'Ask Lignum', '/ask'],
  ['key', 'My 12 words', '/backup'],
  ['settings', 'Settings', '/settings'],
];

export function MenuButton({ open }: { open: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Menu"
      onPress={open}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}
    >
      <Ionicons name="menu" size={30} color={color.ink} />
    </Pressable>
  );
}

export function Menu({ close }: { close: () => void }) {
  return (
    <Sheet close={close} closeLabel="Close menu">
      <View style={styles.grid}>
        {ITEMS.map(([icon, label, screen]) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => {
              close();
              router.navigate(screen);
            }}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <Ionicons name={icon} size={22} color={color.gold} />
            <Text kind="strong">{label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          close();
          signOut();
        }}
        style={styles.lock}
      >
        <Ionicons name="lock-closed" size={16} color={color.soft} />
        <Text kind="soft">Lock now</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  round: {
    width: BAR,
    height: BAR,
    borderRadius: BAR / 2,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  item: {
    width: '48.5%',
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: color.raised,
  },
  lock: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, minHeight: 44 },
});
