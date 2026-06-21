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

import { CATEGORY_COLORS, CATEGORY_NAMES } from "../constants";
import type { NoteCategory } from "../types";

const FIELD_BG_LIGHT = "#f3f4f6";
const FIELD_BG_DARK = "rgba(255,255,255,0.06)";

const ORDER: NoteCategory[] = [
  "personal",
  "work",
  "study",
  "ideas",
  "journal",
];

type CategorySelectProps = {
  value: NoteCategory;
  onChange: (category: NoteCategory) => void;
};

export function CategorySelect({ value, onChange }: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fieldBg = isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT;
  const labelColor = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const accent = CATEGORY_COLORS[value];

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose category"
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
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: accent,
            }}
          />
          <Text style={{ color: labelColor, fontSize: 14, fontWeight: "600" }}>
            {CATEGORY_NAMES[value]}
          </Text>
        </View>
        <ChevronDown size={18} color={muted} />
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
              maxHeight: "60%",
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
              Category
            </Text>
            <ScrollView>
              {ORDER.map((cat) => {
                const c = CATEGORY_COLORS[cat];
                const selected = cat === value;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      onChange(cat);
                      setOpen(false);
                    }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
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
                    <View
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: c,
                      }}
                    />
                    <Text
                      style={{
                        color: labelColor,
                        fontSize: 15,
                        fontWeight: selected ? "700" : "500",
                      }}
                    >
                      {CATEGORY_NAMES[cat]}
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
