import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { CONTEXTS } from "@/core/theme/contexts";
import { P } from "@/core/theme/runtime";
import { useThemeStore } from "@/core/theme/store";
import type {
  AmbientEffects,
  BackgroundIntensity,
  ContextMode,
  MotionPreference,
} from "@/core/theme/store";
import { Segmented } from "@/core/ui/Segmented";

import { SettingsCard, SettingsRow } from "./SettingsCard";

/**
 * Settings → Cinematic Experience.
 *
 * Four controls and a list. The controls run from the broadest decision to the
 * narrowest — whether contexts apply at all, how present they are, whether
 * anything drifts, and whether anything moves — so the first one a reader meets
 * is the one that matters most.
 *
 * The list is there because "every area has its own atmosphere" is a claim, and
 * a claim you cannot check is marketing. Folded away by default so the settings
 * screen does not grow by thirty rows.
 */

const MODES: { value: ContextMode; label: string; note: string }[] = [
  {
    value: "full",
    label: "Full",
    note: "Every feature becomes its own room — its own ground, surfaces, ink and light, with a band naming it. Tasks is a mission dossier, Journal is a gothic night, Finance is a trading floor.",
  },
  {
    value: "tint",
    label: "Tint",
    note: "One application, coloured per area. Your movie theme keeps the palette; each feature contributes only its accent and a faint texture.",
  },
  {
    value: "off",
    label: "Off",
    note: "No contextual colour and no background scenes anywhere.",
  },
];

export function CinematicSection() {
  const mode = useThemeStore((s) => s.contextMode);
  const intensity = useThemeStore((s) => s.intensity);
  const ambient = useThemeStore((s) => s.ambient);
  const motion = useThemeStore((s) => s.motion);
  const setMode = useThemeStore((s) => s.setContextMode);
  const setIntensity = useThemeStore((s) => s.setIntensity);
  const setAmbient = useThemeStore((s) => s.setAmbient);
  const setMotion = useThemeStore((s) => s.setMotion);

  const [listOpen, setListOpen] = useState(false);

  const active = MODES.find((entry) => entry.value === mode) ?? MODES[0];
  const off = mode === "off";

  return (
    <SettingsCard
      title="Cinematic Experience"
      blurb="Every area of Life OS can become its own cinematic environment, the way the Library is a wizarding reading room. The layout, the spacing and the typography never change — what changes is the ground you are standing on."
    >
      <SettingsRow
        first
        label="Contextual themes"
        note={active.note}
        control={
          <Segmented<ContextMode>
            label="Contextual themes"
            value={mode}
            onChange={setMode}
            options={MODES.map(({ value, label }) => ({ value, label }))}
          />
        }
      />

      <SettingsRow
        label="Background intensity"
        note={
          off
            ? "Turn contextual environments on to use background scenes."
            : "Scenes are drawn entirely in vectors — no images, nothing to download — and sit behind the interface. Small screens step down automatically."
        }
        control={
          <Segmented<BackgroundIntensity>
            label="Background intensity"
            value={intensity}
            onChange={setIntensity}
            disabled={off}
            options={[
              { value: "minimal", label: "Minimal" },
              { value: "balanced", label: "Balanced" },
              { value: "cinematic", label: "Cinematic" },
            ]}
          />
        }
      />

      <SettingsRow
        label="Ambient effects"
        note="The drifting dust in the air of a scene. Everything else in an environment is still."
        control={
          <Segmented<AmbientEffects>
            label="Ambient effects"
            value={ambient}
            onChange={setAmbient}
            disabled={off}
            options={[
              { value: "subtle", label: "Subtle" },
              { value: "off", label: "Off" },
            ]}
          />
        }
      />

      <SettingsRow
        label="Motion"
        note={
          motion === "system"
            ? "Following your device's reduce-motion setting."
            : motion === "reduced"
              ? "Ambient motion is stopped here regardless of your device setting."
              : "Ambient motion plays here even if your device asks to reduce motion."
        }
        control={
          <Segmented<MotionPreference>
            label="Motion"
            value={motion}
            onChange={setMotion}
            options={[
              { value: "system", label: "System" },
              { value: "full", label: "Full" },
              { value: "reduced", label: "Reduced" },
            ]}
          />
        }
      />

      {/* ── The inventory ─────────────────────────────────────────────── */}
      <View style={{ marginTop: 4, paddingTop: 14, borderTopWidth: 1, borderTopColor: P.border }}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: listOpen }}
          onPress={() => setListOpen((open) => !open)}
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          {listOpen ? (
            <ChevronDown size={14} color={P.accent} />
          ) : (
            <ChevronRight size={14} color={P.accent} />
          )}
          <Text style={{ fontSize: 13, fontWeight: "600", color: P.accent }}>
            {listOpen ? "Hide" : "Show"} the {CONTEXTS.length} environments
          </Text>
        </Pressable>

        {listOpen && (
          <View style={{ marginTop: 12, gap: 8 }}>
            {CONTEXTS.map((context) => (
              <View
                key={context.id}
                style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
              >
                {/* The accent, as the smallest possible sample. */}
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: context.palette.accent,
                  }}
                />
                <View style={{ flex: 1, flexDirection: "row", alignItems: "baseline", gap: 6 }}>
                  <Text numberOfLines={1} style={{ fontSize: 13, color: P.textPrimary }}>
                    {context.title}
                  </Text>
                  <Text numberOfLines={1} style={{ fontSize: 11, color: P.textMuted, flexShrink: 1 }}>
                    {context.inspiration}
                  </Text>
                </View>
                <Text style={{ fontSize: 11, color: P.textMuted }}>{context.match[0]}</Text>
              </View>
            ))}

            <Text style={{ fontSize: 12, lineHeight: 17, color: P.textMuted, marginTop: 4 }}>
              The Library and the Adventure Archive are absent on purpose — both are already
              complete environments, and they are the benchmark these were built to match.
            </Text>
          </View>
        )}
      </View>
    </SettingsCard>
  );
}
