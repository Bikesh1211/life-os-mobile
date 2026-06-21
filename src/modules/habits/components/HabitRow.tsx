import { Check, MoreVertical, Trash2 } from "lucide-react-native";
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

import { CATEGORY_COLORS, FREQUENCY_SHORT } from "../constants";
import type { Habit } from "../types";
import { CategoryChip } from "./CategoryChip";

type HabitRowProps = {
  habit: Habit;
  completedToday: boolean;
  todayCompletionId: string | null;
  onPress: () => void;
  onToggleComplete: (
    habit: Habit,
    nextCompleted: boolean,
    completionId: string | null,
  ) => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
  toggling?: boolean;
};

export function HabitRow({
  habit,
  completedToday,
  todayCompletionId,
  onPress,
  onToggleComplete,
  onDeleted,
  deleting,
  onDeleteStart,
  toggling,
}: HabitRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const accent = habit.category ? CATEGORY_COLORS[habit.category] : "#9ca3af";

  const handleToggle = () => {
    onToggleComplete(habit, !completedToday, todayCompletionId);
  };

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(habit.id);
    Alert.alert("Delete this habit?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(habit.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(habit.id),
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
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 10,
          }}
        >
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: completedToday }}
            accessibilityLabel={
              completedToday ? "Mark as not done today" : "Mark as done today"
            }
            onPress={handleToggle}
            disabled={toggling || deleting}
            hitSlop={6}
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              borderWidth: 2,
              borderColor: completedToday
                ? accent
                : isDark
                  ? "rgba(255,255,255,0.20)"
                  : "rgba(0,0,0,0.20)",
              backgroundColor: completedToday ? accent : "transparent",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 1,
            }}
          >
            {toggling ? (
              <ActivityIndicator
                size="small"
                color={completedToday ? "#ffffff" : accent}
              />
            ) : completedToday ? (
              <Check size={14} color="#ffffff" strokeWidth={3} />
            ) : null}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit habit ${habit.title}`}
            onPress={onPress}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: 0,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              {habit.category ? (
                <CategoryChip category={habit.category} />
              ) : null}
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(0,0,0,0.05)",
                  justifyContent: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontWeight: "700",
                    color: muted,
                    letterSpacing: 0.4,
                    textTransform: "uppercase",
                    includeFontPadding: false,
                  }}
                >
                  {FREQUENCY_SHORT[habit.frequency]}
                </Text>
              </View>
              <View style={{ marginLeft: "auto" }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`More actions for ${habit.title}`}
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
            </View>

            <Text
              numberOfLines={1}
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: fg,
                marginTop: 4,
                textDecorationLine: completedToday ? "line-through" : "none",
                opacity: completedToday ? 0.65 : 1,
              }}
            >
              {habit.title}
            </Text>

            {habit.description ? (
              <Text
                numberOfLines={2}
                style={{ fontSize: 12, color: muted, lineHeight: 16, marginTop: 2 }}
              >
                {habit.description}
              </Text>
            ) : null}
          </Pressable>
        </View>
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
              {habit.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete habit"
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
