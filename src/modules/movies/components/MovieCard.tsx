import { useRouter } from "expo-router";
import { Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import type { MovieMedia } from "../types";
import { formatReleaseYear, formatRating, formatRuntime } from "../utils";
import { MoviePoster } from "./MoviePoster";
import { P, useThemePaint } from "@/core/theme/runtime";

type MovieCardProps = {
  media: MovieMedia;
  subtitle?: string;
  rightAction?: React.ReactNode;
  onPress?: () => void;
  showPoster?: boolean;
  showMeta?: boolean;
};

export function MovieCard({
  media,
  subtitle,
  rightAction,
  onPress,
  showPoster = true,
  showMeta = true,
}: MovieCardProps) {
  const router = useRouter();
  useThemePaint();
  const cardBg = P.surface;
  const border = P.border;
  const fg = P.textPrimary;
  const muted = P.textMuted;
  const meta = [
    formatReleaseYear(media.releaseDate),
    media.mediaType === "tv"
      ? media.seasons
        ? `${media.seasons} season${media.seasons === 1 ? "" : "s"}`
        : null
      : formatRuntime(media.runtime),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${media.title}`}
      onPress={
        onPress ?? (() => router.push(`/movies/media/${media.id}` as never))
      }
      style={({ pressed }) => ({
        flexDirection: "row",
        gap: 12,
        padding: 12,
        borderRadius: 12,
        backgroundColor: cardBg,
        borderWidth: 1,
        borderColor: border,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      {showPoster ? (
        <MoviePoster
          posterPath={media.posterPath}
          title={media.title}
          size="md"
        />
      ) : null}
      <View style={{ flex: 1, minWidth: 0, gap: 4, justifyContent: "center" }}>
        <Text
          numberOfLines={2}
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: fg,
          }}
        >
          {media.title}
        </Text>
        {showMeta && meta ? (
          <Text
            numberOfLines={1}
            style={{
              fontSize: 11,
              color: muted,
              fontWeight: "500",
            }}
          >
            {meta}
          </Text>
        ) : null}
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={{
              fontSize: 11,
              color: muted,
              fontWeight: "500",
            }}
          >
            {subtitle}
          </Text>
        ) : null}
        {media.voteAverage != null ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 3,
              marginTop: 2,
            }}
          >
            <Star size={11} color="#eab308" fill="#eab308" />
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: muted,
              }}
            >
              {formatRating(media.voteAverage)}
            </Text>
          </View>
        ) : null}
      </View>
      {rightAction ? <View>{rightAction}</View> : null}
    </Pressable>
  );
}

