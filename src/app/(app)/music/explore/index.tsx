import { Search, Sparkles } from "lucide-react-native";
import { useState } from "react";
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
import { MusicTabStrip } from "@/modules/music/components/MusicTabStrip";
import { TrackRow } from "@/modules/music/components/TrackRow";
import { AlbumArt } from "@/modules/music/components/AlbumArt";
import {
  useAddMusicLibrary,
  useMusicArtists,
  useMusicExplore,
  useMusicLibrary,
} from "@/modules/music/queries";

export default function MusicExplore() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [search, setSearch] = useState("");

  const explore = useMusicExplore();
  const artists = useMusicArtists();
  const library = useMusicLibrary();
  const addLibrary = useAddMusicLibrary();

  const libraryTrackIds = new Set((library.data ?? []).map((e) => e.trackId));
  const artistMap = new Map((artists.data ?? []).map((a) => [a.id, a]));

  const tracks = explore.data?.tracks ?? [];
  const albums = explore.data?.albums ?? [];
  const artistsList = explore.data?.artists ?? [];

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
            onRefresh={() => explore.refetch()}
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
              Explore
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              Discover new tracks, albums, artists
            </Text>
          </View>
        </View>

        <MusicTabStrip />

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
              accessibilityLabel="Search explore"
              value={search}
              onChangeText={setSearch}
              placeholder="Browse your library…"
              placeholderTextColor={muted}
              style={{ flex: 1, fontSize: 14, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {explore.isLoading ? (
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
          ) : (
            <>
              {artistsList.length > 0 ? (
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
                    Artists
                  </Text>
                  <View style={{ gap: 12 }}>
                    {artistsList.slice(0, 5).map((a) => (
                      <View
                        key={a.id}
                        style={{
                          flexDirection: "row",
                          gap: 12,
                          padding: 12,
                          borderRadius: 12,
                          backgroundColor: cardBg,
                          borderWidth: 1,
                          borderColor: border,
                        }}
                      >
                        <AlbumArt url={a.imageUrl} title={a.name} size="md" />
                        <View style={{ flex: 1, justifyContent: "center" }}>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 14, fontWeight: "700", color: fg }}
                          >
                            {a.name}
                          </Text>
                          {a.genres.length > 0 ? (
                            <Text
                              numberOfLines={1}
                              style={{ fontSize: 11, color: muted, fontWeight: "500" }}
                            >
                              {a.genres.slice(0, 2).join(" · ")}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {albums.length > 0 ? (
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
                    Albums
                  </Text>
                  <View style={{ gap: 12 }}>
                    {albums.slice(0, 5).map((a) => (
                      <View
                        key={a.id}
                        style={{
                          flexDirection: "row",
                          gap: 12,
                          padding: 12,
                          borderRadius: 12,
                          backgroundColor: cardBg,
                          borderWidth: 1,
                          borderColor: border,
                        }}
                      >
                        <AlbumArt url={a.coverArtUrl} title={a.title} size="md" />
                        <View style={{ flex: 1, justifyContent: "center" }}>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 14, fontWeight: "700", color: fg }}
                          >
                            {a.title}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: 11, color: muted, fontWeight: "500" }}
                          >
                            {artistMap.get(a.artistId)?.name ?? "Unknown artist"}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {tracks.length > 0 ? (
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
                    Tracks
                  </Text>
                  <View style={{ gap: 12 }}>
                    {tracks.slice(0, 20).map((t) => (
                      <TrackRow
                        key={t.id}
                        track={t}
                        artistName={artistMap.get(t.artistId)?.name}
                        coverUrl={null}
                        rightAction={
                          libraryTrackIds.has(t.id) ? (
                            <View
                              style={{
                                paddingHorizontal: 8,
                                paddingVertical: 4,
                                borderRadius: 6,
                                backgroundColor: isDark ? "rgba(34,197,94,0.15)" : "rgba(22,163,74,0.10)",
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 10,
                                  fontWeight: "700",
                                  color: "#22c55e",
                                  includeFontPadding: false,
                                }}
                              >
                                ✓
                              </Text>
                            </View>
                          ) : (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Add ${t.title} to library`}
                              onPress={() => addLibrary.mutate(t.id)}
                              hitSlop={6}
                              style={{
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderRadius: 6,
                                backgroundColor: isDark ? `${accent}22` : "rgba(37,99,235,0.10)",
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
                                + Library
                              </Text>
                            </Pressable>
                          )
                        }
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {tracks.length === 0 && albums.length === 0 && artistsList.length === 0 ? (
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
                    Nothing to explore
                  </Text>
                </View>
              ) : null}
            </>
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
