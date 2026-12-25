// Choosing a spot: move the map until the pin stands on it.

import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spotAt } from '@wallet/places';
import { askWhere } from '@/device/where';
import { setDraft, useDraft } from '@/places';
import { Map } from '@/ui/map';
import type { MapHandle, MapView } from '@/ui/map-kind';
import { LOST, START } from '@/ui/map-style';
import { Button, Notice, Text } from '@/ui/parts';
import { color } from '@/ui/theme';
import { RoundButton } from '@/ui/top';

/** Further out than this, a finger's width is a whole street. */
const EXACT = 15;

export default function PinDrop() {
  const chosen = useDraft();
  const inset = useSafeAreaInsets();
  const map = useRef<MapHandle>(null);
  const [start] = useState<MapView>(chosen ? { spot: chosen, zoom: 17 } : START);
  const [view, setView] = useState(start);
  const [broken, setBroken] = useState(false);
  const [lost, setLost] = useState(false);
  const exact = view.zoom >= EXACT;
  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Map flat ref={map} start={start} pins={[]} onMoved={setView} onFail={() => setBroken(true)} />
      <View pointerEvents="none" style={styles.middle}>
        <Ionicons name="location" size={48} color={color.gold} style={{ marginBottom: 46 }} />
      </View>
      <View style={[styles.top, { top: inset.top + 12 }]}>
        <RoundButton icon="chevron-back" label="Back" onPress={() => router.back()} />
        <View style={styles.sign}>
          <Text kind="strong">{exact ? 'Put the pin on your shop' : 'Zoom in to your street'}</Text>
        </View>
      </View>
      <View style={[styles.dock, { bottom: inset.bottom + 20 }]}>
        {broken && <Notice tone="bad">The map could not be drawn on this phone.</Notice>}
        {lost && <Notice tone="bad">{LOST}</Notice>}
        <View style={{ alignItems: 'flex-end' }}>
          <RoundButton
            icon="locate"
            label="Go to where I am"
            onPress={() =>
              void askWhere().then(({ spot }) => {
                setLost(!spot);
                if (spot) map.current?.go({ spot, zoom: 17.5 });
              })
            }
          />
        </View>
        <Button
          label="Use this place"
          disabled={!exact}
          onPress={() => {
            setDraft(spotAt(view.spot.lat, view.spot.lon));
            router.back();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  top: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 10 },
  sign: {
    borderRadius: 24,
    paddingHorizontal: 18,
    minHeight: 48,
    justifyContent: 'center',
    backgroundColor: color.raised,
  },
  dock: { position: 'absolute', left: 20, right: 20, gap: 12 },
});
