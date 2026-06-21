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

function defaultValues(initial: Trip | null): TripFormValues {
  if (initial) {
    return {
      title: initial.title,
      destination: initial.destination,
      country: initial.country ?? "",
      startDate: initial.startDate,
      endDate: initial.endDate,
      status:
        initial.status === "cancelled"
          ? "planning"
          : (initial.status as TripVisibleStatus),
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

type TripSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: Trip | null;
  onSubmit: (values: TripFormValues) => Promise<void> | void;
  submitting: boolean;
};

type PickerTarget = "start" | "end" | null;

export function TripSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: TripSheetProps) {
  const [values, setValues] = useState<TripFormValues>(() => defaultValues(initial));
  const [titleError, setTitleError] = useState<string | null>(null);
  const [destinationError, setDestinationError] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);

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
    const destinationEmpty = !values.destination.trim();
    if (titleEmpty) setTitleError("Title is required");
    if (destinationEmpty) setDestinationError("Destination is required");
    if (titleEmpty || destinationEmpty) return;
    setTitleError(null);
    setDestinationError(null);
    await onSubmit(values);
  };

  const openPicker = (target: "start" | "end") => {
    if (Platform.OS !== "ios") setPickerTarget(target);
    else setPickerTarget(target);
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
                {initial ? "Edit Trip" : "New Trip"}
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
                  accessibilityLabel="Trip title"
                  value={values.title}
                  onChangeText={(t: string) => {
                    setValues((v: TripFormValues) => ({ ...v, title: t }));
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="e.g. Summer in Tokyo"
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
                  Destination *
                </Text>
                <TextInput
                  accessibilityLabel="Destination"
                  value={values.destination}
                  onChangeText={(t: string) => {
                    setValues((v: TripFormValues) => ({ ...v, destination: t }));
                    if (destinationError) setDestinationError(null);
                  }}
                  placeholder="e.g. Tokyo"
                  placeholderTextColor={muted}
                  style={{
                    color: fg,
                    fontSize: 15,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: destinationError ? errorColor : fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                  returnKeyType="next"
                />
                {destinationError ? (
                  <Text style={{ fontSize: 12, color: errorColor }}>
                    {destinationError}
                  </Text>
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Country
                </Text>
                <TextInput
                  accessibilityLabel="Country"
                  value={values.country}
                  onChangeText={(t: string) =>
                    setValues((v: TripFormValues) => ({ ...v, country: t }))
                  }
                  placeholder="e.g. Japan"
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
                  Status
                </Text>
                <StatusPicker
                  value={values.status}
                  onChange={(status) =>
                    setValues((v: TripFormValues) => ({ ...v, status }))
                  }
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Dates
                </Text>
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
                      backgroundColor: fieldBg,
                      borderWidth: 1,
                      borderColor: fieldBorder,
                    }}
                  >
                    <CalendarIcon size={16} color={muted} />
                    <Text style={{ fontSize: 14, color: values.startDate ? fg : muted }}>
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
                      backgroundColor: fieldBg,
                      borderWidth: 1,
                      borderColor: fieldBorder,
                    }}
                  >
                    <CalendarIcon size={16} color={muted} />
                    <Text style={{ fontSize: 14, color: values.endDate ? fg : muted }}>
                      {values.endDate
                        ? dayjs(values.endDate).format("MMM D, YYYY")
                        : "End"}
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
                        setValues((v: TripFormValues) => ({
                          ...v,
                          ...(pickerTarget === "start"
                            ? { startDate: selected.toISOString() }
                            : { endDate: selected.toISOString() }),
                        }));
                      }
                    }}
                  />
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
                    backgroundColor: "#3b82f6",
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700" }}>
                    {submitting
                      ? "Saving…"
                      : initial
                        ? "Save Changes"
                        : "Create Trip"}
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
