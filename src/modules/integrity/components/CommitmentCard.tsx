import dayjs from "dayjs";
import { MoreVertical } from "lucide-react-native";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import {
  CATEGORY_LABELS,
  DIFFICULTY_COLORS,
  DIFFICULTY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
} from "../constants";
import type { Commitment, CommitmentStatus } from "../types";

type Props = {
  commitment: Commitment;
  onSetStatus: (commitment: Commitment, status: CommitmentStatus) => void;
  onEdit?: (commitment: Commitment) => void;
  onDelete?: (commitment: Commitment) => void;
  busy?: boolean;
};

export function CommitmentCard({
  commitment,
  onSetStatus,
  onEdit,
  onDelete,
  busy,
}: Props) {
  const t = useTheme();
  const statusColor = STATUS_COLORS[commitment.status];
  const difficultyColor = DIFFICULTY_COLORS[commitment.difficulty];

  const open =
    commitment.status === "pending" || commitment.status === "in_progress";
  const isOverdue =
    open && !!commitment.dueDate && dayjs(commitment.dueDate).isBefore(dayjs());

  const confirmDelete = () => {
    if (!onDelete) return;
    Alert.alert("Delete this commitment?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(commitment),
      },
    ]);
  };

  return (
    <View
      style={{
        backgroundColor: t.cardBg,
        borderWidth: 1,
        borderColor: t.border,
        borderLeftWidth: 3,
        borderLeftColor: statusColor,
        borderRadius: 12,
        padding: 14,
        gap: 8,
        opacity: busy ? 0.5 : 1,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
        <Text
          numberOfLines={2}
          style={{ flex: 1, fontSize: 15, fontWeight: "700", color: t.fg }}
        >
          {commitment.title}
        </Text>
        {onEdit || onDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Actions for ${commitment.title}`}
            onPress={() => {
              Alert.alert(commitment.title, undefined, [
                ...(onEdit
                  ? [{ text: "Edit", onPress: () => onEdit(commitment) }]
                  : []),
                ...(onDelete
                  ? [
                      {
                        text: "Delete",
                        style: "destructive" as const,
                        onPress: confirmDelete,
                      },
                    ]
                  : []),
                { text: "Cancel", style: "cancel" as const },
              ]);
            }}
            hitSlop={8}
            style={{ padding: 2 }}
          >
            {busy ? (
              <ActivityIndicator size="small" color={t.muted} />
            ) : (
              <MoreVertical size={16} color={t.muted} />
            )}
          </Pressable>
        ) : null}
      </View>

      {commitment.description ? (
        <Text numberOfLines={2} style={{ fontSize: 12, color: t.muted, lineHeight: 16 }}>
          {commitment.description}
        </Text>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          flexWrap: "wrap",
        }}
      >
        <Chip label={STATUS_LABELS[commitment.status]} color={statusColor} />
        <Chip
          label={DIFFICULTY_LABELS[commitment.difficulty]}
          color={difficultyColor}
        />
        {commitment.category ? (
          <Chip
            label={CATEGORY_LABELS[commitment.category]}
            color={t.muted}
            outline
          />
        ) : null}
        {isOverdue ? <Chip label="Overdue" color={t.danger} /> : null}
      </View>

      {open ? (
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          {commitment.status === "pending" ? (
            <Action
              label="Start"
              color={t.accent}
              onPress={() => onSetStatus(commitment, "in_progress")}
            />
          ) : null}
          <Action
            label="Complete"
            color={t.success}
            onPress={() => onSetStatus(commitment, "completed_unverified")}
          />
          {commitment.status === "in_progress" ? (
            <Action
              label="Fail"
              color={t.danger}
              onPress={() => onSetStatus(commitment, "failed")}
            />
          ) : null}
          <Action
            label="Cancel"
            color={t.muted}
            onPress={() => onSetStatus(commitment, "cancelled")}
          />
        </View>
      ) : null}

      {commitment.dueDate ? (
        <Text
          style={{ fontSize: 11, color: isOverdue ? t.danger : t.muted }}
        >
          Due {dayjs(commitment.dueDate).format("MMM D, YYYY")}
          {commitment.dueTime ? ` · ${commitment.dueTime}` : ""}
        </Text>
      ) : null}
    </View>
  );
}

function Chip({
  label,
  color,
  outline,
}: {
  label: string;
  color: string;
  outline?: boolean;
}) {
  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
        backgroundColor: outline ? "transparent" : `${color}22`,
        borderWidth: outline ? 1 : 0,
        borderColor: color,
      }}
    >
      <Text style={{ fontSize: 10, fontWeight: "700", color }}>{label}</Text>
    </View>
  );
}

function Action({
  label,
  color,
  onPress,
}: {
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: `${color}1f`,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ fontSize: 12, fontWeight: "700", color }}>{label}</Text>
    </Pressable>
  );
}
