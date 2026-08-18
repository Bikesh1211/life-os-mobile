import dayjs from "dayjs";
import {
  ArrowRight,
  Bolt,
  Clock,
  MapPin,
  Plus,
  Smile,
  X,
} from "lucide-react-native";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";

import { useCreateTimelineEvent } from "../queries";
import {
  getActivitySuggestions,
  inferTimelineCategory,
  ENERGY_EMOJIS,
  MOOD_EMOJIS,
} from "./quick-add-helpers";
import { useColorScheme } from "@/core/theme/runtime";

const COLLAPSED_BG_LIGHT = "#f3f4f6";
const COLLAPSED_BORDER_LIGHT = "#d1d5db";
const COLLAPSED_BG_DARK = "rgba(255,255,255,0.04)";
const COLLAPSED_BORDER_DARK = "rgba(255,255,255,0.08)";
const EXPANDED_BG_LIGHT = "#ffffff";
const EXPANDED_BORDER_LIGHT = "#e5e7eb";
const EXPANDED_BG_DARK = "#14141f";
const EXPANDED_BORDER_DARK = "rgba(255,255,255,0.06)";
const TITLE_LIGHT = "#111827";
const TITLE_DARK = "#ffffff";
const MUTED_LIGHT = "#6b7280";
const MUTED_DARK = "#9ca3af";
const FIELD_BG_LIGHT = "#f3f4f6";
const FIELD_BG_DARK = "rgba(255,255,255,0.06)";

type QuickAddProps = {
  onCreated: () => void;
};

export function QuickAdd({ onCreated }: QuickAddProps) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [activityType, setActivityType] = useState("");
  const [startTime, setStartTime] = useState(dayjs().format("HH:mm"));
  const [mood, setMood] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [location, setLocation] = useState("");
  const inputRef = useRef<TextInput>(null);
  const create = useCreateTimelineEvent();

  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const inferredCategory = title
    ? inferTimelineCategory(title)
    : ("personal" as const);
  const suggestions = expanded && title
    ? getActivitySuggestions(inferredCategory)
    : [];

  const reset = () => {
    setTitle("");
    setActivityType("");
    setMood(null);
    setEnergy(null);
    setLocation("");
    setStartTime(dayjs().format("HH:mm"));
    setExpanded(false);
  };

  const submit = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const category = inferredCategory;
    try {
      await create.mutateAsync({
        title: trimmed,
        eventDate: new Date().toISOString(),
        category,
        activityType: activityType || undefined,
        startTime: startTime || undefined,
        mood: mood ?? undefined,
        energy: energy ?? undefined,
        location: location.trim() || undefined,
      });
      reset();
      onCreated();
    } catch {}
  };

  if (!expanded) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quick add event"
        onPress={() => {
          setExpanded(true);
          setTimeout(() => inputRef.current?.focus(), 80);
        }}
        style={{
          margin: 16,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 10,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: isDark ? COLLAPSED_BORDER_DARK : COLLAPSED_BORDER_LIGHT,
          backgroundColor: isDark ? COLLAPSED_BG_DARK : COLLAPSED_BG_LIGHT,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Plus size={18} color={isDark ? MUTED_DARK : MUTED_LIGHT} />
        <Text style={{ color: isDark ? MUTED_DARK : MUTED_LIGHT, fontSize: 14 }}>
          What did you do?
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      style={{
        margin: 16,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? EXPANDED_BORDER_DARK : EXPANDED_BORDER_LIGHT,
        backgroundColor: isDark ? EXPANDED_BG_DARK : EXPANDED_BG_LIGHT,
        gap: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 8,
        }}
      >
        <View style={{ flex: 1 }}>
          <TextInput
            ref={inputRef}
            accessibilityLabel="Event title"
            placeholder="e.g. Ate Chowmein, Walked 2km, Read 20 pages..."
            placeholderTextColor={isDark ? MUTED_DARK : MUTED_LIGHT}
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={submit}
            returnKeyType="send"
            style={{
              color: isDark ? TITLE_DARK : TITLE_LIGHT,
              fontSize: 18,
              fontWeight: "600",
              padding: 0,
            }}
          />
          {title ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
              }}
            >
              <Text style={{ fontSize: 11, color: isDark ? MUTED_DARK : MUTED_LIGHT, textTransform: "capitalize" }}>
                {inferredCategory}
              </Text>
              {activityType ? (
                <>
                  <Text style={{ fontSize: 11, color: isDark ? MUTED_DARK : MUTED_LIGHT }}>·</Text>
                  <Text style={{ fontSize: 11, color: isDark ? MUTED_DARK : MUTED_LIGHT }}>
                    {activityType}
                  </Text>
                </>
              ) : null}
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Pressable
            accessibilityLabel="Save event"
            onPress={submit}
            disabled={create.isPending || !title.trim()}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: title.trim() ? "#3b82f6" : (isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT),
            }}
          >
            {create.isPending ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <ArrowRight size={18} color={title.trim() ? "#ffffff" : (isDark ? MUTED_DARK : MUTED_LIGHT)} />
            )}
          </Pressable>
          <Pressable
            accessibilityLabel="Cancel"
            onPress={reset}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT,
            }}
          >
            <X size={18} color={isDark ? MUTED_DARK : MUTED_LIGHT} />
          </Pressable>
        </View>
      </View>

      {title ? (
        <View style={{ gap: 8 }}>
          {suggestions.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
              {suggestions.slice(0, 6).map((s) => {
                const active = s === activityType;
                return (
                  <Pressable
                    key={s}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setActivityType(active ? "" : s)}
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 999,
                      backgroundColor: active
                        ? "#3b82f6"
                        : (isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT),
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: active
                          ? "#ffffff"
                          : (isDark ? MUTED_DARK : MUTED_LIGHT),
                      }}
                    >
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
                backgroundColor: isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT,
              }}
            >
              <Clock size={12} color={isDark ? MUTED_DARK : MUTED_LIGHT} />
              <TextInput
                accessibilityLabel="Start time"
                value={startTime}
                onChangeText={setStartTime}
                placeholder="HH:mm"
                placeholderTextColor={isDark ? MUTED_DARK : MUTED_LIGHT}
                style={{
                  color: isDark ? TITLE_DARK : TITLE_LIGHT,
                  fontSize: 12,
                  width: 50,
                  padding: 0,
                }}
              />
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Smile size={12} color={isDark ? MUTED_DARK : MUTED_LIGHT} />
              {[1, 2, 3, 4, 5].map((v) => {
                const active = mood === v;
                const color = v >= 4 ? "#22c55e" : v === 3 ? "#eab308" : "#ef4444";
                return (
                  <Pressable
                    key={v}
                    accessibilityLabel={`Mood ${v} ${MOOD_EMOJIS[v]}`}
                    onPress={() => setMood(active ? null : v)}
                    style={{
                      width: 24,
                      height: 24,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 6,
                      backgroundColor: active ? color : "transparent",
                    }}
                  >
                    <Text style={{ fontSize: 14 }}>{MOOD_EMOJIS[v]}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Bolt size={12} color={isDark ? MUTED_DARK : MUTED_LIGHT} />
              {[1, 2, 3, 4, 5].map((v) => {
                const active = energy === v;
                const color = v >= 4 ? "#3b82f6" : v === 3 ? "#06b6d4" : "#6b7280";
                return (
                  <Pressable
                    key={v}
                    accessibilityLabel={`Energy ${v} ${ENERGY_EMOJIS[v]}`}
                    onPress={() => setEnergy(active ? null : v)}
                    style={{
                      width: 24,
                      height: 24,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 6,
                      backgroundColor: active ? color : "transparent",
                    }}
                  >
                    <Text style={{ fontSize: 14 }}>{ENERGY_EMOJIS[v]}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
                backgroundColor: isDark ? FIELD_BG_DARK : FIELD_BG_LIGHT,
              }}
            >
              <MapPin size={12} color={isDark ? MUTED_DARK : MUTED_LIGHT} />
              <TextInput
                accessibilityLabel="Location"
                placeholder="Where?"
                placeholderTextColor={isDark ? MUTED_DARK : MUTED_LIGHT}
                value={location}
                onChangeText={setLocation}
                style={{
                  color: isDark ? TITLE_DARK : TITLE_LIGHT,
                  fontSize: 12,
                  width: 90,
                  padding: 0,
                }}
              />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}
