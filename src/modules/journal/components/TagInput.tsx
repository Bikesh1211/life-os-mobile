import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, useColorScheme, View } from "react-native";

import { ACCENT } from "../constants";
import { normalizeTag } from "../utils";

type Props = {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
};

export function TagInput({ value, onChange, placeholder = "Add a tag…" }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const chipBg = isDark ? "rgba(59,130,246,0.18)" : "#dbeafe";
  const chipFg = isDark ? "#93c5fd" : "#1d4ed8";

  const [input, setInput] = useState("");

  function addTag(raw: string) {
    const tag = normalizeTag(raw);
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setInput("");
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <View style={{ gap: 8 }}>
      {value.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {value.map((tag) => (
            <View
              key={tag}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingLeft: 10,
                paddingRight: 6,
                paddingVertical: 5,
                borderRadius: 999,
                backgroundColor: chipBg,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: chipFg }}>
                {tag}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove tag ${tag}`}
                onPress={() => removeTag(tag)}
                hitSlop={6}
              >
                <X size={12} color={chipFg} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}

      <TextInput
        accessibilityLabel="Add a tag"
        value={input}
        onChangeText={(text) => {
          // Typing a comma commits the tag, the same shortcut the web offers.
          if (text.endsWith(",")) addTag(text.slice(0, -1));
          else setInput(text);
        }}
        onSubmitEditing={() => addTag(input)}
        onKeyPress={({ nativeEvent }) => {
          if (nativeEvent.key === "Backspace" && input === "" && value.length > 0) {
            removeTag(value[value.length - 1]);
          }
        }}
        placeholder={value.length > 0 ? "Add another…" : placeholder}
        placeholderTextColor={muted}
        blurOnSubmit={false}
        returnKeyType="done"
        autoCapitalize="none"
        style={{
          fontSize: 14,
          color: fg,
          backgroundColor: fieldBg,
          borderWidth: 1,
          borderColor: input.trim() ? ACCENT : border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      />
    </View>
  );
}
