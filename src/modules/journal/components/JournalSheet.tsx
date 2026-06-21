import { X } from "lucide-react-native";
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

import type { JournalEntry, Mood } from "../types";
import { MoodPicker } from "./MoodPicker";
import { ReflectionScorePicker } from "./ReflectionScorePicker";

type JournalFormValues = {
  title: string;
  content: string;
  mood: Mood | null;
  reflectionScore: number | null;
};

function defaultValues(initial: JournalEntry | null): JournalFormValues {
  if (initial) {
    return {
      title: initial.title,
      content: initial.content ?? "",
      mood: initial.mood,
      reflectionScore: initial.reflectionScore,
    };
  }
  return {
    title: "",
    content: "",
    mood: null,
    reflectionScore: null,
  };
}

type JournalSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: JournalEntry | null;
  onSubmit: (values: JournalFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function JournalSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: JournalSheetProps) {
  const [values, setValues] = useState<JournalFormValues>(() =>
    defaultValues(initial),
  );
  const [titleError, setTitleError] = useState<string | null>(null);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const errorColor = "#ef4444";

  const handleSubmit = async () => {
    if (!values.title.trim()) {
      setTitleError("Title is required");
      return;
    }
    setTitleError(null);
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
                {initial ? "Edit Entry" : "New Entry"}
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
                  Title *
                </Text>
                <TextInput
                  accessibilityLabel="Entry title"
                  value={values.title}
                  onChangeText={(t: string) => {
                    setValues((v: JournalFormValues) => ({ ...v, title: t }));
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="What happened today?"
                  placeholderTextColor={muted}
                  style={{
                    color: fg,
                    fontSize: 16,
                    fontWeight: "600",
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: titleError ? errorColor : fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                  autoFocus
                  returnKeyType="next"
                />
                {titleError ? (
                  <Text style={{ fontSize: 12, color: errorColor }}>
                    {titleError}
                  </Text>
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Mood
                </Text>
                <MoodPicker
                  value={values.mood}
                  onChange={(mood) =>
                    setValues((v: JournalFormValues) => ({ ...v, mood }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                    Reflection Score
                  </Text>
                  {values.reflectionScore != null ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear reflection score"
                      onPress={() =>
                        setValues((v: JournalFormValues) => ({
                          ...v,
                          reflectionScore: null,
                        }))
                      }
                      hitSlop={6}
                    >
                      <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
                        Clear
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <ReflectionScorePicker
                  value={values.reflectionScore}
                  onChange={(reflectionScore) =>
                    setValues((v: JournalFormValues) => ({ ...v, reflectionScore }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Content
                </Text>
                <TextInput
                  accessibilityLabel="Entry content"
                  value={values.content}
                  onChangeText={(t: string) =>
                    setValues((v: JournalFormValues) => ({ ...v, content: t }))
                  }
                  placeholder="Write your thoughts…"
                  placeholderTextColor={muted}
                  multiline
                  numberOfLines={8}
                  textAlignVertical="top"
                  style={{
                    color: fg,
                    fontSize: 14,
                    minHeight: 180,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                />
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
                    backgroundColor: "#3b82f6",
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700" }}>
                    {submitting
                      ? "Saving…"
                      : initial
                        ? "Save Changes"
                        : "Create Entry"}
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
