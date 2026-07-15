import { useCallback, useRef, useState } from "react";
import { Pressable, Text, TextInput, useColorScheme, View } from "react-native";

import { useCreateJournalEntry } from "../queries";
import type { JournalEntry } from "../types";

type Props = {
  onCreated: (entry: JournalEntry) => void;
};

export function QuickJournalInput({ onCreated }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const focusBorder = "#3b82f6";

  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const inputRef = useRef<TextInput>(null);
  const create = useCreateJournalEntry();

  const handleSubmit = useCallback(async () => {
    if (!title.trim()) return;
    try {
      const entry = await create.mutateAsync({
        title: title.trim(),
        content: content.trim() || undefined,
      });
      setTitle("");
      setContent("");
      setExpanded(false);
      onCreated(entry);
    } catch {}
  }, [title, content, create, onCreated]);

  if (!expanded) {
    return (
      <Pressable
        onPress={() => {
          setExpanded(true);
          setTimeout(() => inputRef.current?.focus(), 100);
        }}
        style={{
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
        <Text style={{ fontSize: 14, color: muted }}>What's on your mind?</Text>
      </Pressable>
    );
  }

  return (
    <View style={{
      marginHorizontal: 16, marginBottom: 4,
      backgroundColor: fieldBg, borderRadius: 12,
      borderWidth: 1, borderColor: focusBorder,
      padding: 12, gap: 8,
    }}>
      <TextInput
        ref={inputRef}
        value={title}
        onChangeText={setTitle}
        placeholder="Title"
        placeholderTextColor={muted}
        style={{ fontSize: 15, fontWeight: "700", color: fg, padding: 0 }}
        returnKeyType="next"
      />
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Write your thoughts..."
        placeholderTextColor={muted}
        multiline
        numberOfLines={3}
        style={{ fontSize: 13, color: fg, padding: 0, minHeight: 48, textAlignVertical: "top" }}
      />
      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
        <Pressable
          onPress={() => { setExpanded(false); setTitle(""); setContent(""); }}
          style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
        >
          <Text style={{ fontSize: 13, fontWeight: "600", color: muted }}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={handleSubmit}
          disabled={!title.trim() || create.isPending}
          style={{
            paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8,
            backgroundColor: !title.trim() ? (isDark ? "rgba(59,130,246,0.3)" : "rgba(59,130,246,0.4)") : "#3b82f6",
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
            {create.isPending ? "Saving..." : "Save"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}