import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { Calendar as CalendarIcon } from "lucide-react-native";
import { useState } from "react";
import {
  Platform,
  Pressable,
  Switch,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import {
  IMPORTANCE_NAMES,
  PRESET_COLORS,
  RECURRENCE_NAMES,
} from "../constants";
import type {
  CreateTimelineEventInput,
  TimelineCategory,
  TimelineEventWithDuration,
  TimelineImportance,
  TimelineRecurrence,
} from "../types";
import { CategorySelect } from "./CategorySelect";
import { ColorPicker } from "./ColorPicker";
import { IconPicker } from "./IconPicker";
import { ImportanceSegmented } from "./ImportanceSegmented";
import { RecurrenceSelect } from "./RecurrenceSelect";

const LABEL_LIGHT = "#111827";
const LABEL_DARK = "#ffffff";
const MUTED_LIGHT = "#6b7280";
const MUTED_DARK = "#9ca3af";
const FIELD_BG_LIGHT = "#f3f4f6";
const FIELD_BG_DARK = "rgba(255,255,255,0.06)";
const ERROR_COLOR = "#ef4444";

export type EventFormValues = {
  title: string;
  description: string;
  eventDate: Date;
  category: TimelineCategory;
  importance: TimelineImportance;
  recurrence: TimelineRecurrence;
  color: string;
  icon: string;
  isPinned: boolean;
};

function defaultValues(
  initial: TimelineEventWithDuration | null,
): EventFormValues {
  if (initial) {
    return {
      title: initial.title,
      description: initial.description ?? "",
      eventDate: new Date(initial.eventDate),
      category: initial.category,
      importance: initial.importance,
      recurrence: initial.recurrence,
      color: initial.color ?? PRESET_COLORS[0],
      icon: initial.icon ?? "IconStar",
      isPinned: initial.isPinned,
    };
  }
  return {
    title: "",
    description: "",
    eventDate: new Date(),
    category: "personal",
    importance: "medium",
    recurrence: "none",
    color: PRESET_COLORS[0],
    icon: "IconStar",
    isPinned: false,
  };
}

export function valuesToInput(values: EventFormValues): CreateTimelineEventInput {
  return {
    title: values.title.trim(),
    description: values.description.trim() || undefined,
    eventDate: values.eventDate.toISOString(),
    category: values.category,
    importance: values.importance,
    recurrence: values.recurrence,
    color: values.color,
    icon: values.icon,
    isPinned: values.isPinned,
  };
}

type EventFormProps = {
  initial: TimelineEventWithDuration | null;
  onSubmit: (input: CreateTimelineEventInput) => Promise<void> | void;
  onCancel: () => void;
  submitLabel: string;
  submitting: boolean;
};

export function EventForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
  submitting,
}: EventFormProps) {
  const [values, setValues] = useState<EventFormValues>(() =>
    defaultValues(initial),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const labelColor = isDark ? LABEL_DARK : LABEL_LIGHT;
  const mutedColor = isDark ? MUTED_DARK : MUTED_LIGHT;
  const fieldBg = isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT;
  const inputBg = isDark ? FIELD_BG_DARK : "#ffffff";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const handleSubmit = async () => {
    if (!values.title.trim()) {
      setTitleError("Title is required");
      return;
    }
    setTitleError(null);
    await onSubmit(valuesToInput(values));
  };

  return (
    <View style={{ gap: 14 }}>
      <Field label="Title" required labelColor={labelColor}>
        <TextInput
          accessibilityLabel="Title"
          value={values.title}
          onChangeText={(t) => {
            setValues((v) => ({ ...v, title: t }));
            if (titleError) setTitleError(null);
          }}
          placeholder="What happened?"
          placeholderTextColor={mutedColor}
          style={{
            color: labelColor,
            fontSize: 15,
            backgroundColor: inputBg,
            borderWidth: 1,
            borderColor: titleError ? ERROR_COLOR : inputBorder,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
          autoFocus
          returnKeyType="next"
        />
        {titleError ? (
          <Text style={{ fontSize: 12, color: ERROR_COLOR, marginTop: 4 }}>
            {titleError}
          </Text>
        ) : null}
      </Field>

      <Field label="Description" labelColor={labelColor}>
        <TextInput
          accessibilityLabel="Description"
          value={values.description}
          onChangeText={(t) =>
            setValues((v) => ({ ...v, description: t }))
          }
          placeholder="Add details..."
          placeholderTextColor={mutedColor}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={{
            color: labelColor,
            fontSize: 14,
            minHeight: 90,
            backgroundColor: inputBg,
            borderWidth: 1,
            borderColor: inputBorder,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        />
      </Field>

      <Field label="Event Date" required labelColor={labelColor}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pick event date"
          onPress={() => setPickerOpen(true)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: inputBg,
            borderWidth: 1,
            borderColor: inputBorder,
          }}
        >
          <CalendarIcon size={16} color={mutedColor} />
          <Text style={{ fontSize: 14, color: labelColor }}>
            {dayjs(values.eventDate).format("MMM D, YYYY")}
          </Text>
        </Pressable>
        {pickerOpen ? (
          <DateTimePicker
            value={values.eventDate}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={(_e, selected) => {
              if (Platform.OS !== "ios") setPickerOpen(false);
              if (selected) setValues((v) => ({ ...v, eventDate: selected }));
            }}
          />
        ) : null}
      </Field>

      <Field label="Category" labelColor={labelColor}>
        <CategorySelect
          value={values.category}
          onChange={(category) => setValues((v) => ({ ...v, category }))}
        />
      </Field>

      <Field label="Importance" labelColor={labelColor}>
        <ImportanceSegmented
          value={values.importance}
          onChange={(importance) =>
            setValues((v) => ({ ...v, importance }))
          }
        />
      </Field>

      <Field label="Recurrence" labelColor={labelColor}>
        <RecurrenceSelect
          value={values.recurrence}
          onChange={(recurrence) =>
            setValues((v) => ({ ...v, recurrence }))
          }
        />
      </Field>

      <Field label="Color" labelColor={labelColor}>
        <ColorPicker
          value={values.color}
          onChange={(color) => setValues((v) => ({ ...v, color }))}
        />
      </Field>

      <Field label="Icon" labelColor={labelColor}>
        <IconPicker
          value={values.icon}
          onChange={(icon) => setValues((v) => ({ ...v, icon }))}
        />
      </Field>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 4,
        }}
      >
        <Text style={{ fontSize: 14, color: labelColor, fontWeight: "500" }}>
          Pin this event
        </Text>
        <Switch
          accessibilityLabel="Pin this event"
          value={values.isPinned}
          onValueChange={(v) => setValues((s) => ({ ...s, isPinned: v }))}
        />
      </View>

      <View
        style={{
          flexDirection: "row",
          gap: 10,
          marginTop: 8,
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={{
            flex: 1,
            paddingVertical: 12,
            borderRadius: 10,
            alignItems: "center",
            backgroundColor: fieldBg,
          }}
        >
          <Text style={{ color: labelColor, fontSize: 14, fontWeight: "600" }}>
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
            {submitting ? "Saving…" : submitLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Field({
  label,
  required,
  children,
  labelColor,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  labelColor: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text
        style={{
          fontSize: 12,
          fontWeight: "600",
          color: labelColor,
        }}
      >
        {label}
        {required ? " *" : ""}
      </Text>
      {children}
    </View>
  );
}

export const _FormLabels = {
  IMPORTANCE_NAMES,
  RECURRENCE_NAMES,
};
