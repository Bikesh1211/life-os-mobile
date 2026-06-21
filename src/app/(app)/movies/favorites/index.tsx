import { useRouter } from "expo-router";
import { Heart, Plus, Search, Trash2 } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import {
  useMoviesFavorites,
  useRemoveFavorite,
  useUpdateFavorite,
} from "@/modules/movies/queries";
import type { MovieFavorite } from "@/modules/movies/types";
import { formatRelativeTime } from "@/modules/movies/utils";

export default function MoviesFavorites() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const query = useMoviesFavorites();
  const remove = useRemoveFavorite();
  const update = useUpdateFavorite();

  const favorites = useMemo(() => {
    const items = query.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((f) =>
      f.mediaId.toLowerCase().includes(q) ||
      f.personalNotes?.toLowerCase().includes(q),
    );
  }, [query.data, search]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#ec4899" : "#db2777";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleRemove = (f: MovieFavorite) => {
    Alert.alert("Remove favorite?", `Remove this favorite?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => remove.mutate(f.mediaId),
      },
    ]);
  };

  const handleIncrementRewatch = useCallback(
    (f: MovieFavorite) => {
      update.mutate({ id: f.id, data: { rewatchCount: f.rewatchCount + 1 } });
    },
    [update],
  );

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
              Favorites
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {favorites.length} favorite{favorites.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add favorite"
            onPress={() => router.navigate("/movies/media" as never)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: accent,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Plus size={16} color="#ffffff" />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                color: "#ffffff",
                includeFontPadding: false,
              }}
            >
              Add
            </Text>
          </Pressable>
        </View>

        <MoviesTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 }}>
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
              accessibilityLabel="Search favorites"
              value={search}
              onChangeText={setSearch}
              placeholder="Search favorites…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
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
              <Text style={{ fontSize: 13, color: muted }}>Loading favorites…</Text>
            </View>
          ) : favorites.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Heart size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No favorites yet
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Find a movie in My Media and tap the heart.
              </Text>
            </View>
          ) : (
            favorites.map((f) => (
              <View
                key={f.id}
                style={{
                  borderRadius: 12,
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: border,
                  padding: 14,
                  gap: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      flex: 1,
                      fontSize: 13,
                      fontWeight: "700",
                      color: fg,
                      fontFamily: "monospace",
                    }}
                  >
                    {f.mediaId}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove favorite"
                    onPress={() => handleRemove(f)}
                    hitSlop={6}
                    style={{ padding: 4 }}
                  >
                    <Trash2 size={14} color="#ef4444" />
                  </Pressable>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Increment rewatch count"
                    onPress={() => handleIncrementRewatch(f)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 8,
                      backgroundColor: isDark ? `${accent}22` : "rgba(219,39,119,0.10)",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: accent,
                        includeFontPadding: false,
                      }}
                    >
                      Rewatched +1
                    </Text>
                  </Pressable>
                  <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
                    {f.rewatchCount}× rewatched
                  </Text>
                </View>
                {f.personalNotes ? (
                  <Text
                    numberOfLines={2}
                    style={{ fontSize: 12, color: muted }}
                  >
                    {f.personalNotes}
                  </Text>
                ) : null}
                <Text style={{ fontSize: 10, color: muted }}>
                  Added {formatRelativeTime(f.addedAt)}
                </Text>
              </View>
            ))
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
