import dayjs from "dayjs";
import {
  ChevronDown,
  Filter,
  History,
  Search,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import type { StoryCard, StoryCardSource, StoryDay } from "../types";
import { formatDayHeader } from "../utils";

type StoryViewProps = {
  days: StoryDay[];
  loading: boolean;
  keyword: string;
  setKeyword: (s: string) => void;
  dateRange: string;
  setDateRange: (s: string) => void;
  selectedSources: StoryCardSource[];
  setSelectedSources: (sources: StoryCardSource[]) => void;
  onCreateClick: () => void;
};

const SOURCE_LABELS: Record<StoryCardSource, { label: string; color: string }> = {
  journal: { label: "Journal", color: "#8b5cf6" },
  mood: { label: "Mood", color: "#ec4899" },
  habit: { label: "Habits", color: "#14b8a6" },
  travel: { label: "Travel", color: "#f97316" },
  timeline: { label: "Timeline", color: "#3b82f6" },
};

const DATE_OPTIONS: { value: string; label: string }[] = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "365", label: "Last year" },
  { value: "all", label: "All time" },
];

const SOURCE_KEYS: StoryCardSource[] = [
  "journal",
  "mood",
  "habit",
  "travel",
  "timeline",
];

export function StoryView(props: StoryViewProps) {
  const {
    days,
    loading,
    keyword,
    setKeyword,
    dateRange,
    setDateRange,
    selectedSources,
    setSelectedSources,
    onCreateClick,
  } = props;

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const borderColor = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const titleColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6";
  const fieldFg = isDark ? "#ffffff" : "#111827";
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  const toggleSource = (s: StoryCardSource) => {
    if (selectedSources.includes(s)) {
      setSelectedSources(selectedSources.filter((x) => x !== s));
    } else {
      setSelectedSources([...selectedSources, s]);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: contentBottom + 16 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      {...scroll}
    >
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          gap: 8,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            alignItems: "center",
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: fieldBg,
              gap: 6,
            }}
          >
            <Search size={14} color={subtleIcon} />
            <TextInput
              accessibilityLabel="Search story"
              placeholder="Search story..."
              placeholderTextColor={mutedColor}
              value={keyword}
              onChangeText={setKeyword}
              style={{
                flex: 1,
                color: fieldFg,
                fontSize: 14,
                padding: 0,
              }}
              returnKeyType="search"
            />
            {keyword ? (
              <Pressable accessibilityLabel="Clear search" onPress={() => setKeyword("")} hitSlop={6}>
                <X size={14} color={subtleIcon} />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Date range"
            onPress={() => setDateOpen((v) => !v)}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: fieldBg,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              minWidth: 130,
            }}
          >
            <Text style={{ fontSize: 12, color: fieldFg, fontWeight: "500", flex: 1 }}>
              {DATE_OPTIONS.find((d) => d.value === dateRange)?.label ?? "Range"}
            </Text>
            <ChevronDown size={14} color={subtleIcon} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filters"
            onPress={() => setFiltersOpen((v) => !v)}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: filtersOpen ? "#3b82f6" : fieldBg,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Filter size={14} color={filtersOpen ? "#ffffff" : subtleIcon} />
            <Text
              style={{
                fontSize: 12,
                color: filtersOpen ? "#ffffff" : fieldFg,
                fontWeight: "600",
              }}
            >
              Filters
            </Text>
          </Pressable>
        </View>

        {dateOpen ? (
          <View
            style={{
              backgroundColor: cardBg,
              borderRadius: 10,
              borderWidth: 1,
              borderColor,
              overflow: "hidden",
            }}
          >
            {DATE_OPTIONS.map((opt) => {
              const selected = opt.value === dateRange;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    setDateRange(opt.value);
                    setDateOpen(false);
                  }}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    backgroundColor: selected
                      ? isDark
                        ? "rgba(59,130,246,0.15)"
                        : "#eff6ff"
                      : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      color: fieldFg,
                      fontWeight: selected ? "700" : "500",
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {filtersOpen ? (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 6,
              paddingTop: 4,
            }}
          >
            {SOURCE_KEYS.map((s) => {
              const cfg = SOURCE_LABELS[s];
              const selected = selectedSources.includes(s);
              return (
                <Pressable
                  key={s}
                  onPress={() => toggleSource(s)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={cfg.label}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 999,
                    backgroundColor: selected
                      ? isDark
                        ? `${cfg.color}33`
                        : `${cfg.color}22`
                      : fieldBg,
                    borderWidth: 1,
                    borderColor: selected ? cfg.color : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: selected ? cfg.color : mutedColor,
                    }}
                  >
                    {cfg.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        {loading ? (
          <View style={{ paddingVertical: 60, alignItems: "center" }}>
            <ActivityIndicator size="small" color="#3b82f6" />
          </View>
        ) : days.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 60, paddingHorizontal: 24 }}>
            <History size={48} color={mutedColor} style={{ opacity: 0.4, marginBottom: 12 }} />
            <Text style={{ fontSize: 14, color: mutedColor, textAlign: "center", marginBottom: 12 }}>
              No story entries found for this period.
            </Text>
            <Pressable onPress={onCreateClick} accessibilityRole="button">
              <View
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 10,
                  backgroundColor: "#3b82f6",
                }}
              >
                <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}>
                  Create Event
                </Text>
              </View>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 4 }}>
            {days.map((day) => (
              <StoryDaySection key={day.date} day={day} cardBg={cardBg} borderColor={borderColor} titleColor={titleColor} mutedColor={mutedColor} isDark={isDark} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function StoryDaySection({
  day,
  cardBg,
  borderColor,
  titleColor,
  mutedColor,
  isDark,
}: {
  day: StoryDay;
  cardBg: string;
  borderColor: string;
  titleColor: string;
  mutedColor: string;
  isDark: boolean;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingVertical: 8,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: day.date === dayjs().format("YYYY-MM-DD") ? titleColor : mutedColor,
          }}
        >
          {formatDayHeader(day.date)}
        </Text>
        <Text style={{ fontSize: 11, color: mutedColor }}>
          {dayjs(day.date).format("MMM D, YYYY")}
        </Text>
        <View
          style={{
            paddingHorizontal: 6,
            paddingVertical: 1,
            borderRadius: 8,
            backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb",
          }}
        >
          <Text style={{ fontSize: 11, color: mutedColor, fontWeight: "600" }}>
            {day.cards.length}
          </Text>
        </View>
      </View>

      <View
        style={{
          marginLeft: 12,
          paddingLeft: 12,
          borderLeftWidth: 2,
          borderLeftColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
          gap: 8,
        }}
      >
        {day.cards.map((card) => (
          <View key={`${card.source}-${card.id}`} style={{ marginLeft: 8 }}>
            <StoryCardView card={card} cardBg={cardBg} borderColor={borderColor} titleColor={titleColor} mutedColor={mutedColor} isDark={isDark} />
          </View>
        ))}
      </View>
    </View>
  );
}

function StoryCardView({
  card,
  cardBg,
  borderColor,
  titleColor,
  mutedColor,
  isDark,
}: {
  card: StoryCard;
  cardBg: string;
  borderColor: string;
  titleColor: string;
  mutedColor: string;
  isDark: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = SOURCE_LABELS[card.source];
  const time = dayjs(card.timestamp).format("h:mm A");
  const typeLabel = card.type.replace(/_/g, " ");
  const accent = cfg.color;
  const tags = Array.isArray(card.metadata?.tags)
    ? (card.metadata.tags as unknown[]).slice(0, 4).map(String)
    : [];
  const longDescription = (card.description?.length ?? 0) > 100;

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 10,
        borderWidth: 1,
        borderColor,
        borderLeftWidth: 3,
        borderLeftColor: accent,
        padding: 10,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
        <View style={{ minWidth: 38, alignItems: "center" }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: mutedColor }}>
            {time}
          </Text>
        </View>

        <View style={{ flex: 1, minWidth: 0 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 4,
              marginBottom: 4,
            }}
          >
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: isDark ? `${accent}33` : `${accent}22`,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "600", color: accent }}>
                {typeLabel}
              </Text>
            </View>
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                borderWidth: 1,
                borderColor: isDark ? `${accent}66` : `${accent}66`,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "600", color: accent }}>
                {cfg.label}
              </Text>
            </View>
          </View>

          <Text
            numberOfLines={1}
            style={{ fontSize: 13, fontWeight: "700", color: titleColor }}
          >
            {card.title}
          </Text>

          {card.description ? (
            <Text
              numberOfLines={expanded ? undefined : 2}
              style={{ fontSize: 11, color: mutedColor, marginTop: 4 }}
            >
              {card.description}
            </Text>
          ) : null}

          {tags.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
              {tags.map((tag) => (
                <View
                  key={tag}
                  style={{
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 4,
                    backgroundColor: isDark ? "rgba(156,163,175,0.18)" : "#e5e7eb",
                  }}
                >
                  <Text style={{ fontSize: 10, color: mutedColor, fontWeight: "600" }}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {longDescription ? (
          <Pressable
            accessibilityLabel={expanded ? "Less" : "More"}
            onPress={() => setExpanded((e) => !e)}
            hitSlop={6}
            style={{ padding: 4 }}
          >
            <ChevronDown
              size={16}
              color={mutedColor}
              style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export const _StoryIcons = {} as const;
