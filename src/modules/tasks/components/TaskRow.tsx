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

import { PRIORITY_COLORS } from "../constants";
import type { Task, TaskStatus, TaskVisibleStatus } from "../types";
import { formatDueDate, dueState, stripMarkdown } from "../utils";
import { StatusChip } from "./StatusChip";

type TaskRowProps = {
  task: Task;
  onPress: () => void;
  onToggleStatus: (task: Task, next: TaskVisibleStatus) => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
  toggling?: boolean;
};

const TOGGLE_TARGET: Record<TaskStatus, TaskVisibleStatus> = {
  todo: "done",
  in_progress: "done",
  done: "todo",
  cancelled: "todo",
  archived: "todo",
};

export function TaskRow({
  task,
  onPress,
  onToggleStatus,
  onDeleted,
  deleting,
  onDeleteStart,
  toggling,
}: TaskRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const visibleStatus: TaskVisibleStatus =
    task.status === "cancelled" || task.status === "archived"
      ? "todo"
      : task.status;
  const accent = PRIORITY_COLORS[task.priority];
  const isDone = visibleStatus === "done";
  const preview = stripMarkdown(task.description);
  const truncated = preview.length > 160 ? preview.slice(0, 160) + "…" : preview;
  const due = formatDueDate(task.dueDate);
  const dueTone = dueState(task.dueDate);

  const handleToggle = () => {
    const next = TOGGLE_TARGET[visibleStatus];
    onToggleStatus(task, next);
  };

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(task.id);
    Alert.alert("Delete this task?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(task.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(task.id),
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
          padding: 12,
          gap: 6,
          opacity: deleting ? 0.5 : 1,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDone }}
            accessibilityLabel={isDone ? "Mark as not done" : "Mark as done"}
            onPress={handleToggle}
            disabled={toggling || deleting}
            hitSlop={6}
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              borderWidth: 2,
              borderColor: isDone
                ? PRIORITY_COLORS[task.priority]
                : isDark
                  ? "rgba(255,255,255,0.20)"
                  : "rgba(0,0,0,0.20)",
              backgroundColor: isDone ? PRIORITY_COLORS[task.priority] : "transparent",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 1,
            }}
          >
            {toggling ? (
              <ActivityIndicator size="small" color={isDone ? "#ffffff" : PRIORITY_COLORS[task.priority]} />
            ) : isDone ? (
              <Check size={14} color="#ffffff" strokeWidth={3} />
            ) : null}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit task ${task.title}`}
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
              <StatusChip status={visibleStatus} />
              {due ? (
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 11,
                    lineHeight: 15,
                    fontWeight: dueTone === "overdue" ? "700" : "500",
                    color:
                      dueTone === "overdue"
                        ? "#ef4444"
                        : dueTone === "today"
                          ? "#f97316"
                          : muted,
                    includeFontPadding: false,
                  }}
                >
                  {due}
                </Text>
              ) : null}
              <View style={{ marginLeft: "auto" }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`More actions for ${task.title}`}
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
              numberOfLines={2}
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: fg,
                marginTop: 4,
                textDecorationLine: isDone ? "line-through" : "none",
                opacity: isDone ? 0.65 : 1,
              }}
            >
              {task.title}
            </Text>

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
              {task.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete task"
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
