// Explore has two sides: the map, and everything for sale as a list.

import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from './parts';
import { color } from './theme';

export function Sides({ on }: { on: 'Map' | 'Markets' }) {
  return (
    <View accessibilityRole="tablist" style={styles.switch}>
      {(['Map', 'Markets'] as const).map((name) => (
        <Pressable
          key={name}
          accessibilityRole="tab"
          accessibilityState={{ selected: on === name }}
          onPress={() => router.navigate(name === 'Map' ? '/explore' : '/shop')}
          style={[styles.half, on === name && { backgroundColor: color.night }]}
        >
          <Text kind="strong" style={on !== name && { color: color.soft }}>
            {name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  switch: {
    flexDirection: 'row',
    width: 220,
    height: 48,
    padding: 4,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
  },
  half: { flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
