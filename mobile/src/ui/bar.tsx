// The floating bar at the bottom of every tab, with the menu button beside it.

import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from './parts';
import { MenuButton } from './menu';
import { BAR, color } from './theme';

type BarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, [label: string, icon: IconName]> = {
  index: ['Home', 'home'],
  shop: ['Markets', 'swap-horizontal'],
  counter: ['Counter', 'storefront'],
  activity: ['Activity', 'time'],
};

export function Bar({ state, emitter, navigateToTab, openMenu }: BarProps & { openMenu: () => void }) {
  const inset = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.place, { bottom: inset.bottom + 8 }]}>
      <View accessibilityRole="tablist" style={styles.bar}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const [label, icon] = tab;
          const on = state.index === i;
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
                size={25}
                color={on ? color.gold : color.ink}
              />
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
});
