import { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";

import type { AudioStatus } from "expo-audio";
import {
  ChevronDown,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react-native";

import { formatDuration } from "@/modules/music/utils";

import { _getPlayer } from "../player-internal";
import { usePlayerStore } from "../player-store";

type Props = {
  onClose?: () => void;
};

export function FullScreenPlayer({ onClose }: Props) {
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const queue = usePlayerStore((s) => s.queue);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const shuffleMode = usePlayerStore((s) => s.shuffleMode);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const seek = usePlayerStore((s) => s.seek);
  const toggleRepeat = usePlayerStore((s) => s.toggleRepeat);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);

  const [status, setStatus] = useState<AudioStatus | null>(null);

  useEffect(() => {
    const player = _getPlayer();
    if (!player) return;
    const sub = player.addListener("playbackStatusUpdate", setStatus);
    return () => sub.remove();
  }, []);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const cardBg = isDark ? "#14141f" : "#ffffff";

  const isPlaying = status?.playing ?? false;
  const currentTime = status?.currentTime ?? 0;
  const duration = status?.duration ?? currentTrack?.duration ?? 0;
  const progress = duration > 0 ? currentTime / duration : 0;

  const seekBarRef = useRef<View>(null);

  const handleSeek = useCallback(
    async (e: { nativeEvent: { locationX: number } }) => {
      const pct = Math.max(0, Math.min(1, e.nativeEvent.locationX / 300));
      await seek(pct * duration);
    },
    [seek, duration],
  );

  const handlePlayPause = useCallback(() => {
    togglePlay();
  }, [togglePlay]);

  if (!currentTrack) return null;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.header}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
          <ChevronDown size={28} color={fg} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: fg }]}>Now Playing</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Queue">
          <ListMusic size={24} color={muted} />
        </Pressable>
      </View>

      <View style={styles.artworkContainer}>
        <View
          style={[
            styles.artworkPlaceholder,
            { backgroundColor: cardBg, borderColor: isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb" },
          ]}
        >
          <Text style={[styles.artworkEmoji, { color: accent }]}>♪</Text>
        </View>
      </View>

      <View style={styles.trackInfo}>
        <Text style={[styles.trackTitle, { color: fg }]} numberOfLines={2}>
          {currentTrack.title}
        </Text>
        <Text style={[styles.trackArtist, { color: muted }]} numberOfLines={1}>
          {currentTrack.artist}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View
          ref={seekBarRef}
          style={[styles.progressTrack, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb" }]}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderRelease={handleSeek}
        >
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(progress * 100, 100)}%` },
              { backgroundColor: accent },
            ]}
          />
          <View
            style={[
              styles.progressThumb,
              { backgroundColor: accent },
              { left: `${Math.min(progress * 100, 100)}%` },
            ]}
          />
        </View>
        <View style={styles.timeRow}>
          <Text style={[styles.timeText, { color: muted }]}>
            {formatDuration(currentTime)}
          </Text>
          <Text style={[styles.timeText, { color: muted }]}>
            {formatDuration(duration)}
          </Text>
        </View>
      </View>

      <View style={styles.controls}>
        <Pressable
          onPress={toggleShuffle}
          accessibilityRole="button"
          accessibilityLabel="Shuffle"
          style={styles.controlBtn}
        >
          <Shuffle size={22} color={shuffleMode ? accent : muted} />
        </Pressable>

        <Pressable
          onPress={prevTrack}
          accessibilityRole="button"
          accessibilityLabel="Previous"
          style={styles.controlBtn}
        >
          <SkipBack size={28} color={fg} />
        </Pressable>

        <Pressable
          onPress={handlePlayPause}
          style={[styles.playBtn, { backgroundColor: accent }]}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause size={32} color="#ffffff" fill="#ffffff" />
          ) : (
            <Play size={32} color="#ffffff" fill="#ffffff" style={{ marginLeft: 2 }} />
          )}
        </Pressable>

        <Pressable
          onPress={nextTrack}
          accessibilityRole="button"
          accessibilityLabel="Next"
          style={styles.controlBtn}
        >
          <SkipForward size={28} color={fg} />
        </Pressable>

        <Pressable
          onPress={toggleRepeat}
          accessibilityRole="button"
          accessibilityLabel="Repeat"
          style={styles.controlBtn}
        >
          {repeatMode === "one" ? (
            <Repeat1 size={22} color={accent} />
          ) : (
            <Repeat size={22} color={repeatMode !== "off" ? accent : muted} />
          )}
        </Pressable>
      </View>

      <View style={styles.bottomSection}>
        <Text style={[styles.queueCount, { color: muted }]}>
          {queue.length > 0
            ? `Up next: ${queue.length - queue.findIndex((t) => t.id === currentTrack.id) - 1} tracks`
            : "No more tracks in queue"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  artworkContainer: {
    alignItems: "center",
    paddingVertical: 32,
  },
  artworkPlaceholder: {
    width: 280,
    height: 280,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  artworkEmoji: {
    fontSize: 96,
  },
  trackInfo: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  trackTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  trackArtist: {
    fontSize: 16,
    marginTop: 4,
  },
  progressContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    position: "relative",
    justifyContent: "center",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressThumb: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: "absolute",
    marginLeft: -6,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  timeText: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    paddingHorizontal: 24,
  },
  controlBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomSection: {
    alignItems: "center",
    paddingTop: 32,
  },
  queueCount: {
    fontSize: 13,
  },
});
