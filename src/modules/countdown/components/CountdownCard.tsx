import dayjs from "dayjs";
import { Clock, Heart, MapPin, MoreVertical, Repeat } from "lucide-react-native";
import { Pressable, Text, useColorScheme, View } from "react-native";

import { categoryConfig } from "../constants";
import type { CountdownEvent } from "../types";
import { elapsedPercent, pad, remainingUntil } from "../utils";
import { CategoryChip } from "./CategoryChip";

type CountdownCardProps = {
  event: CountdownEvent;
  /** Shared clock from `useCountdownTick` so every card ticks together. */
  now: number;
  onPress: () => void;
  onToggleFavorite: () => void;
  onOpenMenu: () => void;
  busy?: boolean;
};

export function CountdownCard({
  event,
  now,
  onPress,
  onToggleFavorite,
  onOpenMenu,
  busy,
}: CountdownCardProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";
  const trackBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";

  const accent = event.color || categoryConfig(event.category).color;
  const remaining = remainingUntil(event.targetDate, now);
  const percent = elapsedPercent(event, now);

  const units: { value: number; label: string }[] = [
    { value: remaining.days, label: "days" },
    { value: remaining.hours, label: "hrs" },
    { value: remaining.minutes, label: "min" },
    { value: remaining.seconds, label: "sec" },
  ];

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border,
        borderLeftWidth: 3,
        borderLeftColor: accent,
        padding: 14,
        gap: 8,
        opacity: busy ? 0.5 : 1,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open countdown ${event.title}`}
        onPress={onPress}
        style={({ pressed }) => ({ gap: 8, opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <CategoryChip category={event.category} color={event.color} />
          {event.recurrence === "yearly" ? (
            <Repeat size={12} color={subtleIcon} strokeWidth={2.25} />
          ) : null}
          <View style={{ flex: 1 }} />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: event.isFavorited }}
            accessibilityLabel={
              event.isFavorited
                ? `Unfavorite ${event.title}`
                : `Favorite ${event.title}`
            }
            onPress={onToggleFavorite}
            hitSlop={8}
            style={{ padding: 4 }}
          >
            <Heart
              size={16}
              color={event.isFavorited ? "#f43f5e" : subtleIcon}
              fill={event.isFavorited ? "#f43f5e" : "transparent"}
              strokeWidth={2.25}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`More actions for ${event.title}`}
            onPress={onOpenMenu}
            hitSlop={8}
            style={{ padding: 4 }}
          >
            <MoreVertical size={16} color={subtleIcon} />
          </Pressable>
        </View>

        <Text
          numberOfLines={2}
          style={{ fontSize: 16, fontWeight: "700", color: fg }}
        >
          {event.title}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Clock size={12} color={muted} strokeWidth={2.25} />
            <Text style={{ fontSize: 11, color: muted }}>
              {dayjs(event.targetDate).format("MMM D, YYYY")}
              {event.eventTime ? ` · ${event.eventTime}` : ""}
            </Text>
          </View>
          {event.location ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <MapPin size={12} color={muted} strokeWidth={2.25} />
              <Text numberOfLines={1} style={{ fontSize: 11, color: muted }}>
                {event.location}
              </Text>
            </View>
          ) : null}
        </View>

        {remaining.isPast ? (
          <Text style={{ fontSize: 13, fontWeight: "700", color: muted }}>
            {event.status === "completed" ? "Completed" : "Happened"}
          </Text>
        ) : (
          <View style={{ flexDirection: "row", gap: 8 }}>
            {units.map((unit) => (
              <View
                key={unit.label}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: isDark ? `${accent}1f` : `${accent}14`,
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    lineHeight: 22,
                    fontWeight: "800",
                    color: accent,
                    fontVariant: ["tabular-nums"],
                    includeFontPadding: false,
                  }}
                >
                  {unit.label === "days" ? unit.value : pad(unit.value)}
                </Text>
                <Text
                  style={{
                    fontSize: 9,
                    lineHeight: 12,
                    fontWeight: "600",
                    color: muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.4,
                    includeFontPadding: false,
                  }}
                >
                  {unit.label}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View
          style={{
            height: 4,
            borderRadius: 999,
            backgroundColor: trackBg,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${percent}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: accent,
            }}
          />
        </View>
      </Pressable>
    </View>
  );
}
