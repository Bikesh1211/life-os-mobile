import { createAudioPlayer } from "expo-audio";
import type { AudioPlayer } from "expo-audio";

let _player: AudioPlayer | null = null;

try {
  _player = createAudioPlayer(null, { updateInterval: 250 });
} catch {
  // Native module not available (Expo Go, missing prebuild, etc.)
}

export function _getPlayer(): AudioPlayer | null {
  return _player;
}
