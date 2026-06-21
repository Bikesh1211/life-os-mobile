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

import { MOOD_COLOR, MOOD_DARK_BG, MOOD_LIGHT_BG } from "../constants";
import type { MusicMemory } from "../types";
import { formatMemoryDate, stripMarkdown, timeAgo } from "../utils";

type MemoryRowProps = {
  memory: MusicMemory;
  onPress: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
};

export function MemoryRow({
  memory,
  onPress,
  onDeleted,
  deleting,
  onDeleteStart,
}: MemoryRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const preview = stripMarkdown(memory.contextText);
  const truncated = preview.length > 200 ? preview.slice(0, 200) + "…" : preview;

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(memory.id);
    Alert.alert("Delete this memory?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(memory.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(memory.id),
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
          borderLeftColor: MOOD_COLOR,
          padding: 14,
          gap: 6,
          opacity: deleting ? 0.5 : 1,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit memory ${memory.title ?? "untitled"}`}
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
            {memory.mood ? (
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                  backgroundColor: isDark ? MOOD_DARK_BG : MOOD_LIGHT_BG,
                  justifyContent: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontWeight: "700",
                    color: MOOD_COLOR,
                    letterSpacing: 0.4,
                    textTransform: "uppercase",
                    includeFontPadding: false,
                  }}
                >
                  {memory.mood}
                </Text>
              </View>
            ) : null}
            {memory.memoryDate ? (
              <Text style={{ fontSize: 11, color: muted }}>
                {formatMemoryDate(memory.memoryDate)}
              </Text>
            ) : null}
            <Text style={{ fontSize: 11, color: muted, marginLeft: "auto" }}>
              {timeAgo(memory.createdAt)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`More actions for ${memory.title ?? "memory"}`}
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

          {memory.title ? (
            <Text
              numberOfLines={1}
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: fg,
                marginTop: 4,
              }}
            >
              {memory.title}
            </Text>
          ) : null}

          {truncated ? (
            <Text
              numberOfLines={3}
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
              {memory.title ?? "Untitled memory"}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete memory"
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
