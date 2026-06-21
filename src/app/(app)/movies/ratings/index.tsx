import { useRouter } from "expo-router";
import { Plus, Search, Star, Trash2 } from "lucide-react-native";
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
  useMoviesRatings,
  useRemoveRating,
} from "@/modules/movies/queries";
import { RATING_COLORS } from "@/modules/movies/constants";
import type { MovieRating } from "@/modules/movies/types";
import { formatRelativeTime } from "@/modules/movies/utils";

export default function MoviesRatings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const query = useMoviesRatings();
  const remove = useRemoveRating();

  const ratings = useMemo(() => {
    const items = query.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (r) =>
        r.mediaId.toLowerCase().includes(q) ||
        r.review?.toLowerCase().includes(q),
    );
  }, [query.data, search]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleRemove = (r: MovieRating) => {
    Alert.alert("Delete rating?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => remove.mutate(r.id),
      },
    ]);
  };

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
              Ratings
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {ratings.length} rating{ratings.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add rating"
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
              accessibilityLabel="Search ratings"
              value={search}
              onChangeText={setSearch}
              placeholder="Search ratings…"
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
              <Text style={{ fontSize: 13, color: muted }}>Loading…</Text>
            </View>
          ) : ratings.length === 0 ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Star size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No ratings yet
              </Text>
            </View>
          ) : (
            ratings.map((r) => {
              const color = RATING_COLORS[r.score] ?? "#6b7280";
              return (
                <View
                  key={r.id}
                  style={{
                    borderRadius: 12,
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: border,
                    borderLeftWidth: 3,
                    borderLeftColor: color,
                    padding: 14,
                    gap: 6,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Star size={16} color={color} fill={color} />
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "800",
                        color,
                      }}
                    >
                      {r.score}/10
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: muted,
                        marginLeft: "auto",
                      }}
                    >
                      {formatRelativeTime(r.createdAt)}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Delete rating"
                      onPress={() => handleRemove(r)}
                      hitSlop={6}
                      style={{ padding: 4 }}
                    >
                      <Trash2 size={14} color="#ef4444" />
                    </Pressable>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      color: muted,
                      fontFamily: "monospace",
                    }}
                  >
                    {r.mediaId}
                  </Text>
                  {r.review ? (
                    <Text
                      numberOfLines={3}
                      style={{ fontSize: 12, color: muted }}
                    >
                      {r.review}
                    </Text>
                  ) : null}
                </View>
              );
            })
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
