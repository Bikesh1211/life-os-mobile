import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { ExpeditionMap } from "@/modules/travel/explore/components/ExpeditionMap";
import { Eyebrow, PlaceRow, Stat } from "@/modules/travel/explore/components/pieces";
import type { PlacePriority } from "@/modules/travel/explore/expedition";
import { useArchive } from "@/modules/travel/explore/queries";

/**
 * The next expeditions.
 *
 * Ordered by how badly a place is wanted rather than by when it was added,
 * because a bucket list sorted by entry date is a list of things you thought of
 * recently. `dream` leads; everything with no priority set sits at the end
 * rather than in the middle, where it would read as deliberately ranked low.
 */

const ORDER: Record<PlacePriority, number> = { dream: 0, high: 1, medium: 2, low: 3 };

const BANDS: { key: PlacePriority | "unset"; label: string; note: string }[] = [
  { key: "dream", label: "Dreams", note: "The ones the list exists for" },
  { key: "high", label: "Next", note: "Planned, or close to it" },
  { key: "medium", label: "Someday", note: "Wanted, unscheduled" },
  { key: "low", label: "Maybe", note: "Noted, not chased" },
  { key: "unset", label: "Unranked", note: "No priority set" },
];

export default function BucketListScreen() {
  const insets = useSafeAreaInsets();
  const { archive, isLoading } = useArchive();
  const [year, setYear] = useState<number | undefined>();

  const planned = useMemo(
    () => archive.places.filter((p) => p.status === "WISHLIST"),
    [archive.places],
  );

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const place of planned) if (place.plannedYear) set.add(place.plannedYear);
    return [...set].sort();
  }, [planned]);

  const shown = useMemo(
    () => (year ? planned.filter((p) => p.plannedYear === year) : planned),
    [planned, year],
  );

  const bands = useMemo(
    () =>
      BANDS.map((band) => ({
        ...band,
        places: shown
          .filter((p) => (band.key === "unset" ? !p.priority : p.priority === band.key))
          .sort((a, b) => (ORDER[a.priority!] ?? 9) - (ORDER[b.priority!] ?? 9)),
      })).filter((band) => band.places.length > 0),
    [shown],
  );

  const budget = useMemo(
    () => shown.reduce((sum, place) => sum + (place.estimatedBudget ?? 0), 0),
    [shown],
  );

  return (
    <ArchiveChrome eyebrow="The bucket list">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 6, paddingTop: 4 }}>
          <Text
            style={{
              fontSize: 26,
              fontWeight: "700",
              color: ARCHIVE.textPrimary,
              letterSpacing: -0.4,
            }}
          >
            Where you are going next
          </Text>
          <Text style={{ fontSize: 13, lineHeight: 19, color: ARCHIVE.textMuted }}>
            Tick one off in Travel and it moves into the archive proper — on the map, in the
            timeline, with the plan it arrived with kept intact.
          </Text>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ARCHIVE.accent} />
          </View>
        ) : null}

        {!isLoading && planned.length === 0 ? (
          <View
            style={{
              padding: 22,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: ARCHIVE.border,
              backgroundColor: ARCHIVE.surface,
            }}
          >
            <Text style={{ fontSize: 14, color: ARCHIVE.textMuted }}>
              Nothing on the list yet. Add a destination to the Travel wishlist and it appears here.
            </Text>
          </View>
        ) : null}

        {planned.length > 0 ? (
          <>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                rowGap: 14,
                padding: 16,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: ARCHIVE.border,
                backgroundColor: ARCHIVE.surface,
              }}
            >
              <Stat value={shown.length} label="Destinations" />
              <Stat
                value={new Set(shown.map((p) => p.country).filter(Boolean)).size}
                label="Countries"
              />
              {budget > 0 ? <Stat value={Math.round(budget).toLocaleString()} label="Budgeted" /> : null}
            </View>

            {years.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {[undefined, ...years].map((value, i) => {
                  const active = year === value;
                  return (
                    <Pressable
                      key={value ?? `all-${i}`}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setYear(value)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: active ? ARCHIVE.accent : ARCHIVE.border,
                        backgroundColor: active ? ARCHIVE.accentSubtle : "transparent",
                      }}
                    >
                      <Text
                        style={{ fontSize: 12, color: active ? ARCHIVE.accent : ARCHIVE.textMuted }}
                      >
                        {value ?? "Any year"}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}

            <ExpeditionMap places={shown} height={180} />

            {bands.map((band) => (
              <View key={band.key} style={{ gap: 10 }}>
                <View style={{ gap: 3 }}>
                  <Eyebrow>{band.label}</Eyebrow>
                  <Text style={{ fontSize: 11.5, color: ARCHIVE.textMuted }}>{band.note}</Text>
                </View>
                {band.places.map((place) => (
                  <PlaceRow key={place.id} place={place} />
                ))}
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
