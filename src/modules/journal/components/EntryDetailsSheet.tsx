import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { CalendarDays, Clock, Eye, EyeOff, Pin, X } from "lucide-react-native";
import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { ACCENT, SCORE_LABELS } from "../constants";
import type { JournalFormValues } from "../types";
import { computeReadingTime, formatDate, wordCount } from "../utils";
import { MoodPicker } from "./MoodPicker";
import { ReflectionScorePicker } from "./ReflectionScorePicker";
import { TagInput } from "./TagInput";

type Props = {
  visible: boolean;
  onClose: () => void;
  values: JournalFormValues;
  onChange: (updater: (prev: JournalFormValues) => JournalFormValues) => void;
  createdAt?: string;
  updatedAt?: string;
};

/** The mobile stand-in for the web editor's right-hand details panel. */
export function EntryDetailsSheet({
  visible,
  onClose,
  values,
  onChange,
  createdAt,
  updatedAt,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const divider = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";

  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const words = wordCount(values.content);
  const readingTime = computeReadingTime(values.content);
  const eventDate = values.eventDate ?? createdAt ?? new Date().toISOString();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
        <Pressable
          accessibilityLabel="Dismiss details"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <View
          style={{
            backgroundColor: cardBg,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            maxHeight: "88%",
            paddingTop: 8,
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
              paddingBottom: 8,
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "700", color: fg }}>Details</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close details"
              onPress={onClose}
              hitSlop={8}
              style={{ padding: 6, borderRadius: 999, backgroundColor: fieldBg }}
            >
              <X size={16} color={muted} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 32,
              gap: 18,
            }}
          >
            <Section label="Mood" muted={muted}>
              <MoodPicker
                value={values.mood}
                onChange={(mood) => onChange((v) => ({ ...v, mood }))}
              />
            </Section>

            <Section
              label={
                values.reflectionScore
                  ? `Reflection score — ${values.reflectionScore}/10 ${SCORE_LABELS[values.reflectionScore]}`
                  : "Reflection score"
              }
              muted={muted}
              action={
                values.reflectionScore != null ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear reflection score"
                    onPress={() => onChange((v) => ({ ...v, reflectionScore: null }))}
                    hitSlop={6}
                  >
                    <Text style={{ fontSize: 11, color: muted, fontWeight: "600" }}>
                      Clear
                    </Text>
                  </Pressable>
                ) : null
              }
            >
              <ReflectionScorePicker
                value={values.reflectionScore}
                onChange={(reflectionScore) =>
                  onChange((v) => ({ ...v, reflectionScore }))
                }
              />
            </Section>

            <Section label="Tags" muted={muted}>
              <TagInput
                value={values.tags}
                onChange={(tags) => onChange((v) => ({ ...v, tags }))}
              />
            </Section>

            <Section label="Date this entry is about" muted={muted}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pick the entry date"
                onPress={() => setDatePickerOpen(true)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: fieldBg,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <CalendarDays size={16} color={muted} />
                <Text style={{ flex: 1, fontSize: 14, fontWeight: "600", color: fg }}>
                  {formatDate(eventDate)}
                </Text>
              </Pressable>
              {/* No clear button: the API's update path skips undefined fields,
                  so an event date can be moved but never unset. */}
              {datePickerOpen ? (
                <DateTimePicker
                  value={dayjs(eventDate).toDate()}
                  mode="date"
                  display={Platform.OS === "ios" ? "inline" : "default"}
                  onChange={(_event: unknown, date?: Date) => {
                    setDatePickerOpen(Platform.OS === "ios");
                    if (date) {
                      onChange((v) => ({ ...v, eventDate: date.toISOString() }));
                    }
                  }}
                />
              ) : null}
            </Section>

            <View style={{ height: 1, backgroundColor: divider }} />

            <Toggle
              icon={Pin}
              label="Pinned"
              hint="Keep this entry at the top of Browse"
              value={values.isPinned}
              onToggle={() => onChange((v) => ({ ...v, isPinned: !v.isPinned }))}
              fg={fg}
              muted={muted}
              fieldBg={fieldBg}
              activeColor="#eab308"
            />

            <Toggle
              icon={values.isPrivate ? EyeOff : Eye}
              label="Private"
              hint="Private entries stay out of shared views"
              value={values.isPrivate}
              onToggle={() => onChange((v) => ({ ...v, isPrivate: !v.isPrivate }))}
              fg={fg}
              muted={muted}
              fieldBg={fieldBg}
              activeColor={ACCENT}
            />

            <View style={{ height: 1, backgroundColor: divider }} />

            <View style={{ gap: 6 }}>
              <Meta icon={Clock} muted={muted}>
                {words} {words === 1 ? "word" : "words"}
                {readingTime > 0 ? ` · ${readingTime} min read` : ""}
              </Meta>
              {createdAt ? (
                <Meta icon={CalendarDays} muted={muted}>
                  Created {formatDate(createdAt)}
                </Meta>
              ) : null}
              {updatedAt ? (
                <Meta icon={Clock} muted={muted}>
                  Updated {formatDate(updatedAt)}
                </Meta>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Section({
  label,
  muted,
  action,
  children,
}: {
  label: string;
  muted: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>{label}</Text>
        {action}
      </View>
      {children}
    </View>
  );
}

function Toggle({
  icon: Icon,
  label,
  hint,
  value,
  onToggle,
  fg,
  muted,
  fieldBg,
  activeColor,
}: {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  label: string;
  hint: string;
  value: boolean;
  onToggle: () => void;
  fg: string;
  muted: string;
  fieldBg: string;
  activeColor: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: fieldBg,
      }}
    >
      <Icon size={16} color={value ? activeColor : muted} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>{label}</Text>
        <Text style={{ fontSize: 11, color: muted, marginTop: 1 }}>{hint}</Text>
      </View>
      <View
        style={{
          width: 44,
          height: 26,
          borderRadius: 13,
          padding: 3,
          backgroundColor: value ? activeColor : muted,
          opacity: value ? 1 : 0.35,
          alignItems: value ? "flex-end" : "flex-start",
        }}
      >
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: "#ffffff",
          }}
        />
      </View>
    </Pressable>
  );
}

function Meta({
  icon: Icon,
  muted,
  children,
}: {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  muted: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Icon size={13} color={muted} />
      <Text style={{ fontSize: 12, color: muted }}>{children}</Text>
    </View>
  );
}
