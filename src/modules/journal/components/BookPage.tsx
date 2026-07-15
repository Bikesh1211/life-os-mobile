import { ScrollView, Text, useColorScheme, View } from "react-native";

export type ReaderTheme = "light" | "sepia" | "dark" | "oled" | "paper" | "cream";

export const READER_THEMES: Record<ReaderTheme, { bg: string; text: string; muted: string; border: string }> = {
  light: { bg: "#ffffff", text: "#1a1a1a", muted: "#6b7280", border: "#e5e7eb" },
  sepia: { bg: "#f5e6c8", text: "#5b4636", muted: "#8b7355", border: "#d4c5a9" },
  dark: { bg: "#1a1a2e", text: "#e0e0e0", muted: "#9ca3af", border: "#2d2d44" },
  oled: { bg: "#000000", text: "#e0e0e0", muted: "#6b7280", border: "#1f1f1f" },
  paper: { bg: "#f0ece4", text: "#3d3229", muted: "#8b7d6b", border: "#ddd6c8" },
  cream: { bg: "#faf3e0", text: "#4a3b32", muted: "#8b7d6b", border: "#e8dcc8" },
};

type BookPageEntry = {
  id: string;
  title: string;
  content: string | null;
};

type BookPageData =
  | { type: "entry"; date: string; dateLabel: string; entries: BookPageEntry[] }
  | { type: "empty" };

type Props = {
  page: BookPageData;
  theme: ReaderTheme;
  fontSize: number;
  lineHeight: number;
  fontFamily?: string;
};

export function BookPage({ page, theme, fontSize, lineHeight }: Props) {
  const colors = READER_THEMES[theme];

  if (page.type === "empty") {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 48 }}>
        <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
          No journal entries yet. Start writing to fill these pages.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 48,
        }}
      >
        <Text style={{ fontSize: fontSize - 4, color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
          {page.dateLabel}
        </Text>
        <View style={{
          height: 1, marginBottom: 24,
          backgroundColor: colors.border,
        }} />
        <View style={{ gap: 20 }}>
          {page.entries.map((entry) => (
            <View key={entry.id}>
              <Text style={{
                fontFamily: "Georgia, serif",
                fontSize: fontSize + 6,
                lineHeight: (fontSize + 6) * 1.4,
                fontWeight: "700",
                color: colors.text,
              }}>
                {entry.title}
              </Text>
              {entry.content && (
                <Text style={{
                  fontFamily: "Georgia, serif",
                  fontSize,
                  lineHeight: fontSize * lineHeight,
                  color: colors.text,
                  marginTop: 8,
                }}>
                  {entry.content}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}