import { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";

import type { AudioStatus } from "expo-audio";
import { Pause, Play } from "lucide-react-native";

import { _getPlayer } from "../player-internal";
import { usePlayerStore } from "../player-store";

export function NowPlayingBar({ onPress }: { onPress?: () => void }) {
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const [status, setStatus] = useState<AudioStatus | null>(null);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";

  useEffect(() => {
    const player = _getPlayer();
    if (!player) return;
    const sub = player.addListener("playbackStatusUpdate", setStatus);
    return () => sub.remove();
  }, []);

  const isPlaying = status?.playing ?? false;

  const handlePlayPause = useCallback(() => {
    togglePlay();
  }, [togglePlay]);

  if (!currentTrack) return null;

  const progress =
    status && status.duration > 0 ? status.currentTime / status.duration : 0;

  return (
    <Pressable
      onPress={onPress}
      style={[styles.container, { borderTopColor: border }]}
    >
      <View
        style={[
          styles.progressBar,
          { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb" },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            { width: `${Math.min(progress * 100, 100)}%` },
            { backgroundColor: isDark ? "#60a5fa" : "#2563eb" },
          ]}
        />
      </View>

      <View style={styles.inner}>
        <View style={styles.info}>
          <Text style={[styles.title, { color: fg }]} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={[styles.artist, { color: muted }]} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
        </View>

        <Pressable
          onPress={handlePlayPause}
          style={[styles.playBtn, { backgroundColor: isDark ? "#1e1e2e" : "#f3f4f6" }]}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause size={20} color={fg} fill={fg} />
          ) : (
            <Play size={20} color={fg} fill={fg} />
          )}
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingBottom: 4,
  },
  progressBar: {
    height: 2,
  },
  progressFill: {
    height: "100%",
    borderRadius: 1,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  info: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  artist: {
    fontSize: 12,
    marginTop: 1,
  },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
