import { Search } from "lucide-react-native";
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
import { useMoviesMediaList } from "@/modules/movies/queries";

export default function MoviesMedia() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"all" | "movie" | "tv">("all");

  const query = useMoviesMediaList();

  const items = useMemo(() => {
    const list = query.data ?? [];
    return list
      .filter((m) => (type === "all" ? true : m.mediaType === type))
      .filter((m) => {
        const s = search.trim().toLowerCase();
        if (!s) return true;
        return (
          m.title.toLowerCase().includes(s) ||
          m.overview?.toLowerCase().includes(s)
        );
      });
  }, [query.data, search, type]);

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
              My Media
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {items.length} saved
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
              accessibilityLabel="Search my media"
              value={search}
              onChangeText={setSearch}
              placeholder="Search your saved titles…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>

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
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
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
          ) : items.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                {search ? "No matches" : "No saved media yet"}
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                {search
                  ? "Try a different keyword."
                  : "Save a movie or show from Discover or Search to see it here."}
              </Text>
            </View>
          ) : (
            items.map((m) => <MovieCard key={m.id} media={m} />)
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

const _a = "#3b82f6";
