import { useMemo } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { expeditionDate, placeDate, yearOf } from "@/modules/travel/explore/expedition";
import { useArchive } from "@/modules/travel/explore/queries";

/**
 * Everything, in order.
 *
 * Expeditions and places on one spine rather than two lists, because they
 * happened on one timeline: a trip and the places reached on it belong beside
 * each other, and separating them would be filing by record type instead of by
 * when it happened.
 *
 * Years are the only grouping. Months would be finer than the data — most
 * records carry a date and some carry only a year — and a heading that is
 * sometimes wrong is worse than one that is always coarse.
 */

interface Row {
  id: string;
  kind: "expedition" | "place";
  title: string;
  subtitle: string;
  when: string;
  date: string;
  href: string;
}

export default function TimelineScreen() {
  const insets = useSafeAreaInsets();
  const { archive, isLoading } = useArchive();

  const years = useMemo(() => {
    const rows: Row[] = [
      ...archive.expeditions.map((e) => ({
        id: `e-${e.id}`,
        kind: "expedition" as const,
        title: e.title,
        subtitle: [e.destination, e.country].filter(Boolean).join(", "),
        when: expeditionDate(e),
        date: e.startDate ?? e.endDate ?? "",
        href: `/travel/explore/expeditions/${e.slug}`,
      })),
      ...archive.places
        .filter((p) => p.status === "VISITED")
        .map((p) => ({
          id: `p-${p.id}`,
          kind: "place" as const,
          title: p.name,
          subtitle: [p.city, p.country].filter(Boolean).join(", "),
          when: placeDate(p),
          date: p.visitedAt ?? "",
          href: `/travel/explore/places/${p.slug}`,
        })),
    ].sort((a, b) => b.date.localeCompare(a.date));

    const grouped = new Map<string, Row[]>();
    for (const row of rows) {
      const year = row.date ? yearOf(row.date) : "Undated";
      const list = grouped.get(year);
      if (list) list.push(row);
      else grouped.set(year, [row]);
    }
    return [...grouped.entries()];
  }, [archive]);

  return (
    <ArchiveChrome eyebrow="The timeline">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 20 }}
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
            Every journey, in order
          </Text>
          <Text style={{ fontSize: 13, lineHeight: 19, color: ARCHIVE.textMuted }}>
            Expeditions and the places they reached, on one spine.
          </Text>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ARCHIVE.accent} />
          </View>
        ) : null}

        {years.map(([year, rows]) => (
          <View key={year} style={{ gap: 10 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                letterSpacing: 2,
                color: ARCHIVE.accent,
              }}
            >
              {year}
            </Text>

            {rows.map((row) => (
              <Link key={row.id} href={row.href as never} asChild>
                <Pressable accessibilityRole="link" style={{ flexDirection: "row", gap: 12 }}>
                  {/* The spine: a dot on a line, filled for a journey and open
                      for a single place. */}
                  <View style={{ width: 12, alignItems: "center" }}>
                    <View
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 5,
                        marginTop: 6,
                        borderWidth: 1.5,
                        borderColor: ARCHIVE.accent,
                        backgroundColor:
                          row.kind === "expedition" ? ARCHIVE.accent : "transparent",
                      }}
                    />
                    <View style={{ flex: 1, width: 1, backgroundColor: ARCHIVE.border }} />
                  </View>

                  <View style={{ flex: 1, paddingBottom: 16, gap: 3 }}>
                    <Text style={{ fontSize: 15, fontWeight: "700", color: ARCHIVE.textPrimary }}>
                      {row.title}
                    </Text>
                    <Text style={{ fontSize: 12, color: ARCHIVE.textSecondary }}>
                      {row.subtitle}
                    </Text>
                    <Text style={{ fontSize: 11, color: ARCHIVE.textMuted }}>{row.when}</Text>
                  </View>
                </Pressable>
              </Link>
            ))}
          </View>
        ))}

        {!isLoading && years.length === 0 ? (
          <Text style={{ fontSize: 14, color: ARCHIVE.textMuted }}>
            Nothing dated in the archive yet.
          </Text>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
