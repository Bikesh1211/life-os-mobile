import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Prose } from "@/modules/library/components/Prose";
import { useEntry } from "@/modules/library/queries";
import { ROOM } from "@/modules/library/room";
import { shelfForSegment } from "@/modules/library/shelves";

/**
 * Reader mode.
 *
 * One chapter at a time, and almost nothing else on the screen: no rail, no
 * related reading, no shelf. The chrome is a thin bar with the way out, the
 * chapter number, and the two controls that matter while reading — text size,
 * and what comes next.
 *
 * The distinction between this and the entry page is the whole reason a
 * chaptered shelf exists. A journal entry is read in the room; a book is read
 * with the room turned down.
 */

const SIZES = [15, 16, 17, 18, 20, 22];

export default function ReaderScreen() {
  const { shelf: segment, slug } = useLocalSearchParams<{ shelf: string; slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const shelf = shelfForSegment(segment ?? "");
  const { entry, isLoading, chaptersLoading } = useEntry(shelf?.kind, slug);

  const [index, setIndex] = useState(0);
  const [sizeStep, setSizeStep] = useState(2);
  const size = SIZES[sizeStep];

  const chapter = useMemo(() => entry?.chapters[index], [entry, index]);
  const total = entry?.chapters.length ?? 0;

  if (isLoading || chaptersLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: ROOM.background, justifyContent: "center" }}>
        <ActivityIndicator color={ROOM.accent} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: ROOM.background }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 14,
          paddingBottom: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          borderBottomWidth: 1,
          borderBottomColor: ROOM.border,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close reader"
          hitSlop={8}
          onPress={() => router.back()}
        >
          <X size={20} color={ROOM.textMuted} />
        </Pressable>

        <Text numberOfLines={1} style={{ flex: 1, fontSize: 12, color: ROOM.textMuted }}>
          {entry?.title}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Smaller text"
          hitSlop={8}
          disabled={sizeStep === 0}
          onPress={() => setSizeStep((step) => Math.max(0, step - 1))}
        >
          <Minus size={17} color={sizeStep === 0 ? ROOM.textMuted : ROOM.accent} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Larger text"
          hitSlop={8}
          disabled={sizeStep === SIZES.length - 1}
          onPress={() => setSizeStep((step) => Math.min(SIZES.length - 1, step + 1))}
        >
          <Plus size={17} color={sizeStep === SIZES.length - 1 ? ROOM.textMuted : ROOM.accent} />
        </Pressable>
      </View>

      {/* The progress through the book, as one hairline. A percentage would be
          a number to watch instead of a page to read. */}
      <View style={{ height: 2, backgroundColor: ROOM.surfaceElevated }}>
        <View
          style={{
            height: 2,
            width: `${total ? ((index + 1) / total) * 100 : 0}%`,
            backgroundColor: ROOM.accent,
          }}
        />
      </View>

      {chapter ? (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 22,
            paddingTop: 28,
            paddingBottom: insets.bottom + 40,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={{
              fontSize: 10,
              letterSpacing: 1.6,
              textTransform: "uppercase",
              color: ROOM.accent,
              marginBottom: 8,
            }}
          >
            Chapter {String(index + 1).padStart(2, "0")} of {String(total).padStart(2, "0")}
          </Text>

          <Text
            style={{
              fontSize: size + 10,
              lineHeight: (size + 10) * 1.25,
              fontWeight: "700",
              color: ROOM.textPrimary,
              marginBottom: 22,
              letterSpacing: -0.4,
            }}
          >
            {chapter.title}
          </Text>

          <Prose source={chapter.content} size={size} />

          <View
            style={{
              flexDirection: "row",
              gap: 10,
              marginTop: 36,
              paddingTop: 20,
              borderTopWidth: 1,
              borderTopColor: ROOM.border,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous chapter"
              disabled={index === 0}
              onPress={() => setIndex((i) => Math.max(0, i - 1))}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 12,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: ROOM.border,
                opacity: index === 0 ? 0.4 : 1,
              }}
            >
              <ChevronLeft size={16} color={ROOM.accent} />
              <Text style={{ fontSize: 13, fontWeight: "600", color: ROOM.accent }}>Previous</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next chapter"
              disabled={index >= total - 1}
              onPress={() => setIndex((i) => Math.min(total - 1, i + 1))}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 12,
                borderRadius: 10,
                backgroundColor: ROOM.accent,
                opacity: index >= total - 1 ? 0.4 : 1,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "700", color: ROOM.accentContrast }}>
                Next
              </Text>
              <ChevronRight size={16} color={ROOM.accentContrast} />
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 14, color: ROOM.textMuted }}>
            There is nothing to read here yet.
          </Text>
        </View>
      )}
    </View>
  );
}
