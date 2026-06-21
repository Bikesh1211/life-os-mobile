import { CheckCircle2, Search } from "lucide-react-native";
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
import { useMoviesWatchlist } from "@/modules/movies/queries";
import { WATCHLIST_STATUS_COLORS, WATCHLIST_STATUS_NAMES } from "@/modules/movies/constants";
import { formatRelativeTime } from "@/modules/movies/utils";

export default function MoviesWatched() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const query = useMoviesWatchlist();
  const items = useMemo(() => {
    const list = query.data ?? [];
    return list
      .filter((w) => w.status === "completed")
      .filter((w) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          w.mediaId.toLowerCase().includes(q) ||
          w.notes?.toLowerCase().includes(q)
        );
      });
  }, [query.data, search]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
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
              Watched
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {items.length} item{items.length !== 1 ? "s" : ""}
            </Text>
          </View>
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
              accessibilityLabel="Search watched"
              value={search}
              onChangeText={setSearch}
              placeholder="Search watched…"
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
              <CheckCircle2 size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                Nothing watched yet
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Mark watchlist items as completed and they&apos;ll appear here.
              </Text>
            </View>
          ) : (
            items.map((w) => (
              <View
                key={w.id}
                style={{
                  borderRadius: 12,
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: border,
                  borderLeftWidth: 3,
                  borderLeftColor: WATCHLIST_STATUS_COLORS[w.status],
                  padding: 14,
                  gap: 6,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: fg,
                    fontFamily: "monospace",
                  }}
                >
                  {w.mediaId}
                </Text>
                <Text style={{ fontSize: 11, color: muted }}>
                  {w.completedAt
                    ? `Completed ${formatRelativeTime(w.completedAt)}`
                    : `Added ${formatRelativeTime(w.createdAt)}`}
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
