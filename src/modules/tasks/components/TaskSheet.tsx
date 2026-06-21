import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { Calendar as CalendarIcon, X } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { EditorSheet, useEditorTheme, type EditorApi } from "@/core/ui/EditorSheet";
import { Field, TextField } from "@/core/ui/Field";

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

function defaultValues(initial: unknown): TaskFormValues {
  const task = initial as Task | null;
  if (task) {
    return {
      title: task.title,
      description: task.description ?? "",
      status:
        task.status === "cancelled" || task.status === "archived"
          ? "todo"
          : task.status,
      priority: task.priority,
      dueDate: task.dueDate,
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

function validate(values: TaskFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = "Title is required";
  return errors;
}

type TaskSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: Task | null;
  onSubmit: (values: TaskFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function TaskSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: TaskSheetProps) {
  const isEditing = initial !== null;
  return (
    <EditorSheet
      visible={visible}
      onClose={onClose}
      initial={initial}
      defaultValues={defaultValues}
      validate={validate}
      title={isEditing ? "Edit Task" : "New Task"}
      submitLabel={isEditing ? "Save Changes" : "Create Task"}
      submitting={submitting}
      onSubmit={onSubmit}
    >
      {({ values, setValues, errors, setError }) => (
        <TaskFields
          values={values}
          setValues={setValues}
          errors={errors}
          setError={setError}
        />
      )}
    </EditorSheet>
  );
}

type TaskFieldsProps = EditorApi<TaskFormValues>;

function TaskFields({ values, setValues, errors, setError }: TaskFieldsProps) {
  const theme = useEditorTheme();
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <>
      <Field label="Title" required error={errors.title}>
        <TextField
          accessibilityLabel="Task title"
          value={values.title}
          onChangeText={(t) => {
            setValues((v) => ({ ...v, title: t }));
            if (errors.title) setError("title", null);
          }}
          placeholder="What needs to be done?"
          autoFocus
          returnKeyType="next"
          inputStyle="title"
          error={errors.title}
        />
      </Field>

      <Field label="Status">
        <StatusPicker
          value={values.status}
          onChange={(status: TaskVisibleStatus) =>
            setValues((v) => ({ ...v, status }))
          }
        />
      </Field>

      <Field label="Priority">
        <PriorityPicker
          value={values.priority}
          onChange={(priority: TaskPriority) =>
            setValues((v) => ({ ...v, priority }))
          }
        />
      </Field>

      <Field label="Due Date">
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
              backgroundColor: theme.fieldBg,
              borderWidth: 1,
              borderColor: theme.fieldBorder,
            }}
          >
            <CalendarIcon size={16} color={theme.muted} />
            <Text style={{ fontSize: 14, color: values.dueDate ? theme.fg : theme.muted }}>
              {values.dueDate
                ? dayjs(values.dueDate).format("MMM D, YYYY")
                : "No due date"}
            </Text>
          </Pressable>
          {values.dueDate ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear due date"
              onPress={() => setValues((v) => ({ ...v, dueDate: null }))}
              hitSlop={6}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: theme.cancelBg,
              }}
            >
              <X size={16} color={theme.muted} />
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
                setValues((v) => ({ ...v, dueDate: selected.toISOString() }));
              }
            }}
          />
        ) : null}
      </Field>

      <Field label="Description">
        <TextField
          accessibilityLabel="Task description"
          value={values.description}
          onChangeText={(t) => setValues((v) => ({ ...v, description: t }))}
          placeholder="Add details (optional)"
          multiline
          numberOfLines={4}
        />
      </Field>
    </>
  );
}