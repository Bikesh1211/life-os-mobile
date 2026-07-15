import dayjs from "dayjs";
import { ArrowLeft, Calendar, Pin } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, Text, useColorScheme, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { useChromeInsets } from "@/constants/chrome";
import { CATEGORY_COLORS, CATEGORY_NAMES, NOTE_COLOR_VALUES, NOTE_COLOR_BORDERS } from "@/modules/notes/constants";
import { useNote } from "@/modules/notes/queries";
export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();

  const { data: note, isLoading, isError } = useNote(id);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: bg, paddingTop: contentTop, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="small" color="#3b82f6" />
      </View>
    );
  }

  if (isError || !note) {
    return (
      <View style={{ flex: 1, backgroundColor: bg, paddingTop: contentTop, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: fg }}>Note not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: "600", color: "#3b82f6" }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const colorKey = note.color && NOTE_COLOR_VALUES[note.color] ? note.color : null;
  const noteCardBg = colorKey && !isDark ? NOTE_COLOR_VALUES[colorKey] : cardBg;
  const noteBorderColor = colorKey && !isDark ? NOTE_COLOR_BORDERS[colorKey] : "transparent";

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: contentTop + 8,
          paddingBottom: 12,
          gap: 8,
          backgroundColor: bg,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: pressed ? (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)") : "transparent",
          })}
        >
          <ArrowLeft size={20} color={fg} />
        </Pressable>
        <Text style={{ fontSize: 17, fontWeight: "700", color: fg, flex: 1 }} numberOfLines={1}>
          {note.title}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: contentBottom + 32,
          gap: 16,
        }}
      >
        <View
          style={{
            backgroundColor: noteCardBg,
            borderRadius: 16,
            borderWidth: colorKey && !isDark ? 1 : 0,
            borderColor: noteBorderColor,
            padding: 20,
            gap: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 6,
                backgroundColor: `${CATEGORY_COLORS[note.category]}22`,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "700", color: CATEGORY_COLORS[note.category], textTransform: "uppercase" }}>
                {CATEGORY_NAMES[note.category]}
              </Text>
            </View>
            {note.isPinned && (
              <Pin size={12} color={muted} fill={muted} />
            )}
            <View style={{ flex: 1 }} />
            <Text style={{ fontSize: 11, color: muted }}>
              {dayjs(note.updatedAt).format("MMM D, YYYY · h:mm A")}
            </Text>
          </View>

          <Text style={{ fontSize: 22, fontWeight: "800", color: fg, lineHeight: 28 }}>
            {note.title}
          </Text>

          {note.tags && note.tags.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {note.tags.map((tag) => (
                <View
                  key={tag}
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 6,
                    backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: "600", color: muted }}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {note.content ? (
            <Text
              style={{
                fontSize: 15,
                color: fg,
                lineHeight: 24,
              }}
              selectable
            >
              {note.content}
            </Text>
          ) : (
            <Text style={{ fontSize: 14, color: muted, fontStyle: "italic" }}>
              No content
            </Text>
          )}

          {note.reminderDate && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Calendar size={14} color={muted} />
              <Text style={{ fontSize: 12, color: muted }}>
                Reminder: {dayjs(note.reminderDate).format("MMM D, YYYY")}
              </Text>
            </View>
          )}

          <Text style={{ fontSize: 11, color: muted }}>
            Created {dayjs(note.createdAt).format("MMM D, YYYY · h:mm A")}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
