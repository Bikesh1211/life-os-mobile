import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARCHIVE } from "@/modules/travel/explore/archive-room";
import { ArchiveChrome } from "@/modules/travel/explore/components/ArchiveChrome";
import { Eyebrow, Rule } from "@/modules/travel/explore/components/pieces";
import { useStory } from "@/modules/travel/explore/queries";

/**
 * One written account.
 *
 * The same travel journal the Library shows on its Travel Tales shelf — one
 * piece of writing, two doors. This door leads back to the expedition it
 * belongs to; that one leads to the rest of the writing. Neither holds a copy.
 *
 * Set in plain paragraphs rather than run through the markdown renderer: a
 * travel journal is written in a text box, and a parser that turned an
 * enthusiastic run of asterisks into emphasis would be reading punctuation as
 * markup.
 */
export default function StoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const { story, isLoading } = useStory(slug);

  if (isLoading) {
    return (
      <ArchiveChrome>
        <View style={{ paddingVertical: 64, alignItems: "center" }}>
          <ActivityIndicator color={ARCHIVE.accent} />
        </View>
      </ArchiveChrome>
    );
  }

  if (!story) {
    return (
      <ArchiveChrome>
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: ARCHIVE.textSecondary }}>
            No story in the archive goes by that name.
          </Text>
        </View>
      </ArchiveChrome>
    );
  }

  const body = [story.content, story.story]
    .filter((part): part is string => Boolean(part?.trim()))
    .join("\n\n");

  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const date = story.date
    ? new Date(story.date).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : undefined;

  return (
    <ArchiveChrome eyebrow="The story">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 96,
        }}
        showsVerticalScrollIndicator={false}
      >
        {story.coverImage ? (
          <Image
            source={{ uri: story.coverImage }}
            style={{ width: "100%", aspectRatio: 3 / 2, borderRadius: 14, marginBottom: 18 }}
            contentFit="cover"
            transition={220}
          />
        ) : null}

        <Text
          style={{
            fontSize: 29,
            lineHeight: 36,
            fontWeight: "700",
            color: ARCHIVE.textPrimary,
            letterSpacing: -0.6,
          }}
        >
          {story.title}
        </Text>

        <Text style={{ fontSize: 12, color: ARCHIVE.textMuted, marginTop: 8 }}>
          {[story.location, date, story.mood].filter(Boolean).join(" · ")}
        </Text>

        <View style={{ height: 1, backgroundColor: ARCHIVE.border, marginVertical: 22 }} />

        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, i) => (
            <Text
              key={i}
              style={{
                fontSize: 16,
                lineHeight: 28,
                color: ARCHIVE.textSecondary,
                marginBottom: 16,
              }}
            >
              {paragraph}
            </Text>
          ))
        ) : (
          <Text style={{ fontSize: 14, fontStyle: "italic", color: ARCHIVE.textMuted }}>
            This journey has not been written up yet.
          </Text>
        )}

        {story.tripSlug ? (
          <View style={{ gap: 10, marginTop: 20 }}>
            <Rule />
            <Eyebrow>The expedition</Eyebrow>
            <Link href={`/travel/explore/expeditions/${story.tripSlug}` as never} asChild>
              <Pressable
                accessibilityRole="link"
                style={{
                  padding: 14,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: ARCHIVE.border,
                  backgroundColor: ARCHIVE.surface,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: "700", color: ARCHIVE.textPrimary }}>
                  {story.tripTitle}
                </Text>
              </Pressable>
            </Link>
          </View>
        ) : null}
      </ScrollView>
    </ArchiveChrome>
  );
}
