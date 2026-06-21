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

import type { Task, TaskPriority, TaskVisibleStatus } from "../types";
import { PriorityPicker } from "./PriorityPicker";
import { StatusPicker } from "./StatusPicker";

type TaskFormValues = {
  title: string;
  description: string;
  status: TaskVisibleStatus;
  priority: TaskPriority;
  dueDate: string | null;
};

function defaultValues(initial: Task | null): TaskFormValues {
  if (initial) {
    return {
      title: initial.title,
      description: initial.description ?? "",
      status:
        initial.status === "cancelled" || initial.status === "archived"
          ? "todo"
          : initial.status,
      priority: initial.priority,
      dueDate: initial.dueDate,
    };
  }
  return {
    title: "",
    description: "",
    status: "todo",
    priority: "p3",
    dueDate: null,
  };
}

type TaskSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: Task | null;
  onSubmit: (values: TaskFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function TaskSheet({ visible, onClose, initial, onSubmit, submitting }: TaskSheetProps) {
  const [values, setValues] = useState<TaskFormValues>(() => defaultValues(initial));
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
                {initial ? "Edit Task" : "New Task"}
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
                  accessibilityLabel="Task title"
                  value={values.title}
                  onChangeText={(t: string) => {
                    setValues((v: TaskFormValues) => ({ ...v, title: t }));
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="What needs to be done?"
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
                  <Text style={{ fontSize: 12, color: errorColor }}>{titleError}</Text>
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Status
                </Text>
                <StatusPicker
                  value={values.status}
                  onChange={(status: TaskVisibleStatus) =>
                    setValues((v: TaskFormValues) => ({ ...v, status }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Priority
                </Text>
                <PriorityPicker
                  value={values.priority}
                  onChange={(priority: TaskPriority) =>
                    setValues((v: TaskFormValues) => ({ ...v, priority }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Due Date
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Pick due date"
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
                    <Text style={{ fontSize: 14, color: values.dueDate ? fg : muted }}>
                      {values.dueDate
                        ? dayjs(values.dueDate).format("MMM D, YYYY")
                        : "No due date"}
                    </Text>
                  </Pressable>
                  {values.dueDate ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear due date"
                      onPress={() =>
                        setValues((v: TaskFormValues) => ({ ...v, dueDate: null }))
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
                    value={values.dueDate ? new Date(values.dueDate) : new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    onChange={(_e, selected) => {
                      if (Platform.OS !== "ios") setPickerOpen(false);
                      if (selected) {
                        setValues((v: TaskFormValues) => ({
                          ...v,
                          dueDate: selected.toISOString(),
                        }));
                      }
                    }}
                  />
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Description
                </Text>
                <TextInput
                  accessibilityLabel="Task description"
                  value={values.description}
                  onChangeText={(t: string) =>
                    setValues((v: TaskFormValues) => ({ ...v, description: t }))
                  }
                  placeholder="Add details (optional)"
                  placeholderTextColor={muted}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={{
                    color: fg,
                    fontSize: 14,
                    minHeight: 100,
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
                        : "Create Task"}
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
