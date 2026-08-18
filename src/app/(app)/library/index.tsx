import { useMemo } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RoomChrome } from "@/modules/library/components/RoomChrome";
import { entryDate, type LibraryEntry } from "@/modules/library/entry";
import { useLibrary } from "@/modules/library/queries";
import { ROOM } from "@/modules/library/room";
import { SHELVES, entryHref, shelfFor, shelfHref } from "@/modules/library/shelves";

/**
 * The entrance.
 *
 * Eight shelves, arranged the way a room is arranged rather than alphabetically
 * — the most personal writing first, the most public last. Above them, the two
 * things a reader actually wants on arriving: what they were last reading, and
 * how much is in here.
 *
 * There is no sample shelf. This library is one person's own writing, and
 * inventing entries for it would be inventing a past. An empty shelf says it is
 * empty and points at where to write the first thing.
 */

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", color: ROOM.accent }}>{value}</Text>
      <Text
        style={{
          fontSize: 10,
          letterSpacing: 1.2,
          textTransform: "uppercase",
          color: ROOM.textMuted,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function ContinueReading({ entry }: { entry: LibraryEntry }) {
  const shelf = shelfFor(entry.kind);
  return (
    <Link href={entryHref(entry) as never} asChild>
      <Pressable
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: ROOM.borderStrong,
          backgroundColor: ROOM.surface,
          padding: 16,
          gap: 6,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            letterSpacing: 1.4,
            textTransform: "uppercase",
            color: ROOM.accent,
          }}
        >
          Most recent · {shelf.title}
        </Text>
        <Text style={{ fontSize: 18, fontWeight: "700", color: ROOM.textPrimary }}>
          {entry.title}
        </Text>
        {entry.description ? (
          <Text numberOfLines={2} style={{ fontSize: 13, lineHeight: 19, color: ROOM.textSecondary }}>
            {entry.description}
          </Text>
        ) : null}
        <Text style={{ fontSize: 11, color: ROOM.textMuted }}>
          {entryDate(entry)} · {entry.readingMinutes} min read
        </Text>
      </Pressable>
    </Link>
  );
}

export default function LibraryEntrance() {
  const insets = useSafeAreaInsets();
  const { entries, isLoading, isError } = useLibrary();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of entries) map.set(entry.kind, (map.get(entry.kind) ?? 0) + 1);
    return map;
  }, [entries]);

  const words = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.wordCount, 0),
    [entries],
  );

  const latest = entries[0];

  return (
    <RoomChrome>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 8, paddingTop: 6 }}>
          <Text style={{ fontSize: 28, fontWeight: "700", color: ROOM.textPrimary, letterSpacing: -0.5 }}>
            Everything you have written
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 21, color: ROOM.textSecondary }}>
            Journals, stories, travel tales, articles, blogs, books and ideas — read as one room
            rather than seven modules.
          </Text>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ROOM.accent} />
          </View>
        ) : null}

        {isError ? (
          <Text style={{ fontSize: 13, color: ROOM.danger }}>
            The shelves could not be read just now. Pull back and try again.
          </Text>
        ) : null}

        {!isLoading && entries.length > 0 ? (
          <>
            <View
              style={{
                flexDirection: "row",
                gap: 12,
                padding: 16,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: ROOM.border,
                backgroundColor: ROOM.surface,
              }}
            >
              <Stat value={String(entries.length)} label="Pieces" />
              <Stat value={`${Math.round(words / 1000)}k`} label="Words" />
              <Stat
                value={String(SHELVES.filter((shelf) => (counts.get(shelf.kind) ?? 0) > 0).length)}
                label="Shelves in use"
              />
            </View>

            {latest ? <ContinueReading entry={latest} /> : null}
          </>
        ) : null}

        <View style={{ gap: 10 }}>
          {SHELVES.map((shelf) => {
            const count = counts.get(shelf.kind) ?? 0;
            const Icon = shelf.icon;

            return (
              <Link key={shelf.kind} href={shelfHref(shelf) as never} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`${shelf.title}, ${count} ${count === 1 ? shelf.noun : shelf.nounPlural}`}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 14,
                    padding: 16,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: ROOM.border,
                    backgroundColor: ROOM.surface,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      letterSpacing: 1,
                      color: ROOM.accent,
                      opacity: 0.7,
                      width: 22,
                    }}
                  >
                    {shelf.numeral}
                  </Text>

                  <Icon size={20} color={ROOM.accent} />

                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: ROOM.textPrimary }}>
                      {shelf.title}
                    </Text>
                    <Text numberOfLines={2} style={{ fontSize: 12, lineHeight: 17, color: ROOM.textMuted }}>
                      {count > 0
                        ? `${count} ${count === 1 ? shelf.noun : shelf.nounPlural} · ${shelf.blurb}`
                        : shelf.empty}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            );
          })}
        </View>
      </ScrollView>
    </RoomChrome>
  );
}
