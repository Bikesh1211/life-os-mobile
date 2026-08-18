import { ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { P, useThemePaint } from "@/core/theme/runtime";

export type SelectOption = {
  label: string;
  value: string;
};

type SelectProps = {
  label?: string;
  placeholder?: string;
  value: string | null;
  options: SelectOption[];
  onChange: (value: string) => void;
  searchable?: boolean;
  emptyLabel?: string;
  required?: boolean;
};

export function Select({
  label,
  placeholder = "Select",
  value,
  options,
  onChange,
  emptyLabel = "Nothing to choose from yet",
  required,
}: SelectProps) {
  useThemePaint();
  const [open, setOpen] = useState(false);

  const selected = options.find((opt) => opt.value === value);
  const inputBg = P.surface;
  const inputBorder = P.border;
  const textColor = P.textPrimary;
  const muted = P.textMuted;

  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: P.textPrimary,
          }}
        >
          {label}
          {required ? <Text style={{ color: "#ef4444" }}> *</Text> : null}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 12,
          backgroundColor: inputBg,
          borderWidth: 1,
          borderColor: inputBorder,
        }}
      >
        <Text
          style={{
            fontSize: 15,
            color: selected ? textColor : muted,
            flex: 1,
          }}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <ChevronDown size={18} color={muted} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            accessibilityLabel="Dismiss picker"
            onPress={() => setOpen(false)}
            style={{ flex: 1 }}
          />
          <View
            style={{
              backgroundColor: P.surface,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              paddingBottom: 24,
              paddingTop: 8,
              maxHeight: "70%",
            }}
          >
            <View
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: P.surfaceElevated,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: P.textPrimary,
                }}
              >
                {label ?? placeholder}
              </Text>
            </View>
            <ScrollView>
              {options.length === 0 ? (
                <Text
                  style={{
                    padding: 16,
                    fontSize: 14,
                    color: P.textMuted,
                    textAlign: "center",
                  }}
                >
                  {emptyLabel}
                </Text>
              ) : (
                options.map((opt) => (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => ({
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      backgroundColor: pressed
                        ? P.surfaceElevated
                        : "transparent",
                    })}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        color: P.textPrimary,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}