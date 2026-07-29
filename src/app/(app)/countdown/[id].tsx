import { useLocalSearchParams, useRouter } from "expo-router";
import dayjs from "dayjs";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CircleCheck,
  Heart,
  Info,
  MapPin,
  MoreVertical,
  Repeat,
  StickyNote,
  type LucideIcon,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { CountdownActionSheet } from "@/modules/countdown/components/CountdownActionSheet";
import { CountdownSheet } from "@/modules/countdown/components/CountdownSheet";
import {
  ACCENT,
  RECURRENCE_NAMES,
  STATUS_NAMES,
  categoryConfig,
} from "@/modules/countdown/constants";
import { useCountdownTick } from "@/modules/countdown/hooks/useCountdownTick";
import {
  useCountdownEvent,
  useDeleteCountdownEvent,
  useUpdateCountdownEvent,
} from "@/modules/countdown/queries";
import type {
  CountdownEvent,
  CountdownFormValues,
  UpdateCountdownInput,
} from "@/modules/countdown/types";
import {
  elapsedPercent,
  formatEventDate,
  pad,
  remainingUntil,
  toCountdownPayload,
} from "@/modules/countdown/utils";

export default function CountdownDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const now = useCountdownTick(1000);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const trackBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";

  const { data: event, isLoading, isError } = useCountdownEvent(id ?? null);
  const update = useUpdateCountdownEvent();
  const remove = useDeleteCountdownEvent();

  const [editing, setEditing] = useState<CountdownEvent | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const patch = useCallback(
    (target: CountdownEvent, data: UpdateCountdownInput) => {
      update.mutate({ id: target.id, data });
    },
    [update],
  );

  const handleDelete = useCallback(
    (target: CountdownEvent) => {
      remove.mutate(target.id);
      router.back();
    },
    [remove, router],
  );

  const handleUpdate = useCallback(
    async (values: CountdownFormValues) => {
      if (!editing) return;
      try {
        await update.mutateAsync({
          id: editing.id,
          data: toCountdownPayload(values),
        });
        setEditing(null);
      } catch {}
    },
    [editing, update],
  );

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: bg,
          paddingTop: contentTop,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="small" color={ACCENT} />
      </View>
    );
  }

  if (isError || !event) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: bg,
          paddingTop: contentTop,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: "600", color: fg }}>
          Countdown not found
        </Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: "600", color: ACCENT }}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  const config = categoryConfig(event.category);
  const accent = event.color || config.color;
  const CategoryIcon = config.icon;
  const remaining = remainingUntil(event.targetDate, now);
  const percent = elapsedPercent(event, now);

  const units: { value: number; label: string }[] = [
    { value: remaining.days, label: "days" },
    { value: remaining.hours, label: "hours" },
    { value: remaining.minutes, label: "min" },
    { value: remaining.seconds, label: "sec" },
  ];

  const details: { key: string; icon: LucideIcon; label: string; value: string }[] =
    [
      {
        key: "date",
        icon: CalendarDays,
        label: "When",
        value: formatEventDate(event),
      },
      ...(event.recurrence !== "none"
        ? [
            {
              key: "recurrence",
              icon: Repeat,
              label: "Repeats",
              value: RECURRENCE_NAMES[event.recurrence],
            },
          ]
        : []),
      ...(event.location
        ? [
            {
              key: "location",
              icon: MapPin,
              label: "Where",
              value: event.location,
            },
          ]
        : []),
      ...(event.organizer
        ? [
            {
              key: "organizer",
              icon: Building2,
              label: "Organizer",
              value: event.organizer,
            },
          ]
        : []),
      {
        key: "status",
        icon: CircleCheck,
        label: "Status",
        value: STATUS_NAMES[event.status],
      },
    ];

  const sections: { key: string; icon: LucideIcon; title: string; body: string }[] =
    [
      ...(event.description
        ? [
            {
              key: "description",
              icon: Info,
              title: "Description",
              body: event.description,
            },
          ]
        : []),
      ...(event.notes
        ? [
            {
              key: "notes",
              icon: StickyNote,
              title: "Notes",
              body: event.notes,
            },
          ]
        : []),
    ];

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: contentTop + 8,
          paddingBottom: 12,
          gap: 8,
          backgroundColor: bg,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: pressed
              ? isDark
                ? "rgba(255,255,255,0.1)"
                : "rgba(0,0,0,0.05)"
              : "transparent",
          })}
        >
          <ArrowLeft size={20} color={fg} />
        </Pressable>
        <Text
          numberOfLines={1}
          style={{ fontSize: 17, fontWeight: "700", color: fg, flex: 1 }}
        >
          {event.title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: event.isFavorited }}
          accessibilityLabel={
            event.isFavorited ? "Remove from favorites" : "Add to favorites"
          }
          onPress={() => patch(event, { isFavorited: !event.isFavorited })}
          hitSlop={8}
          style={{ padding: 6 }}
        >
          <Heart
            size={20}
            color={event.isFavorited ? "#f43f5e" : muted}
            fill={event.isFavorited ? "#f43f5e" : "transparent"}
            strokeWidth={2.25}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="More actions"
          onPress={() => setMenuOpen(true)}
          hitSlop={8}
          style={{ padding: 6 }}
        >
          <MoreVertical size={20} color={muted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: contentBottom + 24,
          gap: 12,
        }}
      >
        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border,
            padding: 18,
            gap: 14,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isDark ? `${accent}26` : `${accent}1a`,
              }}
            >
              <CategoryIcon size={17} color={accent} strokeWidth={2.25} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: accent,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                {config.label}
              </Text>
              <Text
                numberOfLines={2}
                style={{ fontSize: 19, fontWeight: "800", color: fg }}
              >
                {event.title}
              </Text>
            </View>
          </View>

          {remaining.isPast ? (
            <View style={{ alignItems: "center", paddingVertical: 12 }}>
              <Text style={{ fontSize: 22, fontWeight: "800", color: fg }}>
                {event.status === "completed" ? "Completed" : "It's here"}
              </Text>
              <Text style={{ fontSize: 13, color: muted, marginTop: 4 }}>
                {dayjs(event.targetDate).format("MMM D, YYYY")}
              </Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: 8 }}>
              {units.map((unit) => (
                <View
                  key={unit.label}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    paddingVertical: 12,
                    borderRadius: 12,
                    backgroundColor: isDark ? `${accent}1f` : `${accent}14`,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 26,
                      lineHeight: 31,
                      fontWeight: "800",
                      color: accent,
                      fontVariant: ["tabular-nums"],
                      includeFontPadding: false,
                    }}
                  >
                    {unit.label === "days" ? unit.value : pad(unit.value)}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      lineHeight: 14,
                      fontWeight: "600",
                      color: muted,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      includeFontPadding: false,
                    }}
                  >
                    {unit.label}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={{ gap: 6 }}>
            <View
              style={{
                height: 6,
                borderRadius: 999,
                backgroundColor: trackBg,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${percent}%`,
                  height: "100%",
                  borderRadius: 999,
                  backgroundColor: accent,
                }}
              />
            </View>
            <Text style={{ fontSize: 11, color: muted }}>
              {percent}% of the wait is behind you
            </Text>
          </View>
        </View>

        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border,
            paddingHorizontal: 16,
            paddingVertical: 6,
          }}
        >
          {details.map((detail, index) => {
            const Icon = detail.icon;
            return (
              <View
                key={detail.key}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 12,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: border,
                }}
              >
                <Icon size={16} color={muted} strokeWidth={2.25} />
                <Text style={{ fontSize: 13, color: muted, width: 78 }}>
                  {detail.label}
                </Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    fontWeight: "600",
                    color: fg,
                    textAlign: "right",
                  }}
                >
                  {detail.value}
                </Text>
              </View>
            );
          })}
        </View>

        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <View
              key={section.key}
              style={{
                backgroundColor: cardBg,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: border,
                padding: 16,
                gap: 8,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Icon size={15} color={muted} strokeWidth={2.25} />
                <Text style={{ fontSize: 13, fontWeight: "700", color: fg }}>
                  {section.title}
                </Text>
              </View>
              <Text style={{ fontSize: 14, color: fg, lineHeight: 21 }}>
                {section.body}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <CountdownSheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        initial={editing}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
      <CountdownActionSheet
        event={menuOpen ? event : null}
        onClose={() => setMenuOpen(false)}
        onEdit={setEditing}
        onToggleFavorite={(e) => patch(e, { isFavorited: !e.isFavorited })}
        onSetStatus={(e, status) => patch(e, { status })}
        onSetArchived={(e, archived) =>
          patch(e, {
            isArchived: archived,
            status: archived ? "archived" : "pending",
          })
        }
        onDelete={handleDelete}
      />
    </View>
  );
}
