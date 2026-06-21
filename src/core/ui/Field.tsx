import type { ReactNode } from "react";
import { Text, TextInput, View } from "react-native";

import { useEditorTheme } from "./EditorSheet";

type FieldProps = {
  label: string;
  error?: string | null;
  required?: boolean;
  children: ReactNode;
};

export function Field({ label, error, required, children }: FieldProps) {
  const theme = useEditorTheme();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: theme.muted }}>
        {label}
        {required ? " *" : ""}
      </Text>
      {children}
      {error ? (
        <Text style={{ fontSize: 12, color: theme.errorColor }}>{error}</Text>
      ) : null}
    </View>
  );
}

type TextFieldProps = {
  accessibilityLabel: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  numberOfLines?: number;
  error?: string | null;
  autoFocus?: boolean;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  inputStyle?: "title" | "body";
};

export function TextField({
  accessibilityLabel,
  value,
  onChangeText,
  placeholder,
  multiline,
  numberOfLines,
  error,
  autoFocus,
  returnKeyType,
  inputStyle = "body",
}: TextFieldProps) {
  const theme = useEditorTheme();
  const isTitle = inputStyle === "title";
  return (
    <View
      style={{
        backgroundColor: theme.fieldBg,
        borderWidth: 1,
        borderColor: error ? theme.errorColor : theme.fieldBorder,
        borderRadius: 10,
      }}
    >
      <TextInput
        accessibilityLabel={accessibilityLabel}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        multiline={multiline}
        numberOfLines={multiline ? numberOfLines : undefined}
        textAlignVertical={multiline ? "top" : undefined}
        autoFocus={autoFocus}
        returnKeyType={returnKeyType}
        style={{
          color: theme.fg,
          fontSize: isTitle ? 16 : 14,
          fontWeight: isTitle ? "600" : "400",
          paddingHorizontal: 12,
          paddingVertical: 10,
          minHeight: multiline ? (isTitle ? 100 : 180) : undefined,
        }}
      />
    </View>
  );
}