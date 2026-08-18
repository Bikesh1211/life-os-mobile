import { useMemo } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { CATEGORIES } from "@/modules/travel/explore/categories";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { ExpeditionMap } from "@/modules/travel/explore/components/ExpeditionMap";
import {
  Eyebrow,
  ExpeditionCard,
  PlaceRow,
  Rule,
  Stat,
} from "@/modules/travel/explore/components/pieces";
import { useArchive } from "@/modules/travel/explore/queries";

/**
 * The entrance to the archive.
 *
 * What the desk has on it, in the order somebody actually wants it: the tally,
 * the map, the most recent journeys, the kinds of outing, what is next, and the
 * writing. Everything below the fold is a door into a list; everything above it
 * is the answer to "where have I been".
 */

const DOORS = [
  { href: "/travel/explore/timeline", label: "Timeline", note: "Every journey, in order" },
  { href: "/travel/explore/gallery", label: "Gallery", note: "Every photograph" },
  { href: "/travel/explore/bucket-list", label: "Bucket list", note: "Where you are going next" },
];

export default function ExploreEntrance() {
  const insets = useSafeAreaInsets();
  const { archive, isLoading, isError } = useArchive();
  const { stats, expeditions, places, stories } = archive;

  const recent = useMemo(() => expeditions.slice(0, 3), [expeditions]);
  const planned = useMemo(
    () => places.filter((p) => p.status === "WISHLIST").slice(0, 4),
    [places],
  );
  const visited = useMemo(() => places.filter((p) => p.status === "VISITED"), [places]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const place of places) {
      if (!place.category) continue;
      map.set(place.category, (map.get(place.category) ?? 0) + 1);
    }
    for (const expedition of expeditions) {
      if (!expedition.category) continue;
      map.set(expedition.category, (map.get(expedition.category) ?? 0) + 1);
    }
    return map;
  }, [places, expeditions]);

  return (
    <ArchiveChrome>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 8, paddingTop: 6 }}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "700",
              color: ARCHIVE.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            It belongs in a museum
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 21, color: ARCHIVE.textSecondary }}>
            Every journey, every place reached, every photograph and every story — read as one
            record rather than five lists.
          </Text>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ARCHIVE.accent} />
          </View>
        ) : null}

        {isError ? (
          <Text style={{ fontSize: 13, color: ARCHIVE.danger }}>
            The archive could not be read just now.
          </Text>
        ) : null}

        {!isLoading && archive.empty ? (
          <View
            style={{
              padding: 22,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: ARCHIVE.border,
              backgroundColor: ARCHIVE.surface,
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", color: ARCHIVE.textPrimary }}>
              The archive is empty
            </Text>
            <Text style={{ fontSize: 13, lineHeight: 19, color: ARCHIVE.textMuted }}>
              Log a trip, a visited place or a wishlist destination in Travel and it appears here on
              its own — nothing to enter twice.
            </Text>
          </View>
        ) : null}

        {!isLoading && !archive.empty ? (
          <>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                rowGap: 16,
                padding: 16,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: ARCHIVE.border,
                backgroundColor: ARCHIVE.surface,
              }}
            >
              <Stat value={stats.countries} label="Countries" />
              <Stat value={stats.places} label="Places" />
              <Stat value={stats.expeditions} label="Expeditions" />
              <Stat value={stats.photos} label="Photographs" />
              <Stat value={stats.stories} label="Stories" />
              <Stat value={stats.planned} label="Planned" />
              {stats.distanceKm ? (
                <Stat value={`${Math.round(stats.distanceKm)}`} label="Km travelled" />
              ) : null}
              {stats.travelDays ? <Stat value={stats.travelDays} label="Days away" /> : null}
              {stats.highestElevationM ? (
                <Stat value={`${stats.highestElevationM}m`} label="Highest" />
              ) : null}
            </View>

            <View style={{ gap: 10 }}>
              <Eyebrow>The map</Eyebrow>
              <ExpeditionMap places={visited.length > 0 ? visited : places} height={210} />
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              {DOORS.map((door) => (
                <Link key={door.href} href={door.href as never} asChild>
                  <Pressable
                    accessibilityRole="link"
                    style={{
                      flex: 1,
                      padding: 13,
                      borderRadius: 13,
                      borderWidth: 1,
                      borderColor: ARCHIVE.border,
                      backgroundColor: ARCHIVE.surface,
                      gap: 3,
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: "700", color: ARCHIVE.textPrimary }}>
                      {door.label}
                    </Text>
                    <Text style={{ fontSize: 10.5, lineHeight: 14, color: ARCHIVE.textMuted }}>
                      {door.note}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </View>

            {recent.length > 0 ? (
              <View style={{ gap: 12 }}>
                <Rule />
                <Eyebrow>Recent expeditions</Eyebrow>
                {recent.map((expedition) => (
                  <ExpeditionCard key={expedition.id} expedition={expedition} />
                ))}
              </View>
            ) : null}

            <View style={{ gap: 12 }}>
              <Rule />
              <Eyebrow>By kind</Eyebrow>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {CATEGORIES.map((category) => {
                  const count = counts.get(category.key) ?? 0;
                  const Icon = category.icon;
                  return (
                    <Link
                      key={category.key}
                      href={`/travel/explore/${category.segment}` as never}
                      asChild
                    >
                      <Pressable
                        accessibilityRole="link"
                        accessibilityLabel={`${category.label}, ${count} recorded`}
                        style={{
                          flexGrow: 1,
                          flexBasis: "44%",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                          padding: 13,
                          borderRadius: 13,
                          borderWidth: 1,
                          borderColor: ARCHIVE.border,
                          backgroundColor: ARCHIVE.surface,
                          opacity: count > 0 ? 1 : 0.55,
                        }}
                      >
                        <Icon size={18} color={ARCHIVE.accent} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 13.5, fontWeight: "700", color: ARCHIVE.textPrimary }}>
                            {category.label}
                          </Text>
                          <Text style={{ fontSize: 11, color: ARCHIVE.textMuted }}>
                            {count > 0
                              ? `${count} ${count === 1 ? category.noun : category.nounPlural}`
                              : "None yet"}
                          </Text>
                        </View>
                      </Pressable>
                    </Link>
                  );
                })}
              </View>
            </View>

            {planned.length > 0 ? (
              <View style={{ gap: 10 }}>
                <Rule />
                <Eyebrow>The next expeditions</Eyebrow>
                {planned.map((place) => (
                  <PlaceRow key={place.id} place={place} />
                ))}
              </View>
            ) : null}

            {stories.length > 0 ? (
              <View style={{ gap: 10 }}>
                <Rule />
                <Eyebrow>The stories</Eyebrow>
                {stories.slice(0, 4).map((story) => (
                  <Link key={story.id} href={story.href as never} asChild>
                    <Pressable
                      accessibilityRole="link"
                      style={{
                        padding: 15,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: ARCHIVE.border,
                        backgroundColor: ARCHIVE.surface,
                        gap: 5,
                      }}
                    >
                      <Text style={{ fontSize: 15, fontWeight: "700", color: ARCHIVE.textPrimary }}>
                        {story.title}
                      </Text>
                      {story.description ? (
                        <Text
                          numberOfLines={2}
                          style={{ fontSize: 12.5, lineHeight: 18, color: ARCHIVE.textSecondary }}
                        >
                          {story.description}
                        </Text>
                      ) : null}
                      {story.location ? (
                        <Text style={{ fontSize: 11, color: ARCHIVE.textMuted }}>
                          {story.location}
                        </Text>
                      ) : null}
                    </Pressable>
                  </Link>
                ))}
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
