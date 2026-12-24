import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, type IconName } from '@/ui/parts';
import { Menu } from '@/ui/menu';
import { color } from '@/ui/theme';
import { useWallet } from '@/wallet';

const icon =
  (name: IconName) =>
  ({ color: tint, focused }: { color: any; focused: boolean }) => (
    <Ionicons name={focused ? name : (`${name}-outline` as IconName)} size={25} color={tint} />
  );

export default function TabLayout() {
  const { problem, snapshot } = useWallet();
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: color.gold,
          tabBarInactiveTintColor: color.soft,
          tabBarStyle: {
            backgroundColor: color.ground,
            borderTopColor: color.line,
            height: 62 + inset.bottom,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', lineHeight: 15 },
          sceneStyle: { backgroundColor: color.ground },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
        <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: icon('fast-food') }} />
        <Tabs.Screen name="counter" options={{ title: 'Counter', tabBarIcon: icon('storefront') }} />
        <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: icon('time') }} />
      </Tabs>
      <Menu bottom={62 + inset.bottom} />
      {problem && (
        <View
          accessibilityRole="alert"
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 16,
            right: 96,
            bottom: inset.bottom + 74,
            borderRadius: 14,
            padding: 12,
            backgroundColor: color.badGround,
          }}
        >
          <Text style={{ color: color.bad, fontSize: 14 }}>
            {problem} {snapshot ? 'What you see may be out of date.' : 'Trying again…'}
          </Text>
        </View>
      )}
    </View>
  );
}
