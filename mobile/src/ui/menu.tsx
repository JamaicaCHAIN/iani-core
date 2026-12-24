// The floating menu button on every tab, and the sheet it opens.

import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { signOut } from '@wallet/session';
import { Text, type IconName } from './parts';
import { color } from './theme';

const ITEMS: [icon: IconName, label: string, screen: Href][] = [
  ['paper-plane', 'Pay', '/pay'],
  ['qr-code', 'Receive', '/receive'],
  ['scan', 'Scan', '/scan'],
  ['fast-food', 'Buy goods', '/shop'],
  ['pricetag', 'Sell something', '/list'],
  ['sparkles', 'Ask Jam', '/ask'],
  ['key', 'My 12 words', '/backup'],
  ['settings', 'Settings', '/settings'],
];

export function Menu(props: { bottom: number }) {
  const inset = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Menu"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.fab, { bottom: props.bottom + 16 }, pressed && styles.pressed]}
      >
        <Ionicons name="menu" size={30} color={color.onGold} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={close}
        statusBarTranslucent
      >
        <Pressable style={{ flex: 1 }} onPress={close} accessibilityLabel="Close menu" />
        <View style={[styles.sheet, { paddingBottom: inset.bottom + 16 }]}>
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
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 18,
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: color.gold,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    boxShadow: '0 4px 14px #00000066',
  },
  pressed: { opacity: 0.7 },
  sheet: {
    backgroundColor: color.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: color.line,
    padding: 20,
    gap: 12,
  },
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
