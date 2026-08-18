import { Clock } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { AlbumArt } from "./AlbumArt";
import { formatDuration } from "../utils";
import type { MusicTrack } from "../types";
import { P, useThemePaint } from "@/core/theme/runtime";

type TrackRowProps = {
  track: MusicTrack;
  artistName?: string;
  albumTitle?: string;
  coverUrl?: string | null;
  onPress?: () => void;
  rightAction?: React.ReactNode;
};

export function TrackRow({
  track,
  artistName,
  albumTitle,
  coverUrl,
  onPress,
  rightAction,
}: TrackRowProps) {
  useThemePaint();
  const cardBg = P.surface;
  const border = P.border;
  const fg = P.textPrimary;
  const muted = P.textMuted;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${track.title}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 10,
        borderRadius: 10,
        backgroundColor: cardBg,
        borderWidth: 1,
        borderColor: border,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <AlbumArt url={coverUrl ?? null} title={albumTitle ?? track.title} size="md" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: fg,
          }}
        >
          {track.title}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginTop: 2,
          }}
        >
          <Text
            numberOfLines={1}
            style={{ fontSize: 11, color: muted, fontWeight: "500", flex: 1 }}
          >
            {artistName ?? "Unknown artist"}
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
        }}
      >
        <Clock size={11} color={muted} />
        <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
          {formatDuration(track.duration)}
        </Text>
      </View>
      {rightAction ? <View>{rightAction}</View> : null}
    </Pressable>
  );
}
