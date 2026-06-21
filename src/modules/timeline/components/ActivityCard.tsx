import dayjs from "dayjs";
import {
  ChevronDown,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  useColorScheme,
  View,
} from "react-native";

import {
  CATEGORY_COLORS,
  ENERGY_EMOJIS,
  MOOD_EMOJIS,
} from "../constants";
import type { TimelineEventWithDuration } from "../types";
import { formatDuration } from "../utils";

type ActivityCardProps = {
  event: TimelineEventWithDuration;
  onEdit: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
};

function askDelete(onConfirm: () => void) {
  Alert.alert("Delete this entry?", "This cannot be undone.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: onConfirm },
  ]);
}

export function ActivityCard({
  event,
  onEdit,
  onDeleted,
  deleting,
  onDeleteStart,
}: ActivityCardProps) {
  const [expanded, setExpanded] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const borderColor = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const accentColor = CATEGORY_COLORS[event.category];
  const time = event.startTime ?? dayjs(event.eventDate).format("HH:mm");
  const hasEnd = !!event.endTime;
  const durationText = event.durationMinutes
    ? formatDuration(event.durationMinutes)
    : null;

  const handleDelete = () => {
    onDeleteStart?.(event.id);
    askDelete(() => onDeleted(event.id));
  };

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 10,
        borderWidth: 1,
        borderColor,
        borderLeftWidth: 3,
        borderLeftColor: accentColor,
        padding: 10,
        marginBottom: 8,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <View style={{ minWidth: 42, alignItems: "center" }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: mutedColor }}>
            {time}
          </Text>
          {hasEnd ? (
            <Text style={{ fontSize: 11, color: subtleIcon }}>{event.endTime}</Text>
          ) : null}
        </View>

        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            numberOfLines={1}
            style={{ fontSize: 14, fontWeight: "600", color: titleColor }}
          >
            {event.title}
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 4,
              marginTop: 4,
            }}
          >
            <Badge label={event.category} color={accentColor} muted />
            {event.activityType ? (
              <Badge label={event.activityType} outline muted />
            ) : null}
            {durationText ? (
              <Badge label={durationText} solid muted />
            ) : null}
          </View>

          {event.description ? (
            <Text
              numberOfLines={1}
              style={{ fontSize: 12, color: mutedColor, marginTop: 4 }}
            >
              {event.description}
            </Text>
          ) : null}

          {event.location ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
              }}
            >
              <MapPin size={11} color={subtleIcon} />
              <Text style={{ fontSize: 12, color: mutedColor }}>
                {event.location}
              </Text>
            </View>
          ) : null}

          {expanded && (event.mood || event.energy) ? (
            <View
              style={{
                flexDirection: "row",
                gap: 6,
                marginTop: 4,
              }}
            >
              {event.mood ? (
                <Text style={{ fontSize: 14 }}>
                  {MOOD_EMOJIS[event.mood] ?? String(event.mood)}
                </Text>
              ) : null}
              {event.energy ? (
                <Text style={{ fontSize: 14 }}>
                  {ENERGY_EMOJIS[event.energy] ?? String(event.energy)}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={{ alignItems: "center", gap: 4 }}>
          {(event.mood || event.energy) ? (
            <Pressable
              accessibilityLabel={expanded ? "Less" : "More"}
              onPress={() => setExpanded((e) => !e)}
              hitSlop={6}
              style={{ padding: 4 }}
            >
              <ChevronDown
                size={16}
                color={subtleIcon}
                style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
              />
            </Pressable>
          ) : null}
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
    </View>
  );
}

function Badge({
  label,
  color,
  outline,
  solid,
  muted,
}: {
  label: string;
  color?: string;
  outline?: boolean;
  solid?: boolean;
  muted?: boolean;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = color ?? (isDark ? "#9ca3af" : "#374151");
  const sharedTextStyle = {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "600" as const,
    includeFontPadding: false,
  };
  if (solid) {
    return (
      <View
        style={{
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
          backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb",
          justifyContent: "center",
        }}
      >
        <Text
          numberOfLines={1}
          style={[
            sharedTextStyle,
            { color: muted ? (isDark ? "#d1d5db" : "#374151") : "#ffffff" },
          ]}
        >
          {label}
        </Text>
      </View>
    );
  }
  if (outline) {
    return (
      <View
        style={{
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: isDark ? "rgba(255,255,255,0.12)" : "#e5e7eb",
          justifyContent: "center",
        }}
      >
        <Text
          numberOfLines={1}
          style={[
            sharedTextStyle,
            { color: muted ? (isDark ? "#9ca3af" : "#6b7280") : fg },
          ]}
        >
          {label}
        </Text>
      </View>
    );
  }
  return (
    <View
      style={{
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: isDark ? `${fg}33` : `${fg}22`,
        justifyContent: "center",
      }}
    >
      <Text numberOfLines={1} style={[sharedTextStyle, { color: fg }]}>
        {label}
      </Text>
    </View>
  );
}
