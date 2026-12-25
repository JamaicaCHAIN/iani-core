// A place on the map: a lignum vitae flower, blue as the real one. It is gold
// when you have something to pick up there.

import { StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { iconOf, nameOf, type Place } from '@/places';
import { Text } from './parts';
import { color } from './theme';

export const PETAL = '#8ea6ff';
const TURNS = [0, 72, 144, 216, 288];

export function Flower(props: { place: Place; onPress: () => void; far: boolean }) {
  const { place, far } = props;
  const petal = place.waiting ? color.gold : PETAL;
  const name = nameOf(place);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={place.waiting ? `${name}, you have something to pick up here` : name}
      onPress={props.onPress}
      style={far ? styles.far : styles.near}
    >
      {far ? (
        <View style={[styles.dot, { backgroundColor: petal }]} />
      ) : (
        <>
          <View style={styles.sign}>
            <Text numberOfLines={1} style={styles.name}>
              {name}
            </Text>
          </View>
          <View style={{ width: 76, height: 94 }}>
            <Svg width={76} height={94} viewBox="0 0 84 104">
              <Ellipse cx={42} cy={98} rx={22} ry={5.5} fill={color.night} opacity={0.65} />
              <Path d="M42 98C41 86 43 78 42 64" stroke="#46b57f" strokeWidth={5} strokeLinecap="round" fill="none" />
              <Path d="M42 88c8-1 13-5 15-12-9 0-14 5-15 12z" fill="#46b57f" />
              <G fill={petal} stroke={color.night} strokeWidth={1.5}>
                {TURNS.map((turn) => (
                  <Ellipse key={turn} cx={42} cy={17} rx={13} ry={16} transform={`rotate(${turn} 42 38)`} />
                ))}
              </G>
              <Circle cx={42} cy={38} r={18} fill={color.night} />
            </Svg>
            <Ionicons name={iconOf(place)} size={20} color={color.ink} style={styles.icon} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  near: { width: 150, alignItems: 'center' },
  far: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: color.night },
  sign: {
    maxWidth: 150,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 1,
    marginBottom: 3,
    backgroundColor: color.night,
  },
  name: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  icon: { position: 'absolute', left: 28, top: 24 },
});
