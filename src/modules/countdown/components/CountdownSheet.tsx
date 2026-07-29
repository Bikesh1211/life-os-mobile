import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { CalendarDays, Clock, Heart } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { EditorSheet, useEditorTheme } from "@/core/ui/EditorSheet";
import { Field, TextField } from "@/core/ui/Field";

import { RECURRENCE_NAMES } from "../constants";
import type {
  CountdownEvent,
  CountdownFormValues,
  CountdownRecurrence,
} from "../types";
import { timeFromIso } from "../utils";
import { CategoryPicker } from "./CategoryPicker";

function defaultValues(initial: unknown): CountdownFormValues {
  const event = initial as CountdownEvent | null;
  if (event) {
    return {
      title: event.title,
      description: event.description ?? "",
      category: event.category,
      eventDate: event.eventDate,
      eventTime: event.eventTime ?? timeFromIso(event.eventDate),
      location: event.location ?? "",
      organizer: event.organizer ?? "",
      notes: event.notes ?? "",
      recurrence: event.recurrence,
      isFavorited: event.isFavorited,
    };
  }
  const start = dayjs().add(7, "day").startOf("hour");
  return {
    title: "",
    description: "",
    category: "personal",
    eventDate: start.toISOString(),
    eventTime: start.format("HH:mm"),
    location: "",
    organizer: "",
    notes: "",
    recurrence: "none",
    isFavorited: false,
  };
}

function validate(values: CountdownFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = "Title is required";
  if (!dayjs(values.eventDate).isValid()) errors.eventDate = "Pick a valid date";
  return errors;
}

type CountdownSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: CountdownEvent | null;
  onSubmit: (values: CountdownFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function CountdownSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: CountdownSheetProps) {
  return (
    <EditorSheet<CountdownFormValues>
      visible={visible}
      onClose={onClose}
      initial={initial}
      defaultValues={defaultValues}
      validate={validate}
      title={initial ? "Edit Countdown" : "New Countdown"}
      submitLabel={initial ? "Save Changes" : "Create Event"}
      submitting={submitting}
      onSubmit={onSubmit}
    >
      {({ values, setValues, errors, setError }) => (
        <CountdownFormBody
          values={values}
          setValues={setValues}
          errors={errors}
          setError={setError}
        />
      )}
    </EditorSheet>
  );
}

type FormBodyProps = {
  values: CountdownFormValues;
  setValues: (updater: (prev: CountdownFormValues) => CountdownFormValues) => void;
  errors: Record<string, string>;
  setError: (field: string, message: string | null) => void;
};

function CountdownFormBody({
  values,
  setValues,
  errors,
  setError,
}: FormBodyProps) {
  const theme = useEditorTheme();
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const timeAsDate = () => {
    const [hours, minutes] = (values.eventTime || "09:00").split(":").map(Number);
    return dayjs(values.eventDate)
      .hour(Number.isNaN(hours) ? 9 : hours)
      .minute(Number.isNaN(minutes) ? 0 : minutes)
      .toDate();
  };

  const pickerRow = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    backgroundColor: theme.fieldBg,
    borderWidth: 1,
    borderColor: theme.fieldBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  };

  return (
    <>
      <Field label="Title" required error={errors.title}>
        <TextField
          accessibilityLabel="Countdown title"
          value={values.title}
          onChangeText={(t) => {
            setValues((v) => ({ ...v, title: t }));
            if (errors.title) setError("title", null);
          }}
          placeholder="e.g. Flight to Tokyo"
          error={errors.title}
          inputStyle="title"
          autoFocus
          returnKeyType="next"
        />
      </Field>

      <Field label="Category">
        <CategoryPicker
          value={values.category}
          onChange={(category) => setValues((v) => ({ ...v, category }))}
        />
      </Field>

      <Field label="Date" required error={errors.eventDate}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pick event date"
          onPress={() => setDatePickerOpen(true)}
          style={pickerRow}
        >
          <CalendarDays size={16} color={theme.muted} />
          <Text style={{ flex: 1, fontSize: 14, color: theme.fg, fontWeight: "600" }}>
            {dayjs(values.eventDate).format("ddd, MMM D, YYYY")}
          </Text>
        </Pressable>
        {datePickerOpen ? (
          <DateTimePicker
            value={dayjs(values.eventDate).toDate()}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={(_event: unknown, date?: Date) => {
              setDatePickerOpen(Platform.OS === "ios");
              if (date) {
                setValues((v) => ({ ...v, eventDate: date.toISOString() }));
                if (errors.eventDate) setError("eventDate", null);
              }
            }}
          />
        ) : null}
      </Field>

      <Field label="Time">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pick event time"
          onPress={() => setTimePickerOpen(true)}
          style={pickerRow}
        >
          <Clock size={16} color={theme.muted} />
          <Text
            style={{ flex: 1, fontSize: 14, color: theme.fg, fontWeight: "600" }}
          >
            {values.eventTime || "09:00"}
          </Text>
        </Pressable>
        {timePickerOpen ? (
          <DateTimePicker
            value={timeAsDate()}
            mode="time"
            is24Hour
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_event: unknown, date?: Date) => {
              setTimePickerOpen(Platform.OS === "ios");
              if (date) {
                setValues((v) => ({
                  ...v,
                  eventTime: dayjs(date).format("HH:mm"),
                }));
              }
            }}
          />
        ) : null}
      </Field>

      <Field label="Repeats">
        <View style={{ flexDirection: "row", gap: 6 }}>
          {(Object.keys(RECURRENCE_NAMES) as CountdownRecurrence[]).map((r) => {
            const selected = values.recurrence === r;
            return (
              <Pressable
                key={r}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={RECURRENCE_NAMES[r]}
                onPress={() => setValues((v) => ({ ...v, recurrence: r }))}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: selected
                    ? `${theme.primary}22`
                    : theme.cancelBg,
                  borderWidth: 1,
                  borderColor: selected ? theme.primary : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: selected ? "700" : "500",
                    color: selected ? theme.primary : theme.fg,
                  }}
                >
                  {RECURRENCE_NAMES[r]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Field>

      <Field label="Location">
        <TextField
          accessibilityLabel="Location"
          value={values.location}
          onChangeText={(t) => setValues((v) => ({ ...v, location: t }))}
          placeholder="Where is it? (optional)"
          returnKeyType="next"
        />
      </Field>

      <Field label="Organizer">
        <TextField
          accessibilityLabel="Organizer"
          value={values.organizer}
          onChangeText={(t) => setValues((v) => ({ ...v, organizer: t }))}
          placeholder="Who is hosting? (optional)"
          returnKeyType="next"
        />
      </Field>

      <Field label="Description">
        <TextField
          accessibilityLabel="Description"
          value={values.description}
          onChangeText={(t) => setValues((v) => ({ ...v, description: t }))}
          placeholder="What is this about? (optional)"
          multiline
          numberOfLines={3}
        />
      </Field>

      <Field label="Notes">
        <TextField
          accessibilityLabel="Notes"
          value={values.notes}
          onChangeText={(t) => setValues((v) => ({ ...v, notes: t }))}
          placeholder="Anything to remember (optional)"
          multiline
          numberOfLines={4}
        />
      </Field>

      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: values.isFavorited }}
        accessibilityLabel="Mark as favorite"
        onPress={() =>
          setValues((v) => ({ ...v, isFavorited: !v.isFavorited }))
        }
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 12,
          borderRadius: 10,
          backgroundColor: theme.cancelBg,
        }}
      >
        <Heart
          size={16}
          color={values.isFavorited ? "#f43f5e" : theme.muted}
          fill={values.isFavorited ? "#f43f5e" : "transparent"}
          strokeWidth={2.25}
        />
        <Text style={{ flex: 1, fontSize: 14, fontWeight: "600", color: theme.fg }}>
          Favorite
        </Text>
        <Text style={{ fontSize: 13, color: theme.muted }}>
          {values.isFavorited ? "On" : "Off"}
        </Text>
      </Pressable>
    </>
  );
}
