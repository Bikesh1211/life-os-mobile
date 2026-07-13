import type { AudioPlayer } from "expo-audio";

let _player: AudioPlayer | null = null;

export function _getPlayer(): AudioPlayer | null {
  return _player;
}

export function _initPlayer(): AudioPlayer | null {
  if (_player) return _player;
  try {
    const { createAudioPlayer } = require("expo-audio");
    _player = createAudioPlayer(null, { updateInterval: 250 });
  } catch {
    // native module not available
  }
  return _player;
}
