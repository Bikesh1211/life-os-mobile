import { MoreVertical, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

import { STATUS_COLORS } from "../constants";
import type { Trip, TripStatus } from "../types";
import { formatDateRange, stripMarkdown, timeAgo } from "../utils";
import { StatusChip } from "./StatusChip";

type TripRowProps = {
  trip: Trip;
  onPress: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
};

export function TripRow({
  trip,
  onPress,
  onDeleted,
  deleting,
  onDeleteStart,
}: TripRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const accent = STATUS_COLORS[trip.status as TripStatus];
  const preview = stripMarkdown(trip.notes);
  const truncated = preview.length > 160 ? preview.slice(0, 160) + "…" : preview;
  const dateRange = formatDateRange(trip.startDate, trip.endDate);

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(trip.id);
    Alert.alert("Delete this trip?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(trip.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(trip.id),
      },
    ]);
  };

  return (
    <>
      <View
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          borderLeftWidth: 3,
          borderLeftColor: accent,
          padding: 14,
          gap: 6,
          opacity: deleting ? 0.5 : 1,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit trip ${trip.title}`}
          onPress={onPress}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            <StatusChip status={trip.status as TripStatus} />
            {dateRange ? (
              <Text style={{ fontSize: 11, color: muted }}>{dateRange}</Text>
            ) : null}
            <Text style={{ fontSize: 11, color: muted, marginLeft: "auto" }}>
              {timeAgo(trip.createdAt)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`More actions for ${trip.title}`}
              onPress={(e) => {
                e.stopPropagation();
                setMenuOpen(true);
              }}
              hitSlop={8}
              style={{ padding: 4 }}
            >
              <MoreVertical size={16} color={subtleIcon} />
            </Pressable>
          </View>

          <Text
            numberOfLines={1}
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: fg,
              marginTop: 4,
            }}
          >
            {trip.title}
          </Text>

          {trip.destination || trip.country ? (
            <Text
              numberOfLines={1}
              style={{ fontSize: 13, color: muted, marginTop: 2 }}
            >
              {[trip.destination, trip.country].filter(Boolean).join(", ")}
            </Text>
          ) : null}

          {truncated ? (
            <Text
              numberOfLines={2}
              style={{ fontSize: 12, color: muted, lineHeight: 16, marginTop: 2 }}
            >
              {truncated}
            </Text>
          ) : null}
        </Pressable>
      </View>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          accessibilityLabel="Dismiss menu"
          onPress={() => setMenuOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: cardBg,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              paddingTop: 12,
              paddingBottom: 32,
              paddingHorizontal: 12,
              gap: 4,
            }}
          >
            <View style={{ alignItems: "center", paddingBottom: 8 }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.15)"
                    : "rgba(0,0,0,0.15)",
                }}
              />
            </View>
            <Text
              style={{
                fontSize: 13,
                color: muted,
                paddingHorizontal: 8,
                paddingVertical: 8,
                fontWeight: "600",
              }}
              numberOfLines={1}
            >
              {trip.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete trip"
              onPress={handleDelete}
              disabled={deleting}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderRadius: 8,
              }}
            >
              {deleting ? (
                <ActivityIndicator size="small" color="#ef4444" />
              ) : (
                <Trash2 size={16} color="#ef4444" />
              )}
              <Text style={{ color: "#ef4444", fontSize: 15, fontWeight: "600" }}>
                {deleting ? "Deleting…" : "Delete"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={() => setMenuOpen(false)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderRadius: 8,
                marginTop: 4,
              }}
            >
              <Text
                style={{
                  color: muted,
                  fontSize: 15,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
