import { ChevronDown } from "lucide-react-native";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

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
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [open, setOpen] = useState(false);

  const selected = options.find((opt) => opt.value === value);
  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";
  const textColor = isDark ? "#C1C2C5" : "#1A1B1E";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: isDark ? "#ffffff" : "#1A1B1E",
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
              backgroundColor: isDark ? "#14141f" : "#ffffff",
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
                borderBottomColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.06)",
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: isDark ? "#ffffff" : "#111827",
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
                    color: isDark ? "#9ca3af" : "#6b7280",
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
                        ? isDark
                          ? "rgba(255,255,255,0.05)"
                          : "rgba(0,0,0,0.04)"
                        : "transparent",
                    })}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        color: isDark ? "#ffffff" : "#111827",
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