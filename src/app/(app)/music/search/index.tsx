import { Search } from "lucide-react-native";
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
  useMusicLibrary,
  useMusicSearch,
} from "@/modules/music/queries";

export default function MusicSearch() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const [query, setQuery] = useState("");

  const search = useMusicSearch(query);
  const library = useMusicLibrary();
  const addLibrary = useAddMusicLibrary();

  const libraryTrackIds = new Set((library.data ?? []).map((e) => e.trackId));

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
            refreshing={search.isRefetching && !search.isLoading}
            onRefresh={() => search.refetch()}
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
              Search
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              Find tracks, albums, and artists
            </Text>
          </View>
        </View>

        <MusicTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 12,
              borderRadius: 12,
              backgroundColor: fieldBg,
              borderWidth: 1,
              borderColor: fieldBorder,
            }}
          >
            <Search size={16} color={muted} />
            <TextInput
              accessibilityLabel="Search"
              value={query}
              onChangeText={setQuery}
              placeholder="Search by title or artist…"
              placeholderTextColor={muted}
              autoFocus
              style={{ flex: 1, fontSize: 15, color: fg, padding: 0 }}
              returnKeyType="search"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {query.length < 2 ? (
            <Text
              style={{
                textAlign: "center",
                color: muted,
                fontSize: 13,
                paddingVertical: 32,
              }}
            >
              Type at least 2 characters to search.
            </Text>
          ) : search.isLoading ? (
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
              <Text style={{ fontSize: 13, color: muted }}>Searching…</Text>
            </View>
          ) : (
            <>
              {search.data?.artists.length ? (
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
                    {search.data!.artists.slice(0, 5).map((a) => (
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
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {search.data?.albums.length ? (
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
                    {search.data!.albums.slice(0, 5).map((a) => (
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
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {search.data?.tracks.length ? (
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
                    {search.data!.tracks.slice(0, 20).map((t) => (
                      <TrackRow
                        key={t.id}
                        track={t}
                        artistName={search.data?.artists.find((a) => a.id === t.artistId)?.name}
                        coverUrl={null}
                        rightAction={
                          libraryTrackIds.has(t.id) ? null : (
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

              {!search.isLoading &&
                !search.data?.artists.length &&
                !search.data?.albums.length &&
                !search.data?.tracks.length ? (
                  <Text
                    style={{
                      textAlign: "center",
                      color: muted,
                      fontSize: 13,
                      paddingVertical: 32,
                    }}
                  >
                    No results.
                  </Text>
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
