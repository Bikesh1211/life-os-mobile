import { ScrollView, Text, View } from "react-native";

import { READER_THEMES, resolveFont, type ReaderTheme } from "../reader";
import type { BookPageData } from "../hooks/useBookData";

type Props = {
  page: BookPageData;
  theme: ReaderTheme;
  fontSize: number;
  lineHeight: number;
  fontId: string;
  pageWidth: number;
};

export function BookPage({
  page,
  theme,
  fontSize,
  lineHeight,
  fontId,
  pageWidth,
}: Props) {
  const colors = READER_THEMES[theme];
  const fontFamily = resolveFont(fontId);

  if (page.type === "empty") {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 48,
          backgroundColor: colors.bg,
        }}
      >
        <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
          No journal entries yet. Start writing to fill these pages.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 40,
        // Only bites on tablets and web; a phone is always narrower.
        maxWidth: pageWidth,
        width: "100%",
        alignSelf: "center",
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={{
          fontSize: Math.max(11, fontSize - 4),
          color: colors.muted,
          letterSpacing: 0.5,
          marginBottom: 10,
          fontFamily,
        }}
      >
        {page.dateLabel}
      </Text>
      <View
        style={{ height: 1, backgroundColor: colors.border, marginBottom: 24 }}
      />

      <View style={{ gap: 26 }}>
        {page.entries.map((entry) => (
          <View key={entry.id}>
            <Text
              style={{
                fontFamily,
                fontSize: fontSize + 6,
                lineHeight: (fontSize + 6) * Math.min(lineHeight, 1.5),
                fontWeight: "600",
                color: colors.text,
              }}
            >
              {entry.title}
            </Text>
            {entry.content ? (
              <Text
                style={{
                  fontFamily,
                  fontSize,
                  lineHeight: fontSize * lineHeight,
                  color: colors.text,
                  marginTop: 10,
                }}
              >
                {entry.content}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
