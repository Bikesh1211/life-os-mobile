import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import {
  Briefcase,
  Heart,
  History,
  Library,
  ListMusic,
  Search,
  TrendingUp,
} from "lucide-react-native";

import { useMusicDashboard } from "@/modules/music/queries";
import { formatDuration } from "@/modules/music/utils";

import type { AudiusTrack } from "../audius-api";
import { audiusApi } from "../audius-api";
import { audiusTrackToPlayer, usePlayerStore } from "../player-store";

function TrendingTrackCard({
  track,
  index,
  onPlay,
}: {
  track: AudiusTrack;
  index: number;
  onPlay: (track: AudiusTrack) => void;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";

  return (
    <Pressable
      onPress={() => onPlay(track)}
      style={[styles.trackCard, { backgroundColor: cardBg, borderColor: border }]}
    >
      <View style={[styles.trackCardIndex, { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "#f3f4f6" }]}>
        <Text style={[styles.indexText, { color: accent }]}>{index + 1}</Text>
      </View>
      <View style={styles.trackCardInfo}>
        <Text style={[styles.trackCardTitle, { color: fg }]} numberOfLines={1}>
          {track.title}
        </Text>
        <Text style={[styles.trackCardArtist, { color: muted }]} numberOfLines={1}>
          {track.userName}
        </Text>
        <View style={styles.trackCardMeta}>
          {track.genre ? (
            <Text style={[styles.genreTag, { color: muted, borderColor: border }]}>
              {track.genre}
            </Text>
          ) : null}
          <Text style={[styles.duration, { color: muted }]}>
            {formatDuration(track.duration)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function OfficeTrackCard({
  track,
  onPlay,
}: {
  track: AudiusTrack;
  onPlay: (track: AudiusTrack) => void;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  const artworkUrl = track.artwork?.["150x150"] ?? null;

  return (
    <Pressable
      onPress={() => onPlay(track)}
      style={styles.officeCard}
    >
      {artworkUrl ? (
        <Image
          source={{ uri: artworkUrl }}
          style={styles.officeArtwork}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.officeArtwork, styles.officeArtworkFallback, { backgroundColor: isDark ? "#1e1e2e" : "#f3f4f6" }]}>
          <Text style={[styles.officeArtworkEmoji, { color: muted }]}>♪</Text>
        </View>
      )}
      <Text style={[styles.officeTitle, { color: fg }]} numberOfLines={1}>
        {track.title}
      </Text>
      <Text style={[styles.officeArtist, { color: muted }]} numberOfLines={1}>
        {track.userName}
      </Text>
    </Pressable>
  );
}

function QuickLink({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";

  return (
    <Pressable
      onPress={onPress}
      style={[styles.quickLink, { backgroundColor: cardBg, borderColor: border }]}
    >
      <View style={[styles.quickLinkIcon, { backgroundColor: isDark ? "rgba(96,165,250,0.1)" : "rgba(37,99,235,0.08)" }]}>
        {icon}
      </View>
      <Text style={[styles.quickLinkLabel, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function MusicDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<AudiusTrack[]>([]);
  const [trending, setTrending] = useState<AudiusTrack[]>([]);
  const [officeTracks, setOfficeTracks] = useState<AudiusTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchTouched, setSearchTouched] = useState(false);

  const playTrack = usePlayerStore((s) => s.playTrack);
  const playQueue = usePlayerStore((s) => s.playQueue);

  const { data: dashboardData } = useMusicDashboard();

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  useEffect(() => {
    Promise.all([
      audiusApi.trendingTracks(undefined, 10),
      audiusApi.searchTracks("lo-fi", 10),
    ])
      .then(([trendingRes, loFiRes]) => {
        setTrending(trendingRes);
        setOfficeTracks(loFiRes);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setSearchTouched(false);
      return;
    }
    setSearching(true);
    setSearchTouched(true);
    const timer = setTimeout(async () => {
      try {
        const results = await audiusApi.searchTracks(searchQuery.trim(), 10);
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handlePlayTrack = useCallback(
    (track: AudiusTrack) => {
      playTrack(audiusTrackToPlayer(track));
    },
    [playTrack],
  );

  const handlePlayTrending = useCallback(
    (track: AudiusTrack) => {
      const idx = trending.findIndex((t) => t.id === track.id);
      playQueue(trending.map(audiusTrackToPlayer), idx >= 0 ? idx : 0);
    },
    [trending, playQueue],
  );

  const handlePlayOffice = useCallback(
    (track: AudiusTrack) => {
      const idx = officeTracks.findIndex((t) => t.id === track.id);
      playQueue(officeTracks.map(audiusTrackToPlayer), idx >= 0 ? idx : 0);
    },
    [officeTracks, playQueue],
  );

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: fg }]}>Office Beats</Text>
          <Text style={[styles.subtitle, { color: muted }]}>
            Focus music for your workday
          </Text>
        </View>

        <View
          style={[
            styles.searchContainer,
            { backgroundColor: fieldBg, borderColor: fieldBorder },
          ]}
        >
          <Search size={18} color={muted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search tracks..."
            placeholderTextColor={muted}
            style={[styles.searchInput, { color: fg }]}
            returnKeyType="search"
          />
          {searching && <ActivityIndicator size="small" color={accent} />}
        </View>

        {searchTouched && searchResults.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: fg }]}>
              Search Results
            </Text>
            {searchResults.map((track) => (
              <Pressable
                key={track.id}
                onPress={() => handlePlayTrack(track)}
                style={[styles.searchResult, { borderBottomColor: border }]}
              >
                <View style={styles.searchResultInfo}>
                  <Text
                    style={[styles.searchTitle, { color: fg }]}
                    numberOfLines={1}
                  >
                    {track.title}
                  </Text>
                  <Text
                    style={[styles.searchArtist, { color: muted }]}
                    numberOfLines={1}
                  >
                    {track.userName}
                  </Text>
                </View>
                <Text style={[styles.searchDuration, { color: muted }]}>
                  {formatDuration(track.duration)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {searchTouched &&
          !searching &&
          searchResults.length === 0 &&
          searchQuery.length >= 2 && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: muted }]}>
                No results for "{searchQuery}"
              </Text>
            </View>
          )}

        {!searchTouched && (
          <>
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: fg }]}>
                Quick Access
              </Text>
              <View style={styles.quickLinks}>
                <QuickLink
                  icon={<Library size={22} color={accent} />}
                  label="Library"
                  onPress={() => {}}
                />
                <QuickLink
                  icon={<Heart size={22} color="#ef4444" />}
                  label="Favorites"
                  onPress={() => {}}
                />
                <QuickLink
                  icon={<History size={22} color={accent} />}
                  label="History"
                  onPress={() => {}}
                />
                <QuickLink
                  icon={<ListMusic size={22} color="#a855f7" />}
                  label="Playlists"
                  onPress={() => {}}
                />
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Briefcase size={18} color="#10b981" />
                <Text
                  style={[styles.sectionTitle, { color: fg, marginLeft: 8 }]}
                >
                  Office Beats
                </Text>
              </View>
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color={accent}
                  style={styles.loading}
                />
              ) : officeTracks.length === 0 ? (
                <Text style={[styles.emptyText, { color: muted }]}>
                  Could not load office tracks
                </Text>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.officeScroll}
                >
                  {officeTracks.map((track) => (
                    <OfficeTrackCard
                      key={track.id}
                      track={track}
                      onPlay={handlePlayOffice}
                    />
                  ))}
                </ScrollView>
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <TrendingUp size={18} color={accent} />
                <Text
                  style={[styles.sectionTitle, { color: fg, marginLeft: 8 }]}
                >
                  Trending on Audius
                </Text>
              </View>
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color={accent}
                  style={styles.loading}
                />
              ) : trending.length === 0 ? (
                <Text style={[styles.emptyText, { color: muted }]}>
                  Could not load trending
                </Text>
              ) : (
                trending.map((track, i) => (
                  <TrendingTrackCard
                    key={track.id}
                    track={track}
                    index={i}
                    onPlay={handlePlayTrending}
                  />
                ))
              )}
            </View>

            {dashboardData?.stats && (
              <View
                style={[
                  styles.statsCard,
                  { backgroundColor: cardBg, borderColor: border },
                ]}
              >
                <Text style={[styles.statsTitle, { color: fg }]}>
                  Your Stats
                </Text>
                <View style={styles.statsRow}>
                  <View style={styles.stat}>
                    <Text style={[styles.statValue, { color: accent }]}>
                      {dashboardData.stats.totalTracks}
                    </Text>
                    <Text style={[styles.statLabel, { color: muted }]}>
                      Tracks
                    </Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={[styles.statValue, { color: accent }]}>
                      {dashboardData.stats.totalAlbums}
                    </Text>
                    <Text style={[styles.statLabel, { color: muted }]}>
                      Albums
                    </Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={[styles.statValue, { color: accent }]}>
                      {dashboardData.stats.totalArtists}
                    </Text>
                    <Text style={[styles.statLabel, { color: muted }]}>
                      Artists
                    </Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={[styles.statValue, { color: accent }]}>
                      {dashboardData.stats.totalListeningMinutes}
                    </Text>
                    <Text style={[styles.statLabel, { color: muted }]}>
                      Minutes
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    marginLeft: 8,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  quickLinks: {
    flexDirection: "row",
    gap: 10,
  },
  quickLink: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickLinkIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  quickLinkLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  trackCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  trackCardIndex: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  indexText: {
    fontSize: 14,
    fontWeight: "700",
  },
  trackCardInfo: {
    flex: 1,
  },
  trackCardTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  trackCardArtist: {
    fontSize: 12,
    marginTop: 1,
  },
  trackCardMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 8,
  },
  genreTag: {
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    overflow: "hidden",
  },
  duration: {
    fontSize: 11,
  },
  searchResult: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  searchResultInfo: {
    flex: 1,
  },
  searchTitle: {
    fontSize: 15,
    fontWeight: "500",
  },
  searchArtist: {
    fontSize: 13,
    marginTop: 1,
  },
  searchDuration: {
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
  emptyState: {
    paddingHorizontal: 16,
    paddingTop: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
  loading: {
    marginTop: 20,
  },
  statsCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  officeScroll: {
    marginLeft: -16,
    paddingLeft: 12,
  },
  officeCard: {
    width: 150,
    marginRight: 10,
  },
  officeArtwork: {
    width: 150,
    height: 150,
    borderRadius: 12,
  },
  officeArtworkFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  officeArtworkEmoji: {
    fontSize: 36,
  },
  officeTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
  officeArtist: {
    fontSize: 11,
    marginTop: 1,
  },
});
