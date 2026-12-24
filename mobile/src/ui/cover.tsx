// The logo, for a moment when the app opens and whenever it leaves the screen,
// so balances and codes never show in the app switcher.

import { useEffect, useState } from 'react';
import { AppState, Image, Platform, StyleSheet } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { color } from './theme';

const MOMENT = 900;

export function Cover() {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    let timer = setTimeout(() => setShown(false), MOMENT);
    const hide = () => {
      clearTimeout(timer);
      setShown(true);
    };
    const show = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setShown(false), 250);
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
  }, []);
  if (!shown) return null;
  return (
    <Animated.View exiting={FadeOut.duration(220)} style={styles.cover}>
      <Image source={require('../../assets/splash.png')} style={styles.logo} />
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
  logo: { width: 240, height: 240 },
});
