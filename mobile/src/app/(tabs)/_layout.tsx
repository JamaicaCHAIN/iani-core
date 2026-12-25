import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AboveBar } from '@/ui/above';
import { Bar } from '@/ui/bar';
import { Menu } from '@/ui/menu';
import { Text } from '@/ui/parts';
import { BAR, color } from '@/ui/theme';
import { useWallet } from '@/wallet';

export default function TabLayout() {
  const { problem, snapshot } = useWallet();
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <Bar {...props} openMenu={() => setMenu(true)} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.ground } }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="explore" />
        <Tabs.Screen name="shop" />
        <Tabs.Screen name="counter" />
        <Tabs.Screen name="activity" />
      </Tabs>
      {problem && (
        <View
          accessibilityRole="alert"
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: inset.bottom + BAR + 86,
            borderRadius: 18,
            padding: 14,
            backgroundColor: color.badGround,
          }}
        >
          <Text style={{ color: color.bad, fontSize: 14 }}>
            {problem} {snapshot ? 'What you see may be out of date.' : 'Trying again…'}
          </Text>
        </View>
      )}
      <AboveBar />
      {menu && <Menu close={closeMenu} />}
    </View>
  );
}
