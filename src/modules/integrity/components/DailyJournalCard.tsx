import dayjs from "dayjs";
import { Pencil } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { useTheme } from "@/core/ui/theme";

import { excuseTagLabel } from "../constants";
import { useSaveCheckin } from "../queries";
import { EXCUSE_TAGS, type DailyCheckin, type ExcuseTag } from "../types";

const PROMPTS = [
  {
    key: "accomplishments" as const,
    label: "What did I accomplish today?",
    placeholder: "List what you got done…",
    lines: 3,
  },
  {
    key: "excuses" as const,
    label: "What excuses did I make?",
    placeholder: "Be honest with yourself…",
    lines: 2,
  },
  {
    key: "distractions" as const,
    label: "What distracted me?",
    placeholder: "What pulled your focus away?",
    lines: 2,
  },
  {
    key: "proudOf" as const,
    label: "What am I proud of?",
    placeholder: "What went well today?",
    lines: 2,
  },
  {
    key: "improvement" as const,
    label: "What will I improve tomorrow?",
    placeholder: "One thing you'll do better…",
    lines: 2,
  },
];

type Draft = Record<(typeof PROMPTS)[number]["key"], string>;

function toDraft(checkin: DailyCheckin | null): Draft {
  return {
    accomplishments: checkin?.accomplishments ?? "",
    excuses: checkin?.excuses ?? "",
    distractions: checkin?.distractions ?? "",
    proudOf: checkin?.proudOf ?? "",
    improvement: checkin?.improvement ?? "",
  };
}

type Props = {
  checkin: DailyCheckin | null;
};

/** The daily accountability journal from the web's discipline dashboard. */
export function DailyJournalCard({ checkin }: Props) {
  const t = useTheme();
  const save = useSaveCheckin();

  const [draft, setDraft] = useState<Draft>(() => toDraft(checkin));
  const [tags, setTags] = useState<ExcuseTag[]>(
    () => checkin?.excuseTags ?? [],
  );
  // A journal that already has content opens read-only, as it does on the web.
  const [editing, setEditing] = useState(
    () => !checkin?.accomplishments && !checkin?.excuses,
  );
  const [loadedDate, setLoadedDate] = useState<string | undefined>(checkin?.date);

  if (checkin && checkin.date !== loadedDate) {
    setLoadedDate(checkin.date);
    setDraft(toDraft(checkin));
    setTags(checkin.excuseTags ?? []);
    setEditing(!checkin.accomplishments && !checkin.excuses);
  }

  const handleSave = useCallback(async () => {
    try {
      await save.mutateAsync({
        date: dayjs().format("YYYY-MM-DD"),
        accomplishments: draft.accomplishments || undefined,
        excuses: draft.excuses || undefined,
        distractions: draft.distractions || undefined,
        proudOf: draft.proudOf || undefined,
        improvement: draft.improvement || undefined,
        excuseTags: tags.length > 0 ? tags : undefined,
      });
      setEditing(false);
    } catch {
      // Keep the form open so nothing typed is lost.
    }
  }, [save, draft, tags]);

  const card = {
    backgroundColor: t.cardBg,
    borderWidth: 1,
    borderColor: t.border,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  } as const;

  if (!editing && checkin?.accomplishments) {
    return (
      <View style={card}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ flex: 1, fontSize: 14, fontWeight: "700", color: t.fg }}>
            Today&apos;s Journal
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit today's journal"
            onPress={() => setEditing(true)}
            hitSlop={8}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 8,
              backgroundColor: t.accentSoft,
            }}
          >
            <Pencil size={13} color={t.accent} />
            <Text style={{ fontSize: 12, fontWeight: "700", color: t.accent }}>
              Edit
            </Text>
          </Pressable>
        </View>

        {PROMPTS.map(({ key, label }) => {
          const value = checkin[key];
          if (!value) return null;
          return (
            <View key={key} style={{ gap: 2 }}>
              <Text style={{ fontSize: 11, color: t.muted }}>{label}</Text>
              <Text style={{ fontSize: 13, color: t.fg, lineHeight: 18 }}>
                {value}
              </Text>
            </View>
          );
        })}

        {checkin.excuseTags && checkin.excuseTags.length > 0 ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {checkin.excuseTags.map((tag) => (
              <View
                key={tag}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 999,
                  backgroundColor: "rgba(249,115,22,0.16)",
                }}
              >
                <Text
                  style={{ fontSize: 10, fontWeight: "700", color: "#f97316" }}
                >
                  {excuseTagLabel(tag)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View style={card}>
      <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg }}>
        Daily Accountability Journal
      </Text>

      {PROMPTS.map(({ key, label, placeholder, lines }) => (
        <View key={key} style={{ gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: t.muted }}>
            {label}
          </Text>
          <TextInput
            accessibilityLabel={label}
            value={draft[key]}
            onChangeText={(text) => setDraft((prev) => ({ ...prev, [key]: text }))}
            placeholder={placeholder}
            placeholderTextColor={t.muted}
            multiline
            numberOfLines={lines}
            textAlignVertical="top"
            style={{
              fontSize: 14,
              color: t.fg,
              backgroundColor: t.fieldBg,
              borderWidth: 1,
              borderColor: t.border,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              minHeight: 28 * lines,
            }}
          />
        </View>
      ))}

      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: t.muted }}>
          Why did I miss commitments?
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {EXCUSE_TAGS.map((tag) => {
            const selected = tags.includes(tag);
            return (
              <Pressable
                key={tag}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={excuseTagLabel(tag)}
                onPress={() =>
                  setTags((prev) =>
                    prev.includes(tag)
                      ? prev.filter((entry) => entry !== tag)
                      : [...prev, tag],
                  )
                }
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: selected
                    ? "rgba(249,115,22,0.16)"
                    : t.fieldBg,
                  borderWidth: 1,
                  borderColor: selected ? "#f97316" : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: selected ? "700" : "500",
                    color: selected ? "#f97316" : t.fg,
                  }}
                >
                  {excuseTagLabel(tag)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save journal"
        onPress={handleSave}
        disabled={save.isPending}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingVertical: 12,
          borderRadius: 10,
          backgroundColor: t.accent,
          opacity: save.isPending ? 0.6 : 1,
        }}
      >
        {save.isPending ? <ActivityIndicator size="small" color="#ffffff" /> : null}
        <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
          Save Journal
        </Text>
      </Pressable>
    </View>
  );
}
