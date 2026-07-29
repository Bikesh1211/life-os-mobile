import {
  Archive,
  ArchiveRestore,
  CircleCheck,
  Heart,
  Pencil,
  RotateCcw,
  Trash2,
  type LucideIcon,
} from "lucide-react-native";
import { Alert, Modal, Pressable, Text, useColorScheme, View } from "react-native";

import type { CountdownEvent } from "../types";

type CountdownActionSheetProps = {
  event: CountdownEvent | null;
  onClose: () => void;
  onEdit: (event: CountdownEvent) => void;
  onToggleFavorite: (event: CountdownEvent) => void;
  onSetStatus: (event: CountdownEvent, status: "pending" | "completed") => void;
  onSetArchived: (event: CountdownEvent, archived: boolean) => void;
  onDelete: (event: CountdownEvent) => void;
};

export function CountdownActionSheet({
  event,
  onClose,
  onEdit,
  onToggleFavorite,
  onSetStatus,
  onSetArchived,
  onDelete,
}: CountdownActionSheetProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  const run = (action: (event: CountdownEvent) => void) => () => {
    if (!event) return;
    const target = event;
    onClose();
    action(target);
  };

  const confirmDelete = () => {
    if (!event) return;
    const target = event;
    onClose();
    Alert.alert("Delete this countdown?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(target),
      },
    ]);
  };

  const actions: {
    key: string;
    label: string;
    icon: LucideIcon;
    color?: string;
    onPress: () => void;
  }[] = event
    ? [
        { key: "edit", label: "Edit", icon: Pencil, onPress: run(onEdit) },
        {
          key: "favorite",
          label: event.isFavorited ? "Remove from favorites" : "Add to favorites",
          icon: Heart,
          color: event.isFavorited ? "#f43f5e" : undefined,
          onPress: run(onToggleFavorite),
        },
        event.status === "completed"
          ? {
              key: "reopen",
              label: "Mark as pending",
              icon: RotateCcw,
              onPress: run((e) => onSetStatus(e, "pending")),
            }
          : {
              key: "complete",
              label: "Mark as completed",
              icon: CircleCheck,
              color: "#22c55e",
              onPress: run((e) => onSetStatus(e, "completed")),
            },
        event.isArchived
          ? {
              key: "unarchive",
              label: "Unarchive",
              icon: ArchiveRestore,
              onPress: run((e) => onSetArchived(e, false)),
            }
          : {
              key: "archive",
              label: "Archive",
              icon: Archive,
              onPress: run((e) => onSetArchived(e, true)),
            },
        {
          key: "delete",
          label: "Delete",
          icon: Trash2,
          color: "#ef4444",
          onPress: confirmDelete,
        },
      ]
    : [];

  return (
    <Modal
      visible={event !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityLabel="Dismiss menu"
        onPress={onClose}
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
            gap: 2,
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
            numberOfLines={1}
            style={{
              fontSize: 13,
              color: muted,
              paddingHorizontal: 8,
              paddingVertical: 8,
              fontWeight: "600",
            }}
          >
            {event?.title ?? ""}
          </Text>

          {actions.map((action) => {
            const Icon = action.icon;
            const color = action.color ?? fg;
            return (
              <Pressable
                key={action.key}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                onPress={action.onPress}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 12,
                  borderRadius: 8,
                  backgroundColor: pressed
                    ? isDark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.04)"
                    : "transparent",
                })}
              >
                <Icon size={16} color={color} strokeWidth={2.25} />
                <Text style={{ color, fontSize: 15, fontWeight: "600" }}>
                  {action.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            onPress={onClose}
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
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
