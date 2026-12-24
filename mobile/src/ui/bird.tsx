// The J bird, flying. bird-shape.js has the drawing and says how it moves.

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import {
  BEAT,
  BODY,
  EYE,
  FEATHERS,
  JOINT,
  lift,
  outline,
  PLACE,
  SWING,
  TAIL,
  tailCurl,
  tailTurn,
  tip,
  WINGS,
  wingTurn,
} from './bird-shape';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const place = `translate(${PLACE.x} ${PLACE.y}) scale(${PLACE.scale})`;
const share = (at: number, start: number) => `${((start + at * PLACE.scale) / 1024) * 100}%`;
const JOINT_AT = [share(JOINT[0], PLACE.x), share(JOINT[1], PLACE.y), 0];

function Wing(props: { beat: SharedValue<number>; index: number; size: number }) {
  const { beat, index, size } = props;
  const [path, fill] = WINGS[index]!;
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${wingTurn(beat.value, index)}deg` }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: JOINT_AT }, turn]}>
      <Svg width={size} height={size} viewBox="0 0 1024 1024">
        <G transform={place}>
          <Path transform={`translate(${JOINT[0]} ${JOINT[1]})`} d={path} fill={fill} />
        </G>
      </Svg>
    </Animated.View>
  );
}

function TailFeather({ swing, index }: { swing: SharedValue<number>; index: number }) {
  const shape = FEATHERS[index]!;
  const props = useAnimatedProps(() => ({
    d: outline(shape, tailCurl(swing.value, index), tailTurn(swing.value, index)),
  }));
  return <AnimatedPath animatedProps={props} fill={TAIL[index]![1]} />;
}

export function Bird({ size }: { size: number }) {
  const beat = useSharedValue(0);
  const swing = useSharedValue(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    const loop = (duration: number) =>
      withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1);
    beat.value = loop(BEAT);
    swing.value = loop(SWING);
  }, [beat, swing, still]);
  const hover = useAnimatedStyle(() => ({
    transform: [
      { translateY: (lift(swing.value) * PLACE.scale * size) / 1024 },
      { rotate: `${tip(swing.value)}deg` },
    ],
  }));
  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel="LIGNUM"
      style={[{ width: size, height: size }, hover]}
    >
      {WINGS.map((_, i) => (
        <Wing key={i} beat={beat} index={i} size={size} />
      ))}
      <View style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size} viewBox="0 0 1024 1024">
          <G transform={place}>
            {TAIL.map((_, i) => (
              <TailFeather key={i} swing={swing} index={i} />
            ))}
            {BODY.map(([d, fill]) => (
              <Path key={d} d={d} fill={fill} />
            ))}
            {EYE.map(([cx, cy, r, fill]) => (
              <Circle key={cx} cx={cx} cy={cy} r={r} fill={fill} />
            ))}
          </G>
        </Svg>
      </View>
    </Animated.View>
  );
}
