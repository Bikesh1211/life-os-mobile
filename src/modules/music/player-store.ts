import { useEffect, useRef } from "react";
import { create } from "zustand";

import { setAudioModeAsync } from "expo-audio";

import type { AudiusTrack } from "./audius-api";
import { _getPlayer } from "./player-internal";

export type PlayerTrack = {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
  duration: number;
  streamUrl: string;
};

export function audiusTrackToPlayer(track: AudiusTrack): PlayerTrack {
  return {
    id: track.id,
    title: track.title,
    artist: track.userName,
    artworkUrl: track.artwork?.["480x480"] ?? track.artwork?.["150x150"] ?? null,
    duration: track.duration,
    streamUrl: track.streamUrl,
  };
}

type RepeatMode = "off" | "all" | "one";

type PlayerState = {
  currentTrack: PlayerTrack | null;
  queue: PlayerTrack[];
  repeatMode: RepeatMode;
  shuffleMode: boolean;

  playTrack: (track: PlayerTrack) => Promise<void>;
  playQueue: (tracks: PlayerTrack[], startIndex?: number) => Promise<void>;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  seek: (seconds: number) => Promise<void>;
  nextTrack: () => Promise<void>;
  prevTrack: () => Promise<void>;
  setQueue: (tracks: PlayerTrack[]) => void;
  addToQueue: (track: PlayerTrack) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  repeatMode: "off" as RepeatMode,
  shuffleMode: false,

  playTrack: async (track: PlayerTrack) => {
    const player = _getPlayer();
    if (!player) return;
    try {
      player.replace({
        uri: track.streamUrl,
        name: track.title,
      });
    } catch {
      // source replace failed
    }
    try {
      player.setActiveForLockScreen(true, {
        title: track.title,
        artist: track.artist,
        artworkUrl: track.artworkUrl ?? undefined,
      });
    } catch {
      // lock screen not available
    }
    try {
      player.play();
      set({ currentTrack: track });
    } catch {
      // playback failed
    }
  },

  playQueue: async (tracks: PlayerTrack[], startIndex = 0) => {
    const track = tracks[startIndex];
    if (!track) return;
    set({ queue: tracks });
    await get().playTrack(track);
  },

  togglePlay: () => {
    const player = _getPlayer();
    if (!player) return;
    try {
      if (player.playing) {
        player.pause();
      } else {
        player.play();
      }
    } catch {
      // toggle failed
    }
  },

  pause: () => {
    const player = _getPlayer();
    if (!player) return;
    try { player.pause(); } catch {}
  },

  resume: () => {
    const player = _getPlayer();
    if (!player) return;
    try { player.play(); } catch {}
  },

  seek: async (seconds: number) => {
    const player = _getPlayer();
    if (!player) return;
    try { await player.seekTo(seconds); } catch {}
  },

  nextTrack: async () => {
    const { queue, currentTrack, repeatMode } = get();
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    let nextIdx = idx + 1;
    if (nextIdx >= queue.length) {
      if (repeatMode === "all") nextIdx = 0;
      else return;
    }
    const next = queue[nextIdx];
    if (next) await get().playTrack(next);
  },

  prevTrack: async () => {
    const { queue, currentTrack } = get();
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const prevIdx = Math.max(0, idx - 1);
    const prev = queue[prevIdx];
    if (prev) await get().playTrack(prev);
  },

  setQueue: (tracks: PlayerTrack[]) => {
    set({ queue: tracks });
  },

  addToQueue: (track: PlayerTrack) => {
    set((s) => ({ queue: [...s.queue, track] }));
  },

  removeFromQueue: (index: number) => {
    set((s) => {
      const q = [...s.queue];
      q.splice(index, 1);
      return { queue: q };
    });
  },

  clearQueue: () => {
    const player = _getPlayer();
    if (player) {
      try { player.pause(); } catch {}
      try { player.clearLockScreenControls(); } catch {}
    }
    set({ currentTrack: null, queue: [] });
  },

  toggleRepeat: () => {
    set((s) => ({
      repeatMode:
        s.repeatMode === "off" ? "all" : s.repeatMode === "all" ? "one" : "off",
    }));
  },

  toggleShuffle: () => {
    set((s) => ({ shuffleMode: !s.shuffleMode }));
  },
}));

let _audioModeSet = false;

export function useInitAudioMode() {
  useEffect(() => {
    if (_audioModeSet) return;
    _audioModeSet = true;
    try {
      setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: "doNotMix",
      });
    } catch {
      // audio mode not configurable
    }
  }, []);
}

export function usePlayNextOnFinish() {
  const didJustFinishRef = useRef(false);
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  useEffect(() => {
    const player = _getPlayer();
    if (!player) return;
    const sub = player.addListener("playbackStatusUpdate", (status) => {
      if (status.didJustFinish && !didJustFinishRef.current) {
        didJustFinishRef.current = true;
        const state = usePlayerStore.getState();
        if (state.repeatMode === "one") {
          try {
            player.seekTo(0);
            player.play();
          } catch {}
        } else {
          state.nextTrack();
        }
      } else if (!status.didJustFinish) {
        didJustFinishRef.current = false;
      }
    });
    return () => sub.remove();
  }, [currentTrack?.id]);
}
