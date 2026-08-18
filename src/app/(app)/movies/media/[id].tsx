import { useLocalSearchParams } from "expo-router";
import { Star } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MoviesTabStrip } from "@/modules/movies/components/MoviesTabStrip";
import { MoviePoster } from "@/modules/movies/components/MoviePoster";
import {
  useAddFavorite,
  useAddWatchlist,
  useMoviesMedia,
} from "@/modules/movies/queries";
import { formatReleaseDate, formatRuntime, posterUrl } from "@/modules/movies/utils";
import { P, useThemePaint } from "@/core/theme/runtime";

export default function MoviesMediaDetail() {
  const insets = useSafeAreaInsets();
  useThemePaint();
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const params = useLocalSearchParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const query = useMoviesMedia(id);
  const addFavorite = useAddFavorite();
  const addWatchlist = useAddWatchlist();
  const [favLoading, setFavLoading] = useState(false);
  const [watchLoading, setWatchLoading] = useState(false);

  const bg = P.background;
  const fg = P.textPrimary;
  const muted = P.textMuted;
  const cardBg = P.surface;
  const border = P.border;
  const accent = P.accent;

  const media = query.data;
  const poster = media?.posterPath ? posterUrl(media.posterPath) : null;
  const backdrop = media?.backdropPath
    ? `https://image.tmdb.org/t/p/w1280${media.backdropPath}`
    : null;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 0,
          paddingBottom: contentBottom + 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isLoading}
            onRefresh={() => query.refetch()}
            tintColor={muted}
          />
        }
        {...scroll}
      >
        <MoviesTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
          {query.isLoading ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <ActivityIndicator size="small" color={muted} />
            </View>
          ) : media ? (
            <View
              style={{
                padding: 14,
                borderRadius: 12,
                backgroundColor: cardBg,
                borderWidth: 1,
                borderColor: border,
                gap: 12,
              }}
            >
              <View style={{ flexDirection: "row", gap: 12 }}>
                <MoviePoster posterPath={media.posterPath} title={media.title} size="lg" />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "800",
                      color: fg,
                    }}
                  >
                    {media.title}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                      flexWrap: "wrap",
                    }}
                  >
                    <Text style={{ fontSize: 11, color: muted }}>
                      {media.mediaType === "tv" ? "TV Show" : "Movie"}
                    </Text>
                    {media.releaseDate ? (
                      <Text style={{ fontSize: 11, color: muted }}>
                        · {formatReleaseDate(media.releaseDate)}
                      </Text>
                    ) : null}
                    {media.runtime ? (
                      <Text style={{ fontSize: 11, color: muted }}>
                        · {formatRuntime(media.runtime)}
                      </Text>
                    ) : null}
                  </View>
                  {media.voteAverage != null ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Star size={14} color="#eab308" fill="#eab308" />
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "800",
                          color: fg,
                        }}
                      >
                        {media.voteAverage.toFixed(1)}
                      </Text>
                    </View>
                  ) : null}
                  {media.seasons ? (
                    <Text style={{ fontSize: 11, color: muted }}>
                      {media.seasons} season{media.seasons === 1 ? "" : "s"} · {media.episodes ?? 0} episodes
                    </Text>
                  ) : null}
                </View>
              </View>

              {backdrop ? (
                <View
                  style={{
                    height: 160,
                    borderRadius: 8,
                    overflow: "hidden",
                    backgroundColor: P.surfaceElevated,
                  }}
                >
                  <View style={{ flex: 1, backgroundColor: "#000" }} />
                </View>
              ) : null}

              {media.overview ? (
                <View>
                  <Text
                    style={{
                      fontSize: 11,
                      color: muted,
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      marginBottom: 6,
                      includeFontPadding: false,
                    }}
                  >
                    Overview
                  </Text>
                  <Text style={{ fontSize: 13, color: fg, lineHeight: 20 }}>
                    {media.overview}
                  </Text>
                </View>
              ) : null}

              <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add to favorites"
                  disabled={favLoading}
                  onPress={async () => {
                    try {
                      setFavLoading(true);
                      await addFavorite.mutateAsync({ mediaId: media.id });
                    } catch {} finally {
                      setFavLoading(false);
                    }
                  }}
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingVertical: 12,
                    borderRadius: 10,
                    backgroundColor: "#ec4899",
                  }}
                >
                  {favLoading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text
                      style={{
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: "700",
                      }}
                    >
                      Favorite
                    </Text>
                  )}
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add to watchlist"
                  disabled={watchLoading}
                  onPress={async () => {
                    try {
                      setWatchLoading(true);
                      await addWatchlist.mutateAsync({ mediaId: media.id });
                    } catch {} finally {
                      setWatchLoading(false);
                    }
                  }}
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingVertical: 12,
                    borderRadius: 10,
                    backgroundColor: accent,
                  }}
                >
                  {watchLoading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text
                      style={{
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: "700",
                      }}
                    >
                      Watchlist
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : (
            <Text style={{ color: muted, fontSize: 13, padding: 24, textAlign: "center" }}>
              Media not found.
            </Text>
          )}
        </View>
      </ScrollView>

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: insets.top,
          backgroundColor: bg,
        }}
      />
    </View>
  );
}
