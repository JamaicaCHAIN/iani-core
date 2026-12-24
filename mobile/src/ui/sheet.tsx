// A panel that rises from the bottom. It is part of the page, not a separate
// window: Android reports a separate window as leaving the app, and the cover
// could not hide it in the app switcher.

import { useEffect, type ReactNode } from 'react';
import { BackHandler, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color } from './theme';

export function Sheet(props: { close: () => void; closeLabel: string; children: ReactNode }) {
  const { close } = props;
  const inset = useSafeAreaInsets();
  useEffect(() => Keyboard.dismiss(), []);
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => back.remove();
  }, [close]);
  return (
    <View accessibilityViewIsModal style={styles.room}>
      <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={styles.shade}>
        <Pressable style={{ flex: 1 }} onPress={close} accessibilityLabel={props.closeLabel} />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(240)}
        exiting={SlideOutDown.duration(180)}
        style={[styles.sheet, { paddingBottom: inset.bottom + 20 }]}
      >
        <View style={styles.grip} />
        {props.children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { ...StyleSheet.absoluteFill, zIndex: 5, justifyContent: 'flex-end' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: '#000000aa' },
  sheet: {
    maxHeight: '88%',
    backgroundColor: color.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: color.line,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
  },
  grip: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.line },
});
