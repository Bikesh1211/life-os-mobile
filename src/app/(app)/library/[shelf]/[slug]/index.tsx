import { useMemo } from "react";
import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { BookOpen } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Prose } from "@/modules/library/components/Prose";
import { RoomChrome } from "@/modules/library/components/RoomChrome";
import { entryDate, relatedEntries } from "@/modules/library/entry";
import { useEntry, useLibrary } from "@/modules/library/queries";
import { ROOM } from "@/modules/library/room";
import { entryHref, readHref, shelfForSegment } from "@/modules/library/shelves";

/**
 * One entry.
 *
 * A short entry is read here in full. A chaptered one shows its cover, its
 * synopsis and its table of contents, and hands off to the reader — because a
 * book and a journal entry want different rooms, and pretending otherwise is
 * how a reading screen ends up serving neither well.
 */
export default function EntryScreen() {
  const { shelf: segment, slug } = useLocalSearchParams<{ shelf: string; slug: string }>();
  const insets = useSafeAreaInsets();

  const shelf = shelfForSegment(segment ?? "");
  const { entry, isLoading, chaptersLoading } = useEntry(shelf?.kind, slug);
  const { entries } = useLibrary();

  const related = useMemo(
    () => (entry ? relatedEntries(entry, entries, 3) : []),
    [entry, entries],
  );

  if (isLoading) {
    return (
      <RoomChrome eyebrow={shelf?.title}>
        <View style={{ paddingVertical: 64, alignItems: "center" }}>
          <ActivityIndicator color={ROOM.accent} />
        </View>
      </RoomChrome>
    );
  }

  if (!entry) {
    return (
      <RoomChrome eyebrow={shelf?.title}>
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: ROOM.textSecondary }}>
            Nothing on this shelf goes by that name.
          </Text>
        </View>
      </RoomChrome>
    );
  }

  const chaptered = shelf?.chaptered ?? false;

  return (
    <RoomChrome eyebrow={shelf?.title}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 96,
        }}
        showsVerticalScrollIndicator={false}
      >
        {entry.coverImage ? (
          <Image
            source={{ uri: entry.coverImage }}
            style={{ width: "100%", aspectRatio: 3 / 2, borderRadius: 14, marginBottom: 18 }}
            contentFit="cover"
            transition={220}
          />
        ) : null}

        <Text
          style={{
            fontSize: 30,
            lineHeight: 37,
            fontWeight: "700",
            color: ROOM.textPrimary,
            letterSpacing: -0.6,
          }}
        >
          {entry.title}
        </Text>

        <Text style={{ fontSize: 12, color: ROOM.textMuted, marginTop: 8 }}>
          {entryDate(entry)}
          {entry.readingMinutes ? ` · ${entry.readingMinutes} min read` : ""}
          {entry.wordCount ? ` · ${entry.wordCount.toLocaleString()} words` : ""}
        </Text>

        {entry.description ? (
          <Text
            style={{
              fontSize: 16,
              lineHeight: 26,
              fontStyle: "italic",
              color: ROOM.textSecondary,
              marginTop: 16,
              paddingLeft: 14,
              borderLeftWidth: 2,
              borderLeftColor: ROOM.borderStrong,
            }}
          >
            {entry.description}
          </Text>
        ) : null}

        <View style={{ height: 1, backgroundColor: ROOM.border, marginVertical: 22 }} />

        {chaptered ? (
          <View style={{ gap: 12 }}>
            {chaptersLoading ? (
              <ActivityIndicator color={ROOM.accent} />
            ) : entry.chapters.length > 0 ? (
              <>
                <Link href={readHref(entry) as never} asChild>
                  <Pressable
                    accessibilityRole="link"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      paddingVertical: 14,
                      borderRadius: 12,
                      backgroundColor: ROOM.accent,
                    }}
                  >
                    <BookOpen size={17} color={ROOM.accentContrast} />
                    <Text style={{ fontSize: 15, fontWeight: "700", color: ROOM.accentContrast }}>
                      Start reading
                    </Text>
                  </Pressable>
                </Link>

                <Text
                  style={{
                    fontSize: 10,
                    letterSpacing: 1.4,
                    textTransform: "uppercase",
                    color: ROOM.textMuted,
                    marginTop: 8,
                  }}
                >
                  {entry.chapters.length} chapters
                </Text>

                {entry.chapters.map((chapter, i) => (
                  <View
                    key={chapter.slug}
                    style={{
                      flexDirection: "row",
                      gap: 12,
                      paddingVertical: 10,
                      borderBottomWidth: 1,
                      borderBottomColor: ROOM.border,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: ROOM.accent, width: 24 }}>
                      {String(i + 1).padStart(2, "0")}
                    </Text>
                    <Text style={{ flex: 1, fontSize: 14, color: ROOM.textSecondary }}>
                      {chapter.title}
                    </Text>
                  </View>
                ))}
              </>
            ) : (
              <Text style={{ fontSize: 14, fontStyle: "italic", color: ROOM.textMuted }}>
                No chapters have been written yet.
              </Text>
            )}
          </View>
        ) : (
          <Prose source={entry.content} />
        )}

        {related.length > 0 ? (
          <View style={{ marginTop: 36, gap: 10 }}>
            <Text
              style={{
                fontSize: 10,
                letterSpacing: 1.6,
                textTransform: "uppercase",
                color: ROOM.accent,
              }}
            >
              Read next
            </Text>
            {related.map((other) => (
              <Link key={other.id} href={entryHref(other) as never} asChild>
                <Pressable
                  accessibilityRole="link"
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: ROOM.border,
                    backgroundColor: ROOM.surface,
                    gap: 4,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: "700", color: ROOM.textPrimary }}>
                    {other.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: ROOM.textMuted }}>
                    {entryDate(other)} · {other.readingMinutes} min
                  </Text>
                </Pressable>
              </Link>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </RoomChrome>
  );
}
