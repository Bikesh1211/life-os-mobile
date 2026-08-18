import { useMemo, useState } from "react";
import { Link, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RoomChrome } from "@/modules/library/components/RoomChrome";
import { applyFilters, entryDate, tagsIn, yearsIn } from "@/modules/library/entry";
import { useLibrary } from "@/modules/library/queries";
import { ROOM } from "@/modules/library/room";
import { entryHref, shelfForSegment } from "@/modules/library/shelves";

/**
 * One shelf.
 *
 * A list, a year filter and a tag filter — the three things that actually
 * narrow a body of writing. Search lives on the entrance rather than here: by
 * the time you have chosen a shelf you are browsing, and browsing is what a
 * shelf is for.
 */

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? ROOM.accent : ROOM.border,
        backgroundColor: active ? ROOM.accentSubtle : "transparent",
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: active ? "700" : "500", color: active ? ROOM.accent : ROOM.textMuted }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function ShelfScreen() {
  const { shelf: segment } = useLocalSearchParams<{ shelf: string }>();
  const insets = useSafeAreaInsets();
  const { entries, isLoading } = useLibrary();

  const [year, setYear] = useState<string | undefined>();
  const [tag, setTag] = useState<string | undefined>();

  const shelf = shelfForSegment(segment ?? "");

  const shelved = useMemo(
    () => (shelf ? entries.filter((entry) => entry.kind === shelf.kind) : []),
    [entries, shelf],
  );

  const years = useMemo(() => yearsIn(shelved), [shelved]);
  const tags = useMemo(() => tagsIn(shelved, 12), [shelved]);
  const shown = useMemo(() => applyFilters(shelved, { year, tag }), [shelved, year, tag]);

  if (!shelf) {
    return (
      <RoomChrome eyebrow="The Library">
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: ROOM.textSecondary }}>
            There is no shelf by that name.
          </Text>
        </View>
      </RoomChrome>
    );
  }

  return (
    <RoomChrome eyebrow={shelf.title}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 8, paddingTop: 4 }}>
          <Text style={{ fontSize: 26, fontWeight: "700", color: ROOM.textPrimary, letterSpacing: -0.4 }}>
            {shelf.title}
          </Text>
          <Text style={{ fontSize: 13, lineHeight: 19, color: ROOM.textSecondary }}>
            {shelf.blurb}
          </Text>
        </View>

        {years.length > 1 || tags.length > 0 ? (
          <View style={{ gap: 10 }}>
            {years.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Chip label="All years" active={!year} onPress={() => setYear(undefined)} />
                {years.map((value) => (
                  <Chip
                    key={value}
                    label={value}
                    active={year === value}
                    onPress={() => setYear(year === value ? undefined : value)}
                  />
                ))}
              </ScrollView>
            ) : null}

            {tags.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Chip label="All tags" active={!tag} onPress={() => setTag(undefined)} />
                {tags.map((value) => (
                  <Chip
                    key={value}
                    label={value}
                    active={tag === value}
                    onPress={() => setTag(tag === value ? undefined : value)}
                  />
                ))}
              </ScrollView>
            ) : null}
          </View>
        ) : null}

        {isLoading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator color={ROOM.accent} />
          </View>
        ) : null}

        {!isLoading && shown.length === 0 ? (
          <View
            style={{
              padding: 24,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: ROOM.border,
              backgroundColor: ROOM.surface,
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "700", color: ROOM.textPrimary }}>
              {shelf.empty}
            </Text>
            <Text style={{ fontSize: 13, lineHeight: 19, color: ROOM.textMuted }}>
              Anything you write in the module behind this shelf appears here on its own.
            </Text>
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          {shown.map((entry) => (
            <Link key={entry.id} href={entryHref(entry) as never} asChild>
              <Pressable
                accessibilityRole="link"
                style={{
                  padding: 16,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: ROOM.border,
                  backgroundColor: ROOM.surface,
                  gap: 6,
                }}
              >
                <Text style={{ fontSize: 16, fontWeight: "700", color: ROOM.textPrimary }}>
                  {entry.title}
                </Text>
                {entry.description ? (
                  <Text numberOfLines={2} style={{ fontSize: 13, lineHeight: 19, color: ROOM.textSecondary }}>
                    {entry.description}
                  </Text>
                ) : null}
                <Text style={{ fontSize: 11, color: ROOM.textMuted }}>
                  {entryDate(entry)}
                  {entry.readingMinutes ? ` · ${entry.readingMinutes} min read` : ""}
                  {entry.status === "DRAFT" ? " · Draft" : ""}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </ScrollView>
    </RoomChrome>
  );
}
