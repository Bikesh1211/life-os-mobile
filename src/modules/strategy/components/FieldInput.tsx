import { Pressable, Text, TextInput, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import type { FieldDef, SectionContent } from "../types";

type Props = {
  field: FieldDef;
  value: string | number | boolean | undefined;
  onChange: (value: string | number) => void;
};

/** Renders one section field according to its declared type. */
export function FieldInput({ field, value, onChange }: Props) {
  const t = useTheme();

  const label = (
    <Text style={{ fontSize: 12, fontWeight: "600", color: t.muted }}>
      {field.label}
    </Text>
  );

  if (field.type === "select") {
    const options = field.options ?? [];
    return (
      <View style={{ gap: 6 }}>
        {label}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {options.map((option) => {
            const selected = String(value ?? "") === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${field.label}: ${option.label}`}
                onPress={() => onChange(option.value)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 999,
                  backgroundColor: selected ? t.accentSoft : t.fieldBg,
                  borderWidth: 1.5,
                  borderColor: selected ? t.accent : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: selected ? "700" : "500",
                    color: selected ? t.accent : t.fg,
                  }}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  const multiline = field.type === "textarea";

  return (
    <View style={{ gap: 6 }}>
      {label}
      <TextInput
        accessibilityLabel={field.label}
        value={value === undefined || value === null ? "" : String(value)}
        onChangeText={(text) =>
          onChange(field.type === "number" ? Number(text) || 0 : text)
        }
        placeholder={field.placeholder ?? "—"}
        placeholderTextColor={t.muted}
        multiline={multiline}
        numberOfLines={multiline ? 3 : undefined}
        keyboardType={field.type === "number" ? "number-pad" : "default"}
        textAlignVertical={multiline ? "top" : undefined}
        style={{
          fontSize: 14,
          color: t.fg,
          backgroundColor: t.fieldBg,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          minHeight: multiline ? 84 : undefined,
        }}
      />
    </View>
  );
}

export function emptyContent(fields: FieldDef[]): SectionContent {
  const content: SectionContent = {};
  for (const field of fields) {
    content[field.key] = field.type === "number" ? 0 : "";
  }
  return content;
}
