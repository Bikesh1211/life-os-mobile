import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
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

import { MEMORY_MOOD_COLORS, MEMORY_MOOD_NAMES } from "../constants";
import { MediaPickerSheet } from "./MediaPickerSheet";
import { MoviePoster } from "./MoviePoster";
import type { MemoryMood, MovieMedia, MovieMemory } from "../types";

export type MemoryFormValues = {
  title: string;
  contextText: string;
  mood: MemoryMood | null;
  watchDate: string | null;
  watchedWith: string;
  location: string;
  tags: string[];
};

function defaultValues(initial: MovieMemory | null): MemoryFormValues {
  if (initial) {
    return {
      title: initial.title ?? "",
      contextText: initial.contextText,
      mood: (initial.mood as MemoryMood | null) ?? null,
      watchDate: initial.watchDate,
      watchedWith: initial.watchedWith ?? "",
      location: initial.location ?? "",
      tags: initial.tags,
    };
  }
  return {
    title: "",
    contextText: "",
    mood: null,
    watchDate: null,
    watchedWith: "",
    location: "",
    tags: [],
  };
}

type MemorySheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: MovieMemory | null;
  onSubmit: (values: MemoryFormValues & { mediaId?: string }) => Promise<void> | void;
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
  const [pickedMedia, setPickedMedia] = useState<MovieMedia | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form when sheet opens or initial changes
      setValues(defaultValues(initial));
      setPickedMedia(null);
      setTagInput("");
      setTitleError(null);
    }
  }, [visible, initial]);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";
  const errorColor = "#ef4444";

  const handleSubmit = async () => {
    if (!values.contextText.trim()) {
      setTitleError("Add a description");
      return;
    }
    setTitleError(null);
    await onSubmit({
      ...values,
      mediaId: pickedMedia?.id ?? initial?.mediaId ?? undefined,
    });
  };

  const submit = (e: { preventDefault?: () => void }) => {
    e.preventDefault?.();
    void handleSubmit();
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
                  backgroundColor: muted,
                  opacity: 0.4,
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
                  backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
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
                gap: 12,
              }}
            >
              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Movie or show
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick a movie or show"
                  onPress={() => setPickerOpen(true)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: fieldBorder,
                    borderRadius: 10,
                    padding: 10,
                  }}
                >
                  {pickedMedia || initial?.mediaId ? (
                    <>
                      <MoviePoster
                        posterPath={pickedMedia?.posterPath ?? null}
                        title={pickedMedia?.title ?? "Current"}
                        size="sm"
                      />
                      <Text
                        numberOfLines={2}
                        style={{
                          flex: 1,
                          fontSize: 13,
                          fontWeight: "600",
                          color: fg,
                        }}
                      >
                        {pickedMedia?.title ?? "Linked to existing"}
                      </Text>
                    </>
                  ) : (
                    <Text style={{ fontSize: 13, color: muted }}>
                      Tap to search TMDB…
                    </Text>
                  )}
                </Pressable>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Title (optional)
                </Text>
                <TextInput
                  accessibilityLabel="Memory title"
                  value={values.title}
                  onChangeText={(t: string) => setValues((v) => ({ ...v, title: t }))}
                  placeholder="e.g. First watch with mom"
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
                  Description *
                </Text>
                <TextInput
                  accessibilityLabel="Memory description"
                  value={values.contextText}
                  onChangeText={(t: string) => {
                    setValues((v) => ({ ...v, contextText: t }));
                    if (titleError) setTitleError(null);
                  }}
                  placeholder="What made this watch special?"
                  placeholderTextColor={muted}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={{
                    color: fg,
                    fontSize: 14,
                    minHeight: 96,
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: titleError ? errorColor : fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                />
                {titleError ? (
                  <Text style={{ fontSize: 12, color: errorColor }}>{titleError}</Text>
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Mood
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                  {Object.keys(MEMORY_MOOD_NAMES).map((m) => {
                    const mood = m as MemoryMood;
                    const active = values.mood === mood;
                    const color = MEMORY_MOOD_COLORS[mood];
                    return (
                      <Pressable
                        key={mood}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() =>
                          setValues((v) => ({
                            ...v,
                            mood: active ? null : mood,
                          }))
                        }
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 999,
                          backgroundColor: active
                            ? isDark
                              ? `${color}33`
                              : `${color}22`
                            : isDark
                              ? "rgba(255,255,255,0.06)"
                              : "rgba(0,0,0,0.05)",
                          borderWidth: 1,
                          borderColor: active ? color : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "600",
                            color: active ? color : muted,
                          }}
                        >
                          {MEMORY_MOOD_NAMES[mood]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                    Watched with
                  </Text>
                  <TextInput
                    accessibilityLabel="Watched with"
                    value={values.watchedWith}
                    onChangeText={(t: string) =>
                      setValues((v) => ({ ...v, watchedWith: t }))
                    }
                    placeholder="Optional"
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
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                    Location
                  </Text>
                  <TextInput
                    accessibilityLabel="Location"
                    value={values.location}
                    onChangeText={(t: string) =>
                      setValues((v) => ({ ...v, location: t }))
                    }
                    placeholder="Optional"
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
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Watch date
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick watch date"
                  onPress={() => setDatePickerOpen(true)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: fieldBg,
                    borderWidth: 1,
                    borderColor: fieldBorder,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      color: values.watchDate ? fg : muted,
                      fontWeight: values.watchDate ? "600" : "400",
                    }}
                  >
                    {values.watchDate
                      ? dayjs(values.watchDate).format("MMM D, YYYY")
                      : "No date"}
                  </Text>
                  {values.watchDate ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear watch date"
                      onPress={() => setValues((v) => ({ ...v, watchDate: null }))}
                      hitSlop={6}
                    >
                      <X size={14} color={muted} />
                    </Pressable>
                  ) : null}
                </Pressable>
                {datePickerOpen ? (
                  <DateTimePicker
                    value={values.watchDate ? dayjs(values.watchDate).toDate() : new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    onChange={(_e: unknown, date?: Date) => {
                      setDatePickerOpen(Platform.OS === "ios");
                      if (date) {
                        setValues((v) => ({
                          ...v,
                          watchDate: dayjs(date).startOf("day").toISOString(),
                        }));
                      }
                    }}
                    maximumDate={dayjs().endOf("day").toDate()}
                  />
                ) : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
                  Tags
                </Text>
                <View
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
                  <TextInput
                    accessibilityLabel="Add tag"
                    value={tagInput}
                    onChangeText={setTagInput}
                    onSubmitEditing={() => {
                      const t = tagInput.trim();
                      if (!t) return;
                      setValues((v) => ({
                        ...v,
                        tags: v.tags.includes(t) ? v.tags : [...v.tags, t],
                      }));
                      setTagInput("");
                    }}
                    placeholder="Add tag and press enter…"
                    placeholderTextColor={muted}
                    returnKeyType="done"
                    style={{ flex: 1, fontSize: 13, color: fg, padding: 0 }}
                  />
                </View>
                {values.tags.length > 0 ? (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                    {values.tags.map((t) => (
                      <View
                        key={t}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 4,
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 999,
                          backgroundColor: isDark
                            ? "rgba(96,165,250,0.18)"
                            : "rgba(37,99,235,0.10)",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "700",
                            color: isDark ? "#60a5fa" : "#2563eb",
                          }}
                        >
                          #{t}
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove tag ${t}`}
                          onPress={() =>
                            setValues((v) => ({
                              ...v,
                              tags: v.tags.filter((x) => x !== t),
                            }))
                          }
                          hitSlop={6}
                        >
                          <X size={11} color={isDark ? "#60a5fa" : "#2563eb"} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={initial ? "Save changes" : "Save memory"}
                onPress={submit}
                disabled={submitting}
                style={{
                  paddingVertical: 12,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: submitting ? `${accent}55` : accent,
                  marginTop: 4,
                }}
              >
                <Text
                  style={{
                    color: "#ffffff",
                    fontSize: 14,
                    fontWeight: "700",
                  }}
                >
                  {submitting ? "Saving…" : initial ? "Save changes" : "Save memory"}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>

      <MediaPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(m) => setPickedMedia(m)}
      />
    </Modal>
  );
}
