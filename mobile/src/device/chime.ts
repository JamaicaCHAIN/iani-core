// What a seller hears and feels when something arrives.

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';

let player: AudioPlayer | null = null;

export function chime() {
  Vibration.vibrate([0, 220, 120, 220]);
  try {
    if (!player) {
      // Plays over music, and with the ringer off: a seller asked to hear it.
      void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(
        () => undefined,
      );
      player = createAudioPlayer(require('../../assets/chime.wav'));
    }
    void player.seekTo(0).catch(() => undefined);
    player.play();
  } catch {
    // The card on the screen and the vibration still tell them.
  }
}
