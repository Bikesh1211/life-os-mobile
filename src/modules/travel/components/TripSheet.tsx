import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { Calendar as CalendarIcon } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { EditorSheet, useEditorTheme, type EditorApi } from "@/core/ui/EditorSheet";
import { Field, TextField } from "@/core/ui/Field";

import type { Trip, TripVisibleStatus } from "../types";
import { StatusPicker } from "./StatusPicker";

type TripFormValues = {
  title: string;
  destination: string;
  country: string;
  startDate: string | null;
  endDate: string | null;
  status: TripVisibleStatus;
};

function defaultValues(initial: unknown): TripFormValues {
  const trip = initial as Trip | null;
  if (trip) {
    return {
      title: trip.title,
      destination: trip.destination,
      country: trip.country ?? "",
      startDate: trip.startDate,
      endDate: trip.endDate,
      status:
        trip.status === "cancelled"
          ? "planning"
          : (trip.status as TripVisibleStatus),
    };
  }
  return {
    title: "",
    destination: "",
    country: "",
    startDate: null,
    endDate: null,
    status: "planning",
  };
}

function validate(values: TripFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = "Title is required";
  if (!values.destination.trim()) errors.destination = "Destination is required";
  return errors;
}

type TripSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: Trip | null;
  onSubmit: (values: TripFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function TripSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: TripSheetProps) {
  const isEditing = initial !== null;
  return (
    <EditorSheet
      visible={visible}
      onClose={onClose}
      initial={initial}
      defaultValues={defaultValues}
      validate={validate}
      title={isEditing ? "Edit Trip" : "New Trip"}
      submitLabel={isEditing ? "Save Changes" : "Create Trip"}
      submitting={submitting}
      onSubmit={onSubmit}
    >
      {(api) => <TripFields {...api} />}
    </EditorSheet>
  );
}

type TripFieldsProps = EditorApi<TripFormValues>;

function TripFields({ values, setValues, errors, setError }: TripFieldsProps) {
  const theme = useEditorTheme();
  const [pickerTarget, setPickerTarget] = useState<"start" | "end" | null>(null);

  const openPicker = (target: "start" | "end") => {
    setPickerTarget(target);
  };

  return (
    <>
      <Field label="Title" required error={errors.title}>
        <TextField
          accessibilityLabel="Trip title"
          value={values.title}
          onChangeText={(t) => {
            setValues((v) => ({ ...v, title: t }));
            if (errors.title) setError("title", null);
          }}
          placeholder="e.g. Summer in Tokyo"
          autoFocus
          returnKeyType="next"
          inputStyle="title"
          error={errors.title}
        />
      </Field>

      <Field label="Destination" required error={errors.destination}>
        <TextField
          accessibilityLabel="Destination"
          value={values.destination}
          onChangeText={(t) => {
            setValues((v) => ({ ...v, destination: t }));
            if (errors.destination) setError("destination", null);
          }}
          placeholder="e.g. Tokyo"
          returnKeyType="next"
          error={errors.destination}
        />
      </Field>

      <Field label="Country">
        <TextField
          accessibilityLabel="Country"
          value={values.country}
          onChangeText={(t) => setValues((v) => ({ ...v, country: t }))}
          placeholder="e.g. Japan"
          returnKeyType="next"
        />
      </Field>

      <Field label="Status">
        <StatusPicker
          value={values.status}
          onChange={(status) => setValues((v) => ({ ...v, status }))}
        />
      </Field>

      <Field label="Dates">
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pick start date"
            onPress={() => openPicker("start")}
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
            <Text
              style={{ fontSize: 14, color: values.startDate ? theme.fg : theme.muted }}
            >
              {values.startDate
                ? dayjs(values.startDate).format("MMM D, YYYY")
                : "Start"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pick end date"
            onPress={() => openPicker("end")}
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
            <Text
              style={{ fontSize: 14, color: values.endDate ? theme.fg : theme.muted }}
            >
              {values.endDate ? dayjs(values.endDate).format("MMM D, YYYY") : "End"}
            </Text>
          </Pressable>
        </View>
        {pickerTarget ? (
          <DateTimePicker
            value={
              pickerTarget === "start"
                ? values.startDate
                  ? new Date(values.startDate)
                  : new Date()
                : values.endDate
                  ? new Date(values.endDate)
                  : values.startDate
                    ? new Date(values.startDate)
                    : new Date()
            }
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={(_e, selected) => {
              if (Platform.OS !== "ios") setPickerTarget(null);
              if (selected) {
                setValues((v) => ({
                  ...v,
                  ...(pickerTarget === "start"
                    ? { startDate: selected.toISOString() }
                    : { endDate: selected.toISOString() }),
                }));
              }
            }}
          />
        ) : null}
      </Field>
    </>
  );
}