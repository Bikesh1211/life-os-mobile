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

import type { Note } from "../types";
import { stripMarkdown, timeAgo } from "../utils";
import { CategoryChip } from "./CategoryChip";

type NoteRowProps = {
  note: Note;
  onPress: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
};

export function NoteRow({
  note,
  onPress,
  onDeleted,
  deleting,
  onDeleteStart,
}: NoteRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const preview = stripMarkdown(note.excerpt ?? note.content ?? "");
  const truncated = preview.length > 180 ? preview.slice(0, 180) + "…" : preview;

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(note.id);
    Alert.alert("Delete this note?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(note.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(note.id),
      },
    ]);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open note ${note.title}`}
        onPress={onPress}
        style={({ pressed }) => ({
          backgroundColor: cardBg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          padding: 14,
          gap: 6,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <CategoryChip category={note.category} />
          <Text style={{ fontSize: 11, color: muted, marginLeft: "auto" }}>
            {timeAgo(note.updatedAt)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`More actions for ${note.title}`}
            onPress={(e) => {
              e.stopPropagation();
              setMenuOpen(true);
            }}
            hitSlop={8}
            style={{ padding: 2 }}
          >
            <MoreVertical size={16} color={subtleIcon} />
          </Pressable>
        </View>

        <Text
          numberOfLines={1}
          style={{ fontSize: 15, fontWeight: "700", color: fg }}
        >
          {note.title}
        </Text>

        {truncated ? (
          <Text
            numberOfLines={2}
            style={{ fontSize: 12, color: muted, lineHeight: 16 }}
          >
            {truncated}
          </Text>
        ) : null}
      </Pressable>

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
              {note.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete note"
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
