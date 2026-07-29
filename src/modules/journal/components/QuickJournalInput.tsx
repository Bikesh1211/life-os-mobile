import { Pencil } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { Pressable, Text, TextInput, useColorScheme, View } from "react-native";

import { ACCENT } from "../constants";
import { useCreateJournalEntry } from "../queries";

type Props = {
  onCreated?: () => void;
};

/** Title-first capture, so a thought can be parked without opening the editor. */
export function QuickJournalInput({ onCreated }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const inputRef = useRef<TextInput>(null);
  const create = useCreateJournalEntry();

  const handleSubmit = useCallback(async () => {
    if (!title.trim() || create.isPending) return;
    try {
      await create.mutateAsync({
        title: title.trim(),
        content: content.trim() || undefined,
      });
      setTitle("");
      setContent("");
      setExpanded(false);
      onCreated?.();
    } catch {
      // Leave the text in the box so nothing typed is lost.
    }
  }, [title, content, create, onCreated]);

  if (!expanded) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quick entry"
        onPress={() => {
          setExpanded(true);
          setTimeout(() => inputRef.current?.focus(), 100);
        }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          marginHorizontal: 16,
          marginBottom: 4,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 10,
          backgroundColor: fieldBg,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        <Pencil size={15} color={muted} />
        <Text style={{ fontSize: 14, color: muted }}>
          What&apos;s on your mind?
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginBottom: 4,
        backgroundColor: fieldBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: ACCENT,
        padding: 12,
        gap: 8,
      }}
    >
      <TextInput
        ref={inputRef}
        accessibilityLabel="Quick entry title"
        value={title}
        onChangeText={setTitle}
        placeholder="Title"
        placeholderTextColor={muted}
        style={{ fontSize: 15, fontWeight: "700", color: fg, padding: 0 }}
        returnKeyType="next"
      />
      <TextInput
        accessibilityLabel="Quick entry content"
        value={content}
        onChangeText={setContent}
        placeholder="Write your thoughts…"
        placeholderTextColor={muted}
        multiline
        numberOfLines={3}
        style={{
          fontSize: 13,
          color: fg,
          padding: 0,
          minHeight: 48,
          textAlignVertical: "top",
        }}
      />
      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel quick entry"
          onPress={() => {
            setExpanded(false);
            setTitle("");
            setContent("");
          }}
          style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
        >
          <Text style={{ fontSize: 13, fontWeight: "600", color: muted }}>
            Cancel
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save quick entry"
          onPress={handleSubmit}
          disabled={!title.trim() || create.isPending}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8,
            backgroundColor: title.trim() ? ACCENT : "rgba(59,130,246,0.4)",
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
            {create.isPending ? "Saving…" : "Save"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
