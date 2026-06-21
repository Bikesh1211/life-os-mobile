import { useRouter } from "expo-router";
import { Bookmark, Plus, Search, Trash2 } from "lucide-react-native";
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
  useMoviesWatchlist,
  useRemoveWatchlist,
  useUpdateWatchlist,
} from "@/modules/movies/queries";
import {
  WATCHLIST_PRIORITY_COLORS,
  WATCHLIST_PRIORITY_NAMES,
  WATCHLIST_STATUS_COLORS,
  WATCHLIST_STATUS_NAMES,
} from "@/modules/movies/constants";
import type { WatchlistItem, WatchlistStatus } from "@/modules/movies/types";
import { formatRelativeTime } from "@/modules/movies/utils";

const STATUS_FILTERS: Array<"all" | WatchlistStatus> = [
  "all",
  "plan_to_watch",
  "watching",
  "completed",
  "dropped",
];

export default function MoviesWatchlist() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | WatchlistStatus>("all");

  const query = useMoviesWatchlist();
  const remove = useRemoveWatchlist();
  const update = useUpdateWatchlist();

  const items = useMemo(() => {
    const list = query.data ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((w) => {
      if (statusFilter !== "all" && w.status !== statusFilter) return false;
      if (!q) return true;
      return (
        w.mediaId.toLowerCase().includes(q) ||
        w.notes?.toLowerCase().includes(q) ||
        w.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query.data, search, statusFilter]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleRemove = (item: WatchlistItem) => {
    Alert.alert("Remove from watchlist?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => remove.mutate(item.id),
      },
    ]);
  };

  const handleAdvance = useCallback(
    (item: WatchlistItem) => {
      const order: WatchlistStatus[] = [
        "plan_to_watch",
        "watching",
        "completed",
      ];
      const idx = order.indexOf(item.status);
      if (idx >= 0 && idx < order.length - 1) {
        update.mutate({ id: item.id, data: { status: order[idx + 1] } });
      }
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
              Watchlist
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              {items.length} item{items.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add to watchlist"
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 6, paddingTop: 8 }}
        >
          {STATUS_FILTERS.map((s) => {
            const active = s === statusFilter;
            return (
              <Pressable
                key={s}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setStatusFilter(s)}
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
                  {s === "all" ? "All" : WATCHLIST_STATUS_NAMES[s]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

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
              accessibilityLabel="Search watchlist"
              value={search}
              onChangeText={setSearch}
              placeholder="Search watchlist…"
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
              <Bookmark size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                {statusFilter === "all" ? "Watchlist empty" : `No ${WATCHLIST_STATUS_NAMES[statusFilter as WatchlistStatus].toLowerCase()}`}
              </Text>
            </View>
          ) : (
            items.map((w) => {
              const statusColor = WATCHLIST_STATUS_COLORS[w.status];
              const priorityColor = w.priority ? WATCHLIST_PRIORITY_COLORS[w.priority] : null;
              return (
                <View
                  key={w.id}
                  style={{
                    borderRadius: 12,
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: border,
                    borderLeftWidth: 3,
                    borderLeftColor: statusColor,
                    padding: 14,
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <View
                      style={{
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 4,
                        backgroundColor: isDark
                          ? `${statusColor}33`
                          : `${statusColor}22`,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          lineHeight: 14,
                          fontWeight: "700",
                          color: statusColor,
                          letterSpacing: 0.4,
                          textTransform: "uppercase",
                          includeFontPadding: false,
                        }}
                      >
                        {WATCHLIST_STATUS_NAMES[w.status]}
                      </Text>
                    </View>
                    {priorityColor && w.priority ? (
                      <View
                        style={{
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 4,
                          backgroundColor: isDark
                            ? `${priorityColor}33`
                            : `${priorityColor}22`,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: "700",
                            color: priorityColor,
                            textTransform: "uppercase",
                            letterSpacing: 0.4,
                            includeFontPadding: false,
                          }}
                        >
                          {WATCHLIST_PRIORITY_NAMES[w.priority]}
                        </Text>
                      </View>
                    ) : null}
                    <View style={{ marginLeft: "auto", flexDirection: "row", gap: 4 }}>
                      {w.status !== "completed" && w.status !== "dropped" ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Advance status"
                          onPress={() => handleAdvance(w)}
                          hitSlop={6}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 4,
                            borderRadius: 6,
                            backgroundColor: isDark ? `${accent}22` : "rgba(37,99,235,0.10)",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10,
                              fontWeight: "700",
                              color: accent,
                              includeFontPadding: false,
                            }}
                          >
                            Advance
                          </Text>
                        </Pressable>
                      ) : null}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Remove from watchlist"
                        onPress={() => handleRemove(w)}
                        hitSlop={6}
                        style={{ padding: 4 }}
                      >
                        <Trash2 size={14} color="#ef4444" />
                      </Pressable>
                    </View>
                  </View>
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
                  {w.notes ? (
                    <Text
                      numberOfLines={2}
                      style={{ fontSize: 12, color: muted }}
                    >
                      {w.notes}
                    </Text>
                  ) : null}
                  {w.currentSeason || w.currentEpisode ? (
                    <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
                      S{w.currentSeason ?? 1} E{w.currentEpisode ?? 0}
                    </Text>
                  ) : null}
                  <Text style={{ fontSize: 10, color: muted }}>
                    Added {formatRelativeTime(w.createdAt)}
                  </Text>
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
