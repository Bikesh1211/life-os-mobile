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

import type { Difficulty, KnowledgeEntry } from "../types";
import { DifficultyPicker } from "./DifficultyPicker";

type KnowledgeFormValues = {
  title: string;
  subject: string;
  dateLearned: string;
  summary: string;
  detailedNotes: string;
  difficultyLevel: Difficulty;
};

function defaultValues(initial: KnowledgeEntry | null): KnowledgeFormValues {
  if (initial) {
    return {
      title: initial.title,
      subject: initial.subject,
      dateLearned: initial.dateLearned,
      summary: initial.summary ?? "",
      detailedNotes: initial.detailedNotes ?? "",
      difficultyLevel: initial.difficultyLevel,
    };
  }
  return {
    title: "",
    subject: "",
    dateLearned: new Date().toISOString(),
    summary: "",
    detailedNotes: "",
    difficultyLevel: "beginner",
  };
}

type KnowledgeSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: KnowledgeEntry | null;
  onSubmit: (values: KnowledgeFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function KnowledgeSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: KnowledgeSheetProps) {
  const [values, setValues] = useState<KnowledgeFormValues>(() =>
    defaultValues(initial),
  );
  const [titleError, setTitleError] = useState<string | null>(null);
  const [subjectError, setSubjectError] = useState<string | null>(null);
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
    const titleEmpty = !values.title.trim();
    const subjectEmpty = !values.subject.trim();
    if (titleEmpty) setTitleError("Title is required");
    if (subjectEmpty) setSubjectError("Subject is required");
    if (titleEmpty || subjectEmpty) return;
    setTitleError(null);
    setSubjectError(null);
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
                  accessibilityLabel="Title"
                  value={values.title}
                  onChangeText={(t: string) => {
                    setValues((v: KnowledgeFormValues) => ({ ...v, title: t }));
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="What did you learn?"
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
                  Subject *
                </Text>
                <TextInput
                  accessibilityLabel="Subject"
                  value={values.subject}
                  onChangeText={(t: string) => {
                    setValues((v: KnowledgeFormValues) => ({ ...v, subject: t }));
                    if (subjectError) setSubjectError(null);
                  }}
                  placeholder="e.g. Mathematics, React, History"
                  placeholderTextColor={muted}
                  style={{
                    color: fg,
                    fontSize: 15,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: subjectError ? errorColor : fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                  returnKeyType="next"
                />
                {subjectError ? (
                  <Text style={{ fontSize: 12, color: errorColor }}>
                    {subjectError}
                  </Text>
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Difficulty
                </Text>
                <DifficultyPicker
                  value={values.difficultyLevel}
                  onChange={(difficultyLevel) =>
                    setValues((v: KnowledgeFormValues) => ({ ...v, difficultyLevel }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Date Learned *
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick date learned"
                  onPress={() => setPickerOpen(true)}
                  style={{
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
                  <Text style={{ fontSize: 14, color: fg }}>
                    {dayjs(values.dateLearned).format("MMM D, YYYY")}
                  </Text>
                </Pressable>
                {pickerOpen ? (
                  <DateTimePicker
                    value={new Date(values.dateLearned)}
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    onChange={(_e, selected) => {
                      if (Platform.OS !== "ios") setPickerOpen(false);
                      if (selected) {
                        setValues((v: KnowledgeFormValues) => ({
                          ...v,
                          dateLearned: selected.toISOString(),
                        }));
                      }
                    }}
                  />
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Summary
                </Text>
                <TextInput
                  accessibilityLabel="Summary"
                  value={values.summary}
                  onChangeText={(t: string) =>
                    setValues((v: KnowledgeFormValues) => ({ ...v, summary: t }))
                  }
                  placeholder="A short description (optional)"
                  placeholderTextColor={muted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={{
                    color: fg,
                    fontSize: 14,
                    minHeight: 72,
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
                  Detailed Notes
                </Text>
                <TextInput
                  accessibilityLabel="Detailed notes"
                  value={values.detailedNotes}
                  onChangeText={(t: string) =>
                    setValues((v: KnowledgeFormValues) => ({ ...v, detailedNotes: t }))
                  }
                  placeholder="Deeper notes (optional)"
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
