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

import type { Goal, GoalCategory, GoalStatus, GoalType } from "../types";
import { CategoryPicker } from "./CategoryPicker";
import { ProgressSlider } from "./ProgressSlider";
import { StatusPicker } from "./StatusPicker";
import { TypePicker } from "./TypePicker";

export type GoalFormValues = {
  title: string;
  description: string;
  type: GoalType;
  status: GoalStatus;
  progress: number;
  category: GoalCategory | null;
  deadline: string | null;
};

function defaultValues(initial: Goal | null): GoalFormValues {
  if (initial) {
    return {
      title: initial.title,
      description: initial.description ?? "",
      type: initial.type,
      status: initial.status,
      progress: initial.progress,
      category: initial.category,
      deadline: initial.deadline,
    };
  }
  return {
    title: "",
    description: "",
    type: "short-term",
    status: "draft",
    progress: 0,
    category: null,
    deadline: null,
  };
}

type GoalSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: Goal | null;
  onSubmit: (values: GoalFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function GoalSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: GoalSheetProps) {
  const [values, setValues] = useState<GoalFormValues>(() =>
    defaultValues(initial),
  );
  const [titleError, setTitleError] = useState<string | null>(null);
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
          <Pressable
            accessibilityLabel="Dismiss"
            onPress={onClose}
            style={{ flex: 1 }}
          />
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
                {initial ? "Edit Goal" : "New Goal"}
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
                  accessibilityLabel="Goal title"
                  value={values.title}
                  onChangeText={(t: string) => {
                    setValues((v: GoalFormValues) => ({ ...v, title: t }));
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="e.g. Run a half marathon"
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
                  Description
                </Text>
                <TextInput
                  accessibilityLabel="Description"
                  value={values.description}
                  onChangeText={(t: string) =>
                    setValues((v: GoalFormValues) => ({
                      ...v,
                      description: t,
                    }))
                  }
                  placeholder="Why this goal matters (optional)"
                  placeholderTextColor={muted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={{
                    color: fg,
                    fontSize: 14,
                    minHeight: 80,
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
                  Type
                </Text>
                <TypePicker
                  value={values.type}
                  onChange={(type) =>
                    setValues((v: GoalFormValues) => ({ ...v, type }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Status
                </Text>
                <StatusPicker
                  value={values.status}
                  onChange={(status) =>
                    setValues((v: GoalFormValues) => ({ ...v, status }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <ProgressSlider
                  value={values.progress}
                  onChange={(progress) =>
                    setValues((v: GoalFormValues) => ({ ...v, progress }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Category
                </Text>
                <CategoryPicker
                  value={values.category}
                  onChange={(category) =>
                    setValues((v: GoalFormValues) => ({ ...v, category }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Deadline
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick deadline"
                  onPress={() => setPickerOpen(true)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                >
                  <CalendarIcon size={16} color={muted} />
                  <Text
                    numberOfLines={1}
                    style={{
                      flex: 1,
                      fontSize: 14,
                      color: values.deadline ? fg : muted,
                      fontWeight: values.deadline ? "600" : "400",
                    }}
                  >
                    {values.deadline
                      ? dayjs(values.deadline).format("MMM D, YYYY")
                      : "No deadline"}
                  </Text>
                  {values.deadline ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear deadline"
                      onPress={() =>
                        setValues((v: GoalFormValues) => ({
                          ...v,
                          deadline: null,
                        }))
                      }
                      hitSlop={6}
                      style={{ padding: 2 }}
                    >
                      <X size={14} color={muted} />
                    </Pressable>
                  ) : null}
                </Pressable>
                {pickerOpen ? (
                  <DateTimePicker
                    value={
                      values.deadline
                        ? dayjs(values.deadline).toDate()
                        : dayjs().add(7, "day").toDate()
                    }
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    onChange={(_event: unknown, date?: Date) => {
                      setPickerOpen(Platform.OS === "ios");
                      if (date) {
                        setValues((v: GoalFormValues) => ({
                          ...v,
                          deadline: dayjs(date).startOf("day").toISOString(),
                        }));
                      }
                    }}
                    minimumDate={dayjs().startOf("day").toDate()}
                  />
                ) : null}
              </View>
            </ScrollView>

            <View
              style={{
                flexDirection: "row",
                gap: 12,
                paddingHorizontal: 20,
                paddingTop: 12,
                paddingBottom: 24,
                borderTopWidth: 1,
                borderTopColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                onPress={onClose}
                disabled={submitting}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.04)",
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: "700", color: muted }}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save goal"
                onPress={handleSubmit}
                disabled={submitting}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: submitting
                    ? "rgba(59,130,246,0.30)"
                    : "#3b82f6",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: "#ffffff",
                    includeFontPadding: false,
                  }}
                >
                  {submitting ? "Saving…" : "Save"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
