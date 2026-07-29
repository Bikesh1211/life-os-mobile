import { useCallback, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type NativeSyntheticEvent,
  type TextInputSelectionChangeEventData,
} from "react-native";

import { useTheme } from "@/core/ui/theme";

type Selection = { start: number; end: number };

type Edit = { text: string; cursor: number };

/** Wraps the selection (or drops a pair at the caret) in `token`. */
function wrapInline(text: string, sel: Selection, token: string): Edit {
  const selected = text.slice(sel.start, sel.end);
  return {
    text: text.slice(0, sel.start) + token + selected + token + text.slice(sel.end),
    cursor: sel.start + token.length + selected.length,
  };
}

/** Adds or removes `prefix` on the line the caret sits in. */
function toggleLinePrefix(text: string, sel: Selection, prefix: string): Edit {
  const lineStart = text.lastIndexOf("\n", Math.max(0, sel.start - 1)) + 1;
  if (text.startsWith(prefix, lineStart)) {
    return {
      text: text.slice(0, lineStart) + text.slice(lineStart + prefix.length),
      cursor: Math.max(lineStart, sel.start - prefix.length),
    };
  }
  return {
    text: text.slice(0, lineStart) + prefix + text.slice(lineStart),
    cursor: sel.start + prefix.length,
  };
}

type ToolbarAction =
  | { label: string; hint: string; kind: "inline"; token: string }
  | { label: string; hint: string; kind: "prefix"; prefix: string }
  | { label: "|"; hint: "divider"; kind: "divider" };

const ACTIONS: ToolbarAction[] = [
  { label: "B", hint: "Bold", kind: "inline", token: "**" },
  { label: "I", hint: "Italic", kind: "inline", token: "*" },
  { label: "`", hint: "Code", kind: "inline", token: "`" },
  { label: "|", hint: "divider", kind: "divider" },
  { label: "H1", hint: "Heading 1", kind: "prefix", prefix: "# " },
  { label: "H2", hint: "Heading 2", kind: "prefix", prefix: "## " },
  { label: "H3", hint: "Heading 3", kind: "prefix", prefix: "### " },
  { label: "|", hint: "divider", kind: "divider" },
  { label: "•", hint: "Bullet list", kind: "prefix", prefix: "- " },
  { label: "1.", hint: "Numbered list", kind: "prefix", prefix: "1. " },
  { label: "❝", hint: "Quote", kind: "prefix", prefix: "> " },
];

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

/**
 * The journal body. A plain native input rather than an embedded rich-text
 * editor: the API stores plain text either way, and a native field keeps
 * writing working offline and on every platform.
 */
export function MarkdownComposer({
  value,
  onChangeText,
  placeholder = "Write your thoughts…",
}: Props) {
  const t = useTheme();
  const [selection, setSelection] = useState<Selection>({ start: 0, end: 0 });
  // Set only right after a toolbar edit, so the caret lands sensibly; cleared
  // on the next selection change to hand control back to the user.
  const [forced, setForced] = useState<Selection | null>(null);

  const handleSelectionChange = useCallback(
    (event: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
      setSelection(event.nativeEvent.selection);
      setForced(null);
    },
    [],
  );

  const apply = useCallback(
    (action: ToolbarAction) => {
      if (action.kind === "divider") return;
      const edit =
        action.kind === "inline"
          ? wrapInline(value, selection, action.token)
          : toggleLinePrefix(value, selection, action.prefix);
      onChangeText(edit.text);
      setForced({ start: edit.cursor, end: edit.cursor });
    },
    [value, selection, onChangeText],
  );

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 8,
          paddingVertical: 4,
          gap: 2,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: t.border,
        }}
      >
        {ACTIONS.map((action, index) =>
          action.kind === "divider" ? (
            <View
              key={`divider-${index}`}
              style={{
                width: 1,
                height: 20,
                backgroundColor: t.border,
                marginHorizontal: 4,
              }}
            />
          ) : (
            <Pressable
              key={action.hint}
              accessibilityRole="button"
              accessibilityLabel={action.hint}
              onPress={() => apply(action)}
              style={({ pressed }) => ({
                width: 34,
                height: 34,
                borderRadius: 6,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: pressed ? t.fieldBg : "transparent",
              })}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: t.isDark ? "#e5e7eb" : "#374151",
                }}
              >
                {action.label}
              </Text>
            </Pressable>
          ),
        )}
      </View>

      <TextInput
        accessibilityLabel="Entry content"
        value={value}
        onChangeText={onChangeText}
        onSelectionChange={handleSelectionChange}
        selection={forced ?? undefined}
        placeholder={placeholder}
        placeholderTextColor={t.muted}
        multiline
        textAlignVertical="top"
        scrollEnabled
        style={{
          flex: 1,
          fontSize: 15,
          lineHeight: 23,
          color: t.fg,
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: 14,
        }}
      />

      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 6,
          borderTopWidth: 1,
          borderTopColor: t.border,
        }}
      >
        <Text style={{ fontSize: 11, color: t.muted }}>
          {words} {words === 1 ? "word" : "words"}
        </Text>
      </View>
    </View>
  );
}
