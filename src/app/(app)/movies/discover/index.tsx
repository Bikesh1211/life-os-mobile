import { Search, Sparkles } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MoviesTabStrip } from "@/modules/movies/components/MoviesTabStrip";
import { MovieCard } from "@/modules/movies/components/MovieCard";
import {
  useMoviesExplore,
  useMoviesOnThisDay,
  useMoviesSearch,
} from "@/modules/movies/queries";
import type { MovieMedia } from "@/modules/movies/types";

type SearchType = "all" | "movie" | "tv";

export default function MoviesDiscover() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<SearchType>("all");

  const explore = useMoviesExplore();
  const onThisDay = useMoviesOnThisDay();
  const searchQuery = useMoviesSearch(search, type);

  const trending = explore.data?.results ?? [];
  const todayEntries = onThisDay.data?.entries ?? [];

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: contentTop - 8,
          paddingBottom: contentBottom + 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={explore.isRefetching && !explore.isLoading}
            onRefresh={() => {
              explore.refetch();
              onThisDay.refetch();
            }}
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
              Discover
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              Trending now + on this day
            </Text>
          </View>
        </View>

        <MoviesTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 12,
              backgroundColor: fieldBg,
              borderWidth: 1,
              borderColor: fieldBorder,
            }}
          >
            <Search size={14} color={muted} />
            <TextInput
              accessibilityLabel="Search TMDB"
              value={search}
              onChangeText={setSearch}
              placeholder="Search TMDB…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
          {search.length >= 2 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}
            >
              {(["all", "movie", "tv"] as const).map((t) => {
                const active = t === type;
                return (
                  <Pressable
                    key={t}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setType(t)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: active
                        ? isDark
                          ? "rgba(96,165,250,0.18)"
                          : "rgba(37,99,235,0.10)"
                        : isDark
                          ? "rgba(255,255,255,0.06)"
                          : "rgba(0,0,0,0.05)",
                      borderWidth: 1,
                      borderColor: active
                        ? isDark
                          ? "#60a5fa"
                          : "#2563eb"
                        : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: active ? isDark ? "#60a5fa" : "#2563eb" : muted,
                      }}
                    >
                      {t === "all" ? "All" : t === "movie" ? "Movies" : "TV Shows"}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
        </View>

        {search.length >= 2 ? (
          <View style={{ paddingHorizontal: 16, gap: 12 }}>
            <Text
              style={{
                fontSize: 11,
                color: muted,
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: 0.6,
                includeFontPadding: false,
              }}
            >
              Search results
            </Text>
            {searchQuery.isLoading ? (
              <View
                style={{
                  padding: 24,
                  alignItems: "center",
                  backgroundColor: cardBg,
                  borderRadius: 12,
                }}
              >
                <ActivityIndicator size="small" color={muted} />
              </View>
            ) : (searchQuery.data?.media.length ?? 0) === 0 ? (
              <Text style={{ color: muted, fontSize: 13 }}>No results.</Text>
            ) : (
              searchQuery.data?.media.map((m) => <MovieCard key={m.id} media={m} />)
            )}
          </View>
        ) : null}

        {todayEntries.length > 0 ? (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text
              style={{
                fontSize: 11,
                color: muted,
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: 0.6,
                includeFontPadding: false,
                marginBottom: 8,
              }}
            >
              On this day
            </Text>
            <View
              style={{
                padding: 14,
                backgroundColor: cardBg,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border,
                gap: 6,
              }}
            >
              {todayEntries.slice(0, 3).flatMap((e) =>
                e.memories.slice(0, 2).map((m) => (
                  <Text
                    key={m.id}
                    numberOfLines={2}
                    style={{ fontSize: 12, color: fg }}
                  >
                    · {m.title ?? m.contextText.slice(0, 60)}
                  </Text>
                )),
              )}
            </View>
          </View>
        ) : null}

        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 8,
            }}
          >
            <Sparkles size={14} color={accent} />
            <Text
              style={{
                fontSize: 11,
                color: muted,
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: 0.6,
                includeFontPadding: false,
              }}
            >
              Trending
            </Text>
          </View>
          {explore.isLoading ? (
            <View
              style={{
                padding: 24,
                alignItems: "center",
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <ActivityIndicator size="small" color={muted} />
            </View>
          ) : trending.length === 0 ? (
            <View
              style={{
                padding: 24,
                alignItems: "center",
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 13, color: muted }}>
                Nothing trending right now.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {trending.map((m: MovieMedia) => (
                <MovieCard key={m.id} media={m} />
              ))}
            </View>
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

const _accent = "#3b82f6";
