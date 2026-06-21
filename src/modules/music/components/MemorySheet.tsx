import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { Calendar as CalendarIcon, X } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import type { MusicMemory } from "../types";

type MemoryFormValues = {
  title: string;
  contextText: string;
  mood: string;
  memoryDate: string | null;
};

function defaultValues(initial: MusicMemory | null): MemoryFormValues {
  if (initial) {
    return {
      title: initial.title ?? "",
      contextText: initial.contextText,
      mood: initial.mood ?? "",
      memoryDate: initial.memoryDate,
    };
  }
  return {
    title: "",
    contextText: "",
    mood: "",
    memoryDate: null,
  };
}

type MemorySheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: MusicMemory | null;
  onSubmit: (values: MemoryFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function MemorySheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: MemorySheetProps) {
  const [values, setValues] = useState<MemoryFormValues>(() =>
    defaultValues(initial),
  );
  const [contextError, setContextError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const errorColor = "#ef4444";

  const handleSubmit = async () => {
    if (!values.contextText.trim()) {
      setContextError("Context is required");
      return;
    }
    setContextError(null);
    await onSubmit(values);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable accessibilityLabel="Dismiss" onPress={onClose} style={{ flex: 1 }} />
          <View
            style={{
              backgroundColor: cardBg,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingTop: 8,
              maxHeight: "92%",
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 20,
                paddingVertical: 8,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: "700", color: fg }}>
                {initial ? "Edit Memory" : "New Memory"}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={onClose}
                hitSlop={8}
                style={{
                  padding: 6,
                  borderRadius: 999,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.04)",
                }}
              >
                <X size={18} color={muted} />
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingBottom: 24,
                gap: 14,
              }}
            >
              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Title
                </Text>
                <TextInput
                  accessibilityLabel="Title"
                  value={values.title}
                  onChangeText={(t: string) =>
                    setValues((v: MemoryFormValues) => ({ ...v, title: t }))
                  }
                  placeholder="e.g. First time hearing Dark Side"
                  placeholderTextColor={muted}
                  style={{
                    color: fg,
                    fontSize: 15,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                  returnKeyType="next"
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Mood
                </Text>
                <TextInput
                  accessibilityLabel="Mood"
                  value={values.mood}
                  onChangeText={(t: string) =>
                    setValues((v: MemoryFormValues) => ({ ...v, mood: t }))
                  }
                  placeholder="e.g. nostalgic, energized, melancholy"
                  placeholderTextColor={muted}
                  style={{
                    color: fg,
                    fontSize: 14,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  When
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Pick memory date"
                    onPress={() => setPickerOpen(true)}
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      borderRadius: 10,
                      backgroundColor: fieldBg,
                      borderWidth: 1,
                      borderColor: fieldBorder,
                    }}
                  >
                    <CalendarIcon size={16} color={muted} />
                    <Text style={{ fontSize: 14, color: values.memoryDate ? fg : muted }}>
                      {values.memoryDate
                        ? dayjs(values.memoryDate).format("MMM D, YYYY")
                        : "Tap to pick a date"}
                    </Text>
                  </Pressable>
                  {values.memoryDate ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear memory date"
                      onPress={() =>
                        setValues((v: MemoryFormValues) => ({ ...v, memoryDate: null }))
                      }
                      hitSlop={6}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        borderRadius: 10,
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.06)"
                          : "rgba(0,0,0,0.05)",
                      }}
                    >
                      <X size={16} color={muted} />
                    </Pressable>
                  ) : null}
                </View>
                {pickerOpen ? (
                  <DateTimePicker
                    value={
                      values.memoryDate
                        ? new Date(values.memoryDate)
                        : new Date()
                    }
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    onChange={(_e, selected) => {
                      if (Platform.OS !== "ios") setPickerOpen(false);
                      if (selected) {
                        setValues((v: MemoryFormValues) => ({
                          ...v,
                          memoryDate: selected.toISOString(),
                        }));
                      }
                    }}
                  />
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Context *
                </Text>
                <TextInput
                  accessibilityLabel="Context"
                  value={values.contextText}
                  onChangeText={(t: string) => {
                    setValues((v: MemoryFormValues) => ({ ...v, contextText: t }));
                    if (contextError) setContextError(null);
                  }}
                  placeholder="What did this song mean to you? When did you hear it?"
                  placeholderTextColor={muted}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  style={{
                    color: fg,
                    fontSize: 14,
                    minHeight: 140,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: contextError ? errorColor : fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                />
                {contextError ? (
                  <Text style={{ fontSize: 12, color: errorColor }}>
                    {contextError}
                  </Text>
                ) : null}
              </View>

              <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(0,0,0,0.05)",
                  }}
                >
                  <Text style={{ color: fg, fontSize: 14, fontWeight: "600" }}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleSubmit}
                  disabled={submitting}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: "#a855f7",
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700" }}>
                    {submitting
                      ? "Saving…"
                      : initial
                        ? "Save Changes"
                        : "Create Memory"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
