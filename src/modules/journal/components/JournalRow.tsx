import { Clock, Eye, EyeOff, MoreVertical, Pin, PinOff, Trash2 } from "lucide-react-native";
import type { ComponentType } from "react";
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

import type { JournalEntry } from "../types";
import {
  computeReadingTime,
  entryDate,
  formatDate,
  formatScore,
  isBackdated,
  moodColor,
  stripMarkdown,
} from "../utils";
import { MoodChip } from "./MoodChip";

type Props = {
  entry: JournalEntry;
  onPress: () => void;
  onTogglePin?: (entry: JournalEntry) => void;
  onTogglePrivate?: (entry: JournalEntry) => void;
  onDelete?: (entry: JournalEntry) => void;
  busy?: boolean;
};

export function JournalRow({
  entry,
  onPress,
  onTogglePin,
  onTogglePrivate,
  onDelete,
  busy,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";
  const tagBg = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)";

  const accent = moodColor(entry.mood);
  const preview = stripMarkdown(entry.content);
  const truncated = preview.length > 200 ? `${preview.slice(0, 200)}…` : preview;
  const readingTime = computeReadingTime(entry.content);
  const tags = entry.tags ?? [];

  const confirmDelete = () => {
    setMenuOpen(false);
    if (!onDelete) return;
    Alert.alert("Delete this entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => onDelete(entry) },
    ]);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open entry ${entry.title}`}
        onPress={onPress}
        style={({ pressed }) => ({
          backgroundColor: cardBg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          borderLeftWidth: 3,
          borderLeftColor: accent,
          padding: 14,
          gap: 6,
          opacity: busy ? 0.5 : pressed ? 0.85 : 1,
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
          {entry.isPinned ? <Pin size={12} color="#eab308" /> : null}
          {entry.mood ? <MoodChip mood={entry.mood} /> : null}
          {entry.reflectionScore != null ? (
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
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
                }}
              >
                {formatScore(entry.reflectionScore)}
              </Text>
            </View>
          ) : null}
          {!entry.isPrivate ? <Eye size={12} color={subtleIcon} /> : null}

          <View style={{ flex: 1 }} />

          <Text style={{ fontSize: 11, color: muted }}>
            {formatDate(entryDate(entry))}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`More actions for ${entry.title}`}
            onPress={() => setMenuOpen(true)}
            hitSlop={8}
            style={{ padding: 4 }}
          >
            <MoreVertical size={16} color={subtleIcon} />
          </Pressable>
        </View>

        <Text
          numberOfLines={1}
          style={{ fontSize: 15, fontWeight: "700", color: fg, marginTop: 2 }}
        >
          {entry.title}
        </Text>

        {truncated ? (
          <Text
            numberOfLines={2}
            style={{ fontSize: 12, color: muted, lineHeight: 16 }}
          >
            {truncated}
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
          {readingTime > 0 ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
              <Clock size={10} color={muted} />
              <Text style={{ fontSize: 11, color: muted }}>{readingTime} min</Text>
            </View>
          ) : null}
          {tags.slice(0, 3).map((tag) => (
            <View
              key={tag}
              style={{
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 999,
                backgroundColor: tagBg,
              }}
            >
              <Text style={{ fontSize: 10, color: muted }}>{tag}</Text>
            </View>
          ))}
          {tags.length > 3 ? (
            <Text style={{ fontSize: 10, color: muted }}>+{tags.length - 3}</Text>
          ) : null}
          {isBackdated(entry) ? (
            <Text style={{ fontSize: 10, color: muted, fontStyle: "italic" }}>
              written {formatDate(entry.createdAt)}
            </Text>
          ) : null}
        </View>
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
            onPress={() => {}}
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
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontWeight: "600",
              }}
            >
              {entry.title}
            </Text>

            {onTogglePin ? (
              <MenuRow
                icon={entry.isPinned ? PinOff : Pin}
                label={entry.isPinned ? "Unpin" : "Pin"}
                color={fg}
                onPress={() => {
                  setMenuOpen(false);
                  onTogglePin(entry);
                }}
              />
            ) : null}

            {onTogglePrivate ? (
              <MenuRow
                icon={entry.isPrivate ? Eye : EyeOff}
                label={entry.isPrivate ? "Make visible" : "Make private"}
                color={fg}
                onPress={() => {
                  setMenuOpen(false);
                  onTogglePrivate(entry);
                }}
              />
            ) : null}

            {onDelete ? (
              <MenuRow
                icon={Trash2}
                label={busy ? "Deleting…" : "Delete"}
                color="#ef4444"
                busy={busy}
                onPress={confirmDelete}
              />
            ) : null}

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={() => setMenuOpen(false)}
              style={{ paddingVertical: 12, marginTop: 4 }}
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

function MenuRow({
  icon: Icon,
  label,
  color,
  onPress,
  busy,
}: {
  icon: ComponentType<{ size?: number; color?: string }>;
  label: string;
  color: string;
  onPress: () => void;
  busy?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={busy}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 8,
      }}
    >
      {busy ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <Icon size={16} color={color} />
      )}
      <Text style={{ color, fontSize: 15, fontWeight: "600" }}>{label}</Text>
    </TouchableOpacity>
  );
}
