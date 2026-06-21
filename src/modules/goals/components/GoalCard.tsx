import { MoreVertical, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

import { CATEGORY_COLORS, STATUS_COLORS, TYPE_COLORS } from "../constants";
import type { Goal, Milestone } from "../types";
import { formatDeadline } from "../utils";
import { MilestoneRow } from "./MilestoneRow";
import { StatusChip } from "./StatusChip";

type GoalCardProps = {
  goal: Goal;
  milestones: Milestone[];
  onEdit: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
  onToggleMilestone: (
    milestone: Milestone,
    next: boolean,
  ) => void;
  onDeleteMilestone: (milestone: Milestone) => void;
  onAddMilestone: (goalId: string, title: string) => void;
  togglingMilestoneId?: string | null;
  addingMilestone?: boolean;
};

export function GoalCard({
  goal,
  milestones,
  onEdit,
  onDeleted,
  deleting,
  onDeleteStart,
  onToggleMilestone,
  onDeleteMilestone,
  onAddMilestone,
  togglingMilestoneId,
  addingMilestone,
}: GoalCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [addingLocal, setAddingLocal] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const accent =
    (goal.category ? CATEGORY_COLORS[goal.category] : null) ??
    STATUS_COLORS[goal.status];

  const completedCount = milestones.filter((m) => m.completed).length;

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(goal.id);
    Alert.alert("Delete this goal?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(goal.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(goal.id),
      },
    ]);
  };

  const submitMilestone = () => {
    const t = draftTitle.trim();
    if (!t) return;
    onAddMilestone(goal.id, t);
    setDraftTitle("");
    setAddingLocal(false);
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
          gap: 8,
          opacity: deleting ? 0.5 : 1,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit goal ${goal.title}`}
          onPress={onEdit}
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
            <StatusChip status={goal.status} />
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: `${TYPE_COLORS[goal.type]}22`,
                justifyContent: "center",
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 10,
                  lineHeight: 14,
                  fontWeight: "700",
                  color: TYPE_COLORS[goal.type],
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                  includeFontPadding: false,
                }}
              >
                {goal.type === "short-term" ? "Short" : "Long"}
              </Text>
            </View>
            {goal.deadline ? (
              <Text style={{ fontSize: 11, color: muted }}>
                {formatDeadline(goal.deadline)}
              </Text>
            ) : null}
            <View style={{ marginLeft: "auto" }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`More actions for ${goal.title}`}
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
            }}
          >
            {goal.title}
          </Text>

          {goal.description ? (
            <Text
              numberOfLines={2}
              style={{ fontSize: 12, color: muted, lineHeight: 16 }}
            >
              {goal.description}
            </Text>
          ) : null}

          <View style={{ marginTop: 4, gap: 4 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
                Progress
              </Text>
              <Text style={{ fontSize: 11, color: muted, fontWeight: "700" }}>
                {goal.progress}%
              </Text>
            </View>
            <View
              style={{
                height: 6,
                borderRadius: 3,
                overflow: "hidden",
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(0,0,0,0.06)",
              }}
            >
              <View
                style={{
                  height: "100%",
                  width: `${goal.progress}%`,
                  backgroundColor: STATUS_COLORS[goal.status],
                  borderRadius: 3,
                }}
              />
            </View>
          </View>
        </Pressable>

        {milestones.length > 0 ? (
          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: border,
              paddingTop: 8,
              marginTop: 4,
              gap: 6,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: muted,
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  includeFontPadding: false,
                }}
              >
                Milestones
              </Text>
              <Text style={{ fontSize: 11, color: muted }}>
                {completedCount}/{milestones.length}
              </Text>
            </View>
            {milestones.map((m) => (
              <MilestoneRow
                key={m.id}
                id={m.id}
                title={m.title}
                completed={m.completed}
                onToggle={(next) => onToggleMilestone(m, next)}
                onDelete={() => onDeleteMilestone(m)}
                toggling={togglingMilestoneId === m.id}
              />
            ))}
          </View>
        ) : null}

        <View
          style={{
            borderTopWidth: milestones.length > 0 ? 0 : 1,
            borderTopColor: border,
            paddingTop: 8,
            marginTop: milestones.length > 0 ? 0 : 0,
          }}
        >
          {addingLocal ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <TextInput
                accessibilityLabel="New milestone title"
                value={draftTitle}
                onChangeText={setDraftTitle}
                onSubmitEditing={submitMilestone}
                placeholder="Milestone title"
                placeholderTextColor={muted}
                autoFocus
                returnKeyType="done"
                style={{
                  flex: 1,
                  fontSize: 13,
                  color: fg,
                  backgroundColor: fieldBg,
                  borderWidth: 1,
                  borderColor: fieldBorder,
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Confirm milestone"
                onPress={submitMilestone}
                disabled={!draftTitle.trim() || addingMilestone}
                hitSlop={6}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: draftTitle.trim()
                    ? "#3b82f6"
                    : "rgba(59,130,246,0.30)",
                }}
              >
                {addingMilestone ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: "#ffffff",
                    }}
                  >
                    Add
                  </Text>
                )}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                onPress={() => {
                  setAddingLocal(false);
                  setDraftTitle("");
                }}
                hitSlop={6}
                style={{ padding: 6 }}
              >
                <Text style={{ fontSize: 13, color: muted, fontWeight: "600" }}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add milestone"
              onPress={() => setAddingLocal(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingVertical: 4,
              }}
            >
              <Plus size={14} color={muted} />
              <Text style={{ fontSize: 12, color: muted, fontWeight: "600" }}>
                Add milestone
              </Text>
            </Pressable>
          )}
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
              {goal.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Edit goal"
              onPress={() => {
                setMenuOpen(false);
                onEdit();
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: isDark ? "#ffffff" : "#111827",
                }}
              >
                Edit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete goal"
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
