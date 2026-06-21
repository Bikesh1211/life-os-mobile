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

import { DIFFICULTY_COLORS } from "../constants";
import type { KnowledgeEntry } from "../types";
import { formatLearnedDate, stripMarkdown, timeAgo } from "../utils";
import { DifficultyBadge } from "./DifficultyBadge";

type KnowledgeRowProps = {
  entry: KnowledgeEntry;
  onPress: () => void;
  onDeleted: (id: string) => void;
  deleting?: boolean;
  onDeleteStart?: (id: string) => void;
};

export function KnowledgeRow({
  entry,
  onPress,
  onDeleted,
  deleting,
  onDeleteStart,
}: KnowledgeRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";

  const accent = DIFFICULTY_COLORS[entry.difficultyLevel];
  const preview = stripMarkdown(entry.summary);
  const truncated = preview.length > 200 ? preview.slice(0, 200) + "…" : preview;

  const handleDelete = () => {
    setMenuOpen(false);
    onDeleteStart?.(entry.id);
    Alert.alert("Delete this entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel", onPress: () => onDeleteStart?.(entry.id) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDeleted(entry.id),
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
          accessibilityLabel={`Edit entry ${entry.title}`}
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
            {entry.subject ? (
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                  backgroundColor: isDark
                    ? "rgba(59,130,246,0.18)"
                    : "#dbeafe",
                  justifyContent: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontWeight: "700",
                    color: isDark ? "#60a5fa" : "#2563eb",
                    letterSpacing: 0.4,
                    textTransform: "uppercase",
                    includeFontPadding: false,
                  }}
                >
                  {entry.subject}
                </Text>
              </View>
            ) : null}
            <DifficultyBadge difficulty={entry.difficultyLevel} />
            {entry.dateLearned ? (
              <Text style={{ fontSize: 11, color: muted }}>
                {formatLearnedDate(entry.dateLearned)}
              </Text>
            ) : null}
            <Text style={{ fontSize: 11, color: muted, marginLeft: "auto" }}>
              {timeAgo(entry.createdAt)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`More actions for ${entry.title}`}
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
            numberOfLines={2}
            style={{
              fontSize: 15,
              fontWeight: "700",
              color: fg,
              marginTop: 4,
            }}
          >
            {entry.title}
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
              {entry.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete entry"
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
