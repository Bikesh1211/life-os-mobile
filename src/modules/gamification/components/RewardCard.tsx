import { Text, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import { FALLBACK_ICON, REWARD_ICONS, XP_COLOR } from "../constants";

type Props = {
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  unlocked: boolean;
  /** Badges tint by category; achievements always use the XP gold. */
  tint?: string;
  unlockedAt?: string | null;
};

/** Shared row for achievements and badges — they differ only in tint. */
export function RewardCard({
  name,
  description,
  icon,
  xpReward,
  unlocked,
  tint = XP_COLOR,
  unlockedAt,
}: Props) {
  const t = useTheme();
  const Icon = REWARD_ICONS[icon] ?? FALLBACK_ICON;
  const color = unlocked ? tint : t.muted;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: t.cardBg,
        borderWidth: 1,
        borderColor: t.border,
        borderRadius: 12,
        padding: 12,
        // Locked rewards stay visible but recede, as they do on the web.
        opacity: unlocked ? 1 : 0.45,
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: unlocked ? color : t.fieldBg,
        }}
      >
        <Icon size={18} color={unlocked ? "#ffffff" : t.muted} />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          numberOfLines={1}
          style={{ fontSize: 14, fontWeight: "700", color: t.fg }}
        >
          {name}
        </Text>
        <Text numberOfLines={2} style={{ fontSize: 12, color: t.muted }}>
          {description}
        </Text>
        {unlocked && unlockedAt ? (
          <Text style={{ fontSize: 10, color: t.muted, marginTop: 2 }}>
            Unlocked {new Date(unlockedAt).toLocaleDateString()}
          </Text>
        ) : null}
      </View>

      <View
        style={{
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 999,
          borderWidth: unlocked ? 0 : 1,
          borderColor: XP_COLOR,
          backgroundColor: unlocked ? XP_COLOR : "transparent",
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            color: unlocked ? "#1f2937" : XP_COLOR,
          }}
        >
          +{xpReward} XP
        </Text>
      </View>
    </View>
  );
}
