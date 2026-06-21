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

import { RECURRENCE_NAMES } from "../constants";
import type { TimelineRecurrence } from "../types";

const ORDER: TimelineRecurrence[] = [
  "none",
  "daily",
  "weekly",
  "monthly",
  "yearly",
];

const FIELD_BG_LIGHT = "#f3f4f6";
const FIELD_BG_DARK = "rgba(255,255,255,0.06)";

type RecurrenceSelectProps = {
  value: TimelineRecurrence;
  onChange: (recurrence: TimelineRecurrence) => void;
};

export function RecurrenceSelect({ value, onChange }: RecurrenceSelectProps) {
  const [open, setOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fieldBg = isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT;
  const labelColor = isDark ? "#ffffff" : "#111827";

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose recurrence"
        onPress={() => setOpen(true)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 10,
          backgroundColor: fieldBg,
        }}
      >
        <Text style={{ color: labelColor, fontSize: 14, fontWeight: "500" }}>
          {RECURRENCE_NAMES[value]}
        </Text>
        <ChevronDown size={18} color={isDark ? "#9ca3af" : "#6b7280"} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          onPress={() => setOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isDark ? "#14141f" : "#ffffff",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              paddingHorizontal: 16,
              paddingTop: 8,
              paddingBottom: 32,
            }}
          >
            <View style={{ alignItems: "center", paddingVertical: 8 }}>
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
                fontSize: 16,
                fontWeight: "700",
                color: labelColor,
                paddingVertical: 8,
                paddingHorizontal: 4,
              }}
            >
              Repeat
            </Text>
            <ScrollView>
              {ORDER.map((r) => {
                const selected = r === value;
                return (
                  <Pressable
                    key={r}
                    onPress={() => {
                      onChange(r);
                      setOpen(false);
                    }}
                    style={{
                      paddingVertical: 14,
                      paddingHorizontal: 8,
                      borderRadius: 8,
                      backgroundColor: selected
                        ? isDark
                          ? "rgba(59,130,246,0.15)"
                          : "#eff6ff"
                        : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        color: labelColor,
                        fontSize: 15,
                        fontWeight: selected ? "700" : "500",
                      }}
                    >
                      {RECURRENCE_NAMES[r]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
