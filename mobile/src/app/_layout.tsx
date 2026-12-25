import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { refresh } from '@wallet/session';
import { takeWaiting } from '@/codes';
import { check, moved, proved, touch } from '@/guard';
import { Alerts } from '@/ui/alert';
import { Approve } from '@/ui/approve';
import { Cover } from '@/ui/cover';
import { color } from '@/ui/theme';
import { useWallet } from '@/wallet';

const POLL = 3_000;

/** Keeps the screen current while it is open, and locks a phone left alone. */
function useUpkeep() {
  useEffect(() => {
    const tick = () => {
      check();
      if (AppState.currentState === 'active') void refresh();
    };
    const timer = setInterval(tick, POLL);
    const watching = AppState.addEventListener('change', (state) => {
      if (state === 'background') moved(true);
      if (state === 'active') moved(false);
      tick();
    });
    return () => {
      clearInterval(timer);
      watching.remove();
    };
  }, []);
}

export default function Root() {
  const { vault, account, ask } = useWallet();
  useUpkeep();
  useEffect(() => {
    if (!account) return;
    proved();
    const screen = takeWaiting();
    if (screen) router.push(screen);
  }, [account]);
  return (
    <View
      style={{ flex: 1, backgroundColor: color.ground }}
      onStartShouldSetResponderCapture={() => {
        touch();
        return false;
      }}
    >
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.ground } }}
      >
        <Stack.Protected guard={!!account}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="pay" />
          <Stack.Screen name="receive" options={{ presentation: 'modal' }} />
          <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="goods/[id]" />
          <Stack.Screen name="token/[id]" />
          <Stack.Screen name="give/[id]" />
          <Stack.Screen name="use/[id]" />
          <Stack.Screen name="order/[id]" />
          <Stack.Screen name="placing/[hash]/[goods]" />
          <Stack.Screen name="mine/[id]" />
          <Stack.Screen name="check/[id]" />
          <Stack.Screen name="list" />
          <Stack.Screen name="my-shop" />
          <Stack.Screen name="pin" />
          <Stack.Screen name="card" />
          <Stack.Screen name="browser" />
          <Stack.Screen name="backup" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="entry/[key]" />
          <Stack.Screen name="ask" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={!account && !!vault}>
          <Stack.Screen name="unlock" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={!vault}>
          <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
      <Alerts />
      {account && ask && <Approve ask={ask} />}
      <Cover />
    </View>
  );
}
