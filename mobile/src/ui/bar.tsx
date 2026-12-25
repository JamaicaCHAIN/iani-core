// The floating bar at the bottom of every tab, with the plus button beside it.
// The Counter is on the bar only for people who sell. Everyone else finds it
// behind the plus.

import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { same } from '@wallet/words';
import { useGuard } from '@/guard';
import { useCards } from '@/places';
import { useLive } from '@/wallet';
import { Text, type IconName } from './parts';
import { MenuButton } from './menu';
import { BAR, color } from './theme';

type BarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, [label: string, icon: IconName]> = {
  index: ['Home', 'home'],
  explore: ['Explore', 'map'],
  counter: ['Counter', 'storefront'],
  activity: ['Activity', 'time'],
};

/** Whether this wallet has anything to do with selling. */
function useSells(): boolean {
  const live = useLive();
  const cards = useCards();
  const { selling } = useGuard();
  if (!live) return selling;
  const mine = ({ seller }: { seller: Uint8Array }) => same(seller, live.account.id);
  return selling || cards.some(mine) || live.snapshot.listings.some(mine);
}

export function Bar({ state, emitter, navigateToTab, openMenu }: BarProps & { openMenu: () => void }) {
  const inset = useSafeAreaInsets();
  const sells = useSells();
  const here = state.routes[state.index]?.name;
  return (
    <View pointerEvents="box-none" style={[styles.place, { bottom: inset.bottom + 8 }]}>
      <View accessibilityRole="tablist" style={styles.bar}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          // Never taken away from under someone who is on it.
          if (!tab || (route.name === 'counter' && !sells && here !== 'counter')) return null;
          const [label, icon] = tab;
          const on = state.index === i || (route.name === 'explore' && here === 'shop');
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: on }}
              onPress={() => {
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!on && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={[styles.tab, on && styles.on]}
            >
              <Ionicons
                name={on ? icon : (`${icon}-outline` as IconName)}
                size={23}
                color={on ? color.gold : color.ink}
              />
              <Text numberOfLines={1} style={[styles.label, on && { color: color.gold }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <MenuButton open={openMenu} />
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
  bar: {
    flex: 1,
    height: BAR,
    flexDirection: 'row',
    padding: 5,
    borderRadius: BAR / 2,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
  },
  tab: { flex: 1, borderRadius: BAR / 2, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.night },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
});
