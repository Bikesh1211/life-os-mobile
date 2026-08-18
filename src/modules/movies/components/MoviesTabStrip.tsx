import { usePathname, useRouter } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";

import { SECTION_TABS } from "../constants";
import { P, useColorScheme } from "@/core/theme/runtime";

type MoviesTabStripProps = {
  activeId?: string;
};

function getActiveId(pathname: string | null): string {
  if (!pathname) return "index";
  if (pathname === "/movies") return "index";
  const match = SECTION_TABS.find(
    (t) => t.id !== "index" && pathname.startsWith(t.route),
  );
  return match?.id ?? "index";
}

export function MoviesTabStrip(_props: MoviesTabStripProps) {
  const pathname = usePathname();
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const activeId = getActiveId(pathname);
  const accent = P.accent;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        gap: 6,
        paddingVertical: 4,
      }}
    >
      {SECTION_TABS.map((t) => {
        const active = t.id === activeId;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={t.label}
            onPress={() => router.navigate(t.route as never)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: active
                ? isDark
                  ? "rgba(96,165,250,0.18)"
                  : "rgba(37,99,235,0.12)"
                : P.surfaceElevated,
              borderWidth: 1,
              borderColor: active ? accent : "transparent",
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: "600",
                color: active ? accent : P.textMuted,
                includeFontPadding: false,
              }}
            >
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
