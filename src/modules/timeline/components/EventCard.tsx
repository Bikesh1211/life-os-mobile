import dayjs from "dayjs";
import {
  ChevronDown,
  Pencil,
  Pin,
  Trash2,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, useColorScheme, View } from "react-native";

import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  IMPORTANCE_COLORS,
} from "../constants";
import type { TimelineEventWithDuration } from "../types";
import {
  computeDuration,
  computeNextOccurrence,
  getPrimaryUnit,
} from "../utils";

type EventCardProps = {
  event: TimelineEventWithDuration;
  onEdit: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
};

function useLiveDuration(
  eventDate: string,
  recurrence: string,
  initial: TimelineEventWithDuration["duration"],
) {
  const [duration, setDuration] = useState(initial);

  useEffect(() => {
    const tick = () => {
      const effectiveDate =
        recurrence !== "none"
          ? computeNextOccurrence(eventDate, recurrence) ?? new Date(eventDate)
          : new Date(eventDate);
      setDuration(computeDuration(effectiveDate));
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [eventDate, recurrence]);

  return duration;
}

function askDelete(onConfirm: () => void) {
  Alert.alert("Delete this event?", "This cannot be undone.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: onConfirm },
  ]);
}

export function EventCard({
  event,
  onEdit,
  onDeleted,
  deleting,
  onDeleteStart,
}: EventCardProps) {
  const [detailed, setDetailed] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const borderColor = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const effectiveDate = event.nextOccurrence ?? event.eventDate;
  const duration = useLiveDuration(
    effectiveDate,
    event.recurrence,
    event.duration,
  );
  const primary = getPrimaryUnit(duration);
  const CategoryIcon = CATEGORY_ICONS[event.category];
  const accentColor = event.color ?? CATEGORY_COLORS[event.category];
  const importanceColor = IMPORTANCE_COLORS[event.importance];

  const handleDelete = () => {
    onDeleteStart?.(event.id);
    askDelete(() => onDeleted(event.id));
  };

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor,
        borderLeftWidth: 3,
        borderLeftColor: accentColor,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isDark
              ? `${accentColor}26`
              : `${accentColor}1f`,
          }}
        >
          <CategoryIcon size={20} color={accentColor} />
        </View>

        <View style={{ flex: 1, minWidth: 0 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 2,
              flexWrap: "wrap",
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: titleColor,
                flexShrink: 1,
              }}
            >
              {event.title}
            </Text>
            {event.isPinned ? (
              <Pin size={12} color="#3b82f6" fill="#3b82f6" />
            ) : null}
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: isDark
                  ? `${importanceColor}33`
                  : `${importanceColor}22`,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  letterSpacing: 0.5,
                  color: importanceColor,
                  textTransform: "uppercase",
                }}
              >
                {event.importance}
              </Text>
            </View>
            {event.recurrence !== "none" ? (
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                  borderWidth: 1,
                  borderColor: isDark
                    ? "rgba(255,255,255,0.12)"
                    : "#e5e7eb",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontWeight: "600",
                    color: mutedColor,
                    includeFontPadding: false,
                  }}
                >
                  {event.recurrence}
                </Text>
              </View>
            ) : null}
          </View>

          {event.description ? (
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                color: mutedColor,
                marginBottom: 8,
              }}
            >
              {event.description}
            </Text>
          ) : null}

          {detailed ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                marginTop: 4,
                alignItems: "flex-end",
              }}
            >
              {[
                { value: duration.years, label: "Years" },
                { value: duration.months, label: "Months" },
                { value: duration.weeks, label: "Weeks" },
                { value: duration.days, label: "Days" },
                { value: duration.hours, label: "Hours" },
                { value: duration.minutes, label: "Min" },
              ]
                .filter((i) => i.value > 0)
                .map((i) => (
                  <View key={i.label} style={{ alignItems: "center" }}>
                    <Text
                      style={{
                        fontSize: 22,
                        fontWeight: "700",
                        color: titleColor,
                        lineHeight: 24,
                      }}
                    >
                      {i.value}
                    </Text>
                    <Text style={{ fontSize: 10, color: mutedColor }}>
                      {i.label}
                    </Text>
                  </View>
                ))}
              <Text
                style={{
                  marginLeft: "auto",
                  fontSize: 13,
                  color: mutedColor,
                }}
              >
                {duration.isPast ? "Since" : "Remaining"}
              </Text>
            </View>
          ) : (
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 28,
                  fontWeight: "700",
                  color: accentColor,
                  lineHeight: 30,
                }}
              >
                {primary.value}
              </Text>
              <Text style={{ fontSize: 14, color: mutedColor, fontWeight: "500" }}>
                {primary.unit}
              </Text>
              <Text style={{ fontSize: 12, color: mutedColor }}>
                {primary.label}
              </Text>
            </View>
          )}
        </View>

        <View style={{ alignItems: "center", gap: 4 }}>
          <Pressable
            accessibilityLabel={detailed ? "Show compact" : "Show details"}
            onPress={() => setDetailed((d) => !d)}
            hitSlop={6}
            style={{ padding: 4 }}
          >
            <ChevronDown
              size={16}
              color={subtleIcon}
              style={{ transform: [{ rotate: detailed ? "180deg" : "0deg" }] }}
            />
          </Pressable>
          <Pressable
            accessibilityLabel="Edit"
            onPress={onEdit}
            hitSlop={6}
            style={{ padding: 4 }}
          >
            <Pencil size={16} color={subtleIcon} />
          </Pressable>
          <Pressable
            accessibilityLabel="Delete"
            onPress={handleDelete}
            disabled={deleting}
            hitSlop={6}
            style={{ padding: 4 }}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#ef4444" />
            ) : (
              <Trash2 size={16} color="#ef4444" />
            )}
          </Pressable>
        </View>
      </View>

      {event.recurrence !== "none" && event.nextOccurrence ? (
        <Text style={{ fontSize: 11, color: mutedColor, marginTop: 6 }}>
          Next occurrence: {dayjs(event.nextOccurrence).format("MMM D, YYYY")}
        </Text>
      ) : null}
    </View>
  );
}

export function _PinIcon() {
  return <Pin size={12} color="#3b82f6" />;
}
