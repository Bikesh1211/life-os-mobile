import {
  Archive,
  Copy,
  MoreVertical,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

import { NOTE_COLOR_BORDERS, NOTE_COLOR_VALUES } from "../constants";
import type { Note } from "../types";
import { stripMarkdown, timeAgo } from "../utils";
import { CategoryChip } from "./CategoryChip";

type NoteCardProps = {
  note: Note;
  onPress: () => void;
  onTogglePin?: (id: string) => void;
  onArchive?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onDelete?: (id: string) => void;
};

export function NoteCard({
  note,
  onPress,
  onTogglePin,
  onArchive,
  onDuplicate,
  onDelete,
}: NoteCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const colorKey = note.color && NOTE_COLOR_VALUES[note.color] ? note.color : "gray";
  const cardBg = isDark
    ? "#14141f"
    : (NOTE_COLOR_VALUES[colorKey] ?? "#ffffff");
  const borderColor = isDark
    ? "rgba(255,255,255,0.06)"
    : (NOTE_COLOR_BORDERS[colorKey] ?? "#e5e7eb");
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  const preview = stripMarkdown(note.excerpt ?? note.content ?? "");
  const truncated = preview.length > 120 ? preview.slice(0, 120) + "…" : preview;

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
          borderColor: borderColor,
          padding: 12,
          gap: 6,
          opacity: pressed ? 0.85 : 1,
          flexBasis: "48%",
          flexGrow: 1,
        })}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <CategoryChip category={note.category} size="sm" />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            {note.isPinned && (
              <Pin size={12} color={muted} fill={muted} />
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More actions"
              onPress={(e) => {
                e.stopPropagation();
                setMenuOpen(true);
              }}
              hitSlop={8}
              style={{ padding: 2 }}
            >
              <MoreVertical size={14} color={muted} />
            </Pressable>
          </View>
        </View>

        <Text
          numberOfLines={2}
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: fg,
            lineHeight: 18,
          }}
        >
          {note.title}
        </Text>

        {truncated ? (
          <Text
            numberOfLines={3}
            style={{
              fontSize: 11,
              color: muted,
              lineHeight: 15,
            }}
          >
            {truncated}
          </Text>
        ) : null}

        {note.tags && note.tags.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
            {note.tags.slice(0, 3).map((tag) => (
              <View
                key={tag}
                style={{
                  paddingHorizontal: 5,
                  paddingVertical: 1,
                  borderRadius: 4,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(0,0,0,0.04)",
                }}
              >
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "600",
                    color: muted,
                    includeFontPadding: false,
                  }}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text
          style={{
            fontSize: 10,
            color: muted,
            marginTop: 2,
          }}
        >
          {timeAgo(note.updatedAt)}
        </Text>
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
              backgroundColor: isDark ? "#1a1a28" : "#ffffff",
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

            {onTogglePin && (
              <MenuRow
                icon={note.isPinned ? PinOff : Pin}
                label={note.isPinned ? "Unpin" : "Pin"}
                onPress={() => {
                  setMenuOpen(false);
                  onTogglePin(note.id);
                }}
                color={muted}
              />
            )}
            {note.status !== "archived" && onArchive && (
              <MenuRow
                icon={Archive}
                label="Archive"
                onPress={() => {
                  setMenuOpen(false);
                  onArchive(note.id);
                }}
                color={muted}
              />
            )}
            {onDuplicate && (
              <MenuRow
                icon={Copy}
                label="Duplicate"
                onPress={() => {
                  setMenuOpen(false);
                  onDuplicate(note.id);
                }}
                color={muted}
              />
            )}
            {onDelete && (
              <MenuRow
                icon={Trash2}
                label="Delete"
                onPress={() => {
                  setMenuOpen(false);
                  onDelete(note.id);
                }}
                color="#ef4444"
              />
            )}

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

function MenuRow({
  icon: Icon,
  label,
  onPress,
  color,
}: {
  icon: typeof Pin;
  label: string;
  onPress: () => void;
  color: string;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 8,
      }}
    >
      <Icon size={16} color={color} />
      <Text style={{ color, fontSize: 15, fontWeight: "600" }}>{label}</Text>
    </TouchableOpacity>
  );
}
