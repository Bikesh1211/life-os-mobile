import { Sparkles } from "lucide-react-native";
import { useMemo } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MoviesTabStrip } from "@/modules/movies/components/MoviesTabStrip";
import { MovieCard } from "@/modules/movies/components/MovieCard";
import { useMoviesMediaList } from "@/modules/movies/queries";
import { P, useThemePaint } from "@/core/theme/runtime";

const ANIME_KEYWORDS = [
  "anime",
  "naruto",
  "one piece",
  "dragon ball",
  "bleach",
  "demon slayer",
  "attack on titan",
  "my hero",
  "jujutsu",
  "spy x family",
  "chainsaw man",
  "frieren",
  "sword art",
  "fullmetal",
  "death note",
  "studio ghibli",
  "spirited away",
  "akira",
  "your name",
  "totoro",
];

function isAnime(media: { title: string; overview: string | null; genres: string[] }): boolean {
  const text = `${media.title} ${media.overview ?? ""}`.toLowerCase();
  if (ANIME_KEYWORDS.some((k) => text.includes(k))) return true;
  return media.genres.some((g) => g.toLowerCase().includes("animation"));
}

export default function MoviesAnime() {
  const insets = useSafeAreaInsets();
  useThemePaint();
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const query = useMoviesMediaList();
  const anime = useMemo(() => {
    const list = query.data ?? [];
    return list.filter(isAnime);
  }, [query.data]);

  const bg = P.background;
  const fg = P.textPrimary;
  const muted = P.textMuted;
  const cardBg = P.surface;
  const border = P.border;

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
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: fg, letterSpacing: -0.3 }}>
              Anime
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {anime.length} saved
            </Text>
          </View>
        </View>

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
              <Text style={{ fontSize: 13, color: muted }}>Loading…</Text>
            </View>
          ) : anime.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Sparkles size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No anime saved yet
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Save anime titles from Discover to see them here.
              </Text>
            </View>
          ) : (
            anime.map((m) => <MovieCard key={m.id} media={m} />)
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
