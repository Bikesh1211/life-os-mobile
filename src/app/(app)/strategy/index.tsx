import dayjs from "dayjs";
import { ChevronDown, NotebookPen } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { RingProgress } from "@/core/ui/RingProgress";
import { StatTile } from "@/core/ui/StatTile";
import { useTheme } from "@/core/ui/theme";

import { ListEditor } from "@/modules/strategy/components/ListEditor";
import { SingleRowEditor } from "@/modules/strategy/components/SingleRowEditor";
import { VersionsPanel } from "@/modules/strategy/components/VersionsPanel";
import {
  FALLBACK_VIEW_ICON,
  SECTION_BY_TYPE,
  TOTAL_SECTIONS,
  VIEW_ICONS,
  VIEW_LABELS,
  VIEW_ORDER,
} from "@/modules/strategy/constants";
import { useStrategySections } from "@/modules/strategy/queries";
import type {
  SectionType,
  StrategySection,
  StrategyView,
} from "@/modules/strategy/types";

export default function StrategyScreen() {
  const t = useTheme();
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [view, setView] = useState<StrategyView>("dashboard");
  const [pickerOpen, setPickerOpen] = useState(false);

  const query = useStrategySections();
  const sections = useMemo(() => query.data ?? [], [query.data]);

  const byType = useMemo(() => {
    const map = new Map<SectionType, StrategySection[]>();
    for (const section of sections) {
      const list = map.get(section.sectionType) ?? [];
      list.push(section);
      map.set(section.sectionType, list);
    }
    return map;
  }, [sections]);

  const stats = useMemo(() => {
    const completed = new Set(sections.map((s) => s.sectionType)).size;
    const pct = Math.round((completed / TOTAL_SECTIONS) * 100);
    const lastUpdated =
      sections.length > 0
        ? dayjs(
            Math.max(...sections.map((s) => new Date(s.updatedAt).getTime())),
          ).format("MMM D, YYYY")
        : "Never";
    return { completed, pct, lastUpdated, totalItems: sections.length };
  }, [sections]);

  const ViewIcon = VIEW_ICONS[view] ?? FALLBACK_VIEW_ICON;

  const selectView = useCallback((next: StrategyView) => {
    setView(next);
    setPickerOpen(false);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: contentTop }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: t.fg }}>
          Operating Manual
        </Text>
        <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
          How you think, work, decide and live
        </Text>
      </View>

      {/* A phone has no room for the web's sidebar, so the section list becomes
          a dropdown that keeps the same grouping. */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Section: ${VIEW_LABELS[view]}. Tap to change.`}
          onPress={() => setPickerOpen(true)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: t.fieldBg,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 12,
          }}
        >
          <ViewIcon size={17} color={t.accent} />
          <Text style={{ flex: 1, fontSize: 15, fontWeight: "700", color: t.fg }}>
            {VIEW_LABELS[view]}
          </Text>
          <ChevronDown size={16} color={t.muted} />
        </Pressable>
      </View>

      {query.isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="small" color={t.accent} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingTop: 4,
            paddingBottom: contentBottom + 24,
          }}
          refreshControl={
            <RefreshControl
              refreshing={query.isFetching}
              onRefresh={() => query.refetch()}
              tintColor={t.accent}
            />
          }
          {...scroll}
        >
          {view === "dashboard" ? (
            <View style={{ gap: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 18,
                  backgroundColor: t.cardBg,
                  borderWidth: 1,
                  borderColor: t.border,
                  borderRadius: 14,
                  padding: 16,
                }}
              >
                <RingProgress
                  value={stats.pct}
                  size={100}
                  thickness={11}
                  color={t.accent}
                  trackColor={t.fieldBg}
                >
                  <Text style={{ fontSize: 22, fontWeight: "800", color: t.fg }}>
                    {stats.pct}%
                  </Text>
                </RingProgress>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: "700", color: t.fg }}>
                    Operating Manual
                  </Text>
                  <Text style={{ fontSize: 12, color: t.muted, lineHeight: 17 }}>
                    {stats.completed} of {TOTAL_SECTIONS} sections completed
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <StatTile
                  icon={<NotebookPen size={15} color={t.accent} />}
                  label="Sections"
                  value={`${stats.completed}/${TOTAL_SECTIONS}`}
                  tint={t.accent}
                />
                <StatTile
                  icon={<NotebookPen size={15} color="#8b5cf6" />}
                  label="Total items"
                  value={stats.totalItems}
                  tint="#8b5cf6"
                />
                <StatTile
                  icon={<NotebookPen size={15} color={t.success} />}
                  label="Last updated"
                  value={stats.lastUpdated}
                  tint={t.success}
                />
              </View>
            </View>
          ) : view === "versions" ? (
            <VersionsPanel />
          ) : (
            <SectionView
              sectionType={view}
              items={byType.get(view) ?? []}
            />
          )}
        </ScrollView>
      )}

      <Modal
        visible={pickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
      >
        <Pressable
          accessibilityLabel="Dismiss section picker"
          onPress={() => setPickerOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: t.cardBg,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              maxHeight: "85%",
              paddingTop: 12,
            }}
          >
            <View style={{ alignItems: "center", paddingBottom: 10 }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: t.isDark
                    ? "rgba(255,255,255,0.15)"
                    : "rgba(0,0,0,0.15)",
                }}
              />
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
              {VIEW_ORDER.map((group) => (
                <View key={group.group}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: t.muted,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      paddingHorizontal: 20,
                      paddingTop: 14,
                      paddingBottom: 6,
                    }}
                  >
                    {group.group}
                  </Text>
                  {group.views.map((entry) => {
                    const active = entry === view;
                    const Icon = VIEW_ICONS[entry] ?? FALLBACK_VIEW_ICON;
                    return (
                      <Pressable
                        key={entry}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={VIEW_LABELS[entry]}
                        onPress={() => selectView(entry)}
                        style={({ pressed }) => ({
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 12,
                          paddingHorizontal: 20,
                          paddingVertical: 12,
                          backgroundColor: active
                            ? t.accentSoft
                            : pressed
                              ? t.fieldBg
                              : "transparent",
                        })}
                      >
                        <Icon size={17} color={active ? t.accent : t.muted} />
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: active ? "700" : "500",
                            color: active ? t.accent : t.fg,
                          }}
                        >
                          {VIEW_LABELS[entry]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SectionView({
  sectionType,
  items,
}: {
  sectionType: SectionType;
  items: StrategySection[];
}) {
  const section = SECTION_BY_TYPE[sectionType];
  if (!section) return null;

  return section.kind === "single" ? (
    <SingleRowEditor section={section} existing={items[0]} />
  ) : (
    <ListEditor section={section} items={items} />
  );
}
