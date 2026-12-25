// The logo, for a moment when the app opens and whenever it leaves the screen,
// so balances and codes never show in the app switcher.

import { useEffect, useState } from 'react';
import { AppState, Platform, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { isAsking } from '@/device/fingerprint';
import { Bird } from './bird';
import { SIZE } from './bird-shape';
import { color } from './theme';

/** How long the bird stays once the app can draw it. */
const MOMENT = 700;
/** How long the bird takes to fly off once the app has opened. */
const LEAVE = 460;

// Android shows its own flying bird until ours is on the screen, then ours
// takes over. See tools/splash-bird.js.
void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 120, fade: true });

export function Cover() {
  const [shown, setShown] = useState(true);
  const gone = useSharedValue(0);
  const fade = useSharedValue(1);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    SplashScreen.hide();
    let opening = true;
    let timer = setTimeout(() => {
      gone.value = withTiming(1, { duration: LEAVE, easing: Easing.in(Easing.quad) });
      fade.value = withDelay(LEAVE * 0.6, withTiming(0, { duration: LEAVE * 0.4 }));
      timer = setTimeout(() => {
        opening = false;
        setShown(false);
      }, LEAVE);
    }, MOMENT);
    const hide = () => {
      // The fingerprint prompt sits on top of the app. Nobody has left it.
      if (isAsking()) return;
      opening = false;
      clearTimeout(timer);
      gone.value = 0;
      fade.value = 1;
      setShown(true);
    };
    const show = () => {
      // Android also says this as the app first opens.
      if (opening) return;
      clearTimeout(timer);
      fade.value = withDelay(250, withTiming(0, { duration: 220 }));
      timer = setTimeout(() => setShown(false), 470);
    };
    const watching = [
      AppState.addEventListener('change', (state) => (state === 'active' ? show() : hide())),
    ];
    if (Platform.OS === 'android') {
      // Android says so here first, before it takes the picture for the switcher.
      watching.push(AppState.addEventListener('blur', hide), AppState.addEventListener('focus', show));
    }
    return () => {
      clearTimeout(timer);
      watching.forEach((w) => w.remove());
    };
  }, [ready, gone, fade]);
  const cover = useAnimatedStyle(() => ({ opacity: fade.value }));
  const bird = useAnimatedStyle(() => ({
    transform: [
      { translateX: -420 * gone.value },
      { translateY: -360 * gone.value },
      { rotate: `${14 * gone.value}deg` },
    ],
  }));
  if (!shown) return null;
  return (
    <Animated.View
      onLayout={() => setReady(true)}
      style={[styles.cover, cover]}
    >
      <Animated.View style={bird}>
        <Bird size={SIZE} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    backgroundColor: color.night,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
