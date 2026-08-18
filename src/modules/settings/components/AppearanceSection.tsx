import { Check } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { MOVIE_THEMES } from "@/core/theme/movie-themes";
import { P } from "@/core/theme/runtime";
import { useThemeStore } from "@/core/theme/store";
import type { ThemeDepth, ThemeId } from "@/core/theme/types";
import { Segmented } from "@/core/ui/Segmented";

import { SettingsCard } from "./SettingsCard";
import { ThemeSample } from "./ThemeSample";

/**
 * Settings → Movie Themes.
 *
 * A list, not a gallery. Eleven cards each carrying a mock interface and a
 * sentence of description would turn one settings section into the whole
 * screen — so this is a row per theme: the sample, the name, a tick. Everything
 * a reader needs in order to choose, and nothing they have to read past.
 *
 * A radio group rather than a row of buttons, because that is what this is: one
 * choice among eleven, exactly one active.
 */

interface Choice {
  id: ThemeId;
  name: string;
  subtitle: string;
  mood: string;
}

/* "No theme" leads, because a reader looking at this list for the first time is
   currently on it — and because a preference you cannot leave is a trap. */
const CHOICES: Choice[] = [
  { id: "default", name: "Life OS", subtitle: "Default", mood: "The application's own colours" },
  ...MOVIE_THEMES.map((theme) => ({
    id: theme.id,
    name: theme.name,
    subtitle: theme.subtitle,
    mood: theme.mood,
  })),
];

export function AppearanceSection() {
  const themeId = useThemeStore((s) => s.themeId);
  const depth = useThemeStore((s) => s.depth);
  const setTheme = useThemeStore((s) => s.setTheme);
  const setDepth = useThemeStore((s) => s.setDepth);
  const themed = themeId !== "default";

  return (
    <SettingsCard
      title="Movie Themes"
      blurb="Give your workspace a cinematic atmosphere without distracting from your work. Layout, spacing and typography never change — only the palette, the surfaces and the light."
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="Movie theme" style={{ gap: 2 }}>
        {CHOICES.map((choice) => {
          const selected = themeId === choice.id;

          return (
            <Pressable
              key={choice.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${choice.name}, ${choice.subtitle}. ${choice.mood}.`}
              onPress={() => setTheme(choice.id)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                borderRadius: 10,
                paddingHorizontal: 8,
                paddingVertical: 8,
                backgroundColor: selected ? P.accentSubtle : "transparent",
              }}
            >
              <ThemeSample themeId={choice.id} />

              <View style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "baseline", gap: 6 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 14,
                    fontWeight: selected ? "700" : "500",
                    color: P.textPrimary,
                  }}
                >
                  {choice.name}
                </Text>
                <Text numberOfLines={1} style={{ fontSize: 12, color: P.textMuted, flexShrink: 1 }}>
                  {choice.subtitle}
                </Text>
              </View>

              {/* The selected state is a tick, not a colour — so it survives
                  being looked at by someone who cannot tell this row's tint
                  from its neighbour's. */}
              {selected ? <Check size={16} color={P.accent} strokeWidth={2.5} /> : null}
            </Pressable>
          );
        })}
      </View>

      {/*
        The second control, and it only appears once there is a theme for it to
        act on. Offering "Full atmosphere" while Life OS's own palette is
        selected would be a switch with nothing on the other side of it.
      */}
      {themed && (
        <View
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: P.border,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: P.textPrimary }}>Atmosphere</Text>
            <Segmented<ThemeDepth>
              label="Theme atmosphere"
              value={depth}
              onChange={setDepth}
              options={[
                { value: "palette", label: "Colour only" },
                { value: "full", label: "Full" },
              ]}
            />
          </View>
          <Text style={{ fontSize: 12, lineHeight: 17, color: P.textMuted }}>
            {depth === "full"
              ? "Paper grain, a light source, and a warmed edge on the scene behind the interface — the reading room's own treatment, across the application."
              : "Colour only. No texture, no washes, no scene treatment."}
          </Text>
        </View>
      )}
    </SettingsCard>
  );
}
