import { Pin } from "lucide-react-native";
import { ScrollView, Text, useColorScheme, View } from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import type { TimelineEventWithDuration } from "../types";
import { EventCard } from "./EventCard";

type PinnedViewProps = {
  events: TimelineEventWithDuration[];
  onEdit: (event: TimelineEventWithDuration) => void;
  onDeleted: (id: string) => void;
  deletingIds?: Set<string>;
  onDeleteStart?: (id: string) => void;
};

function sortByDateDesc(
  events: TimelineEventWithDuration[],
): TimelineEventWithDuration[] {
  return [...events].sort((a, b) => {
    const aDate = a.nextOccurrence ?? a.eventDate;
    const bDate = b.nextOccurrence ?? b.eventDate;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });
}

export function PinnedView({
  events,
  onEdit,
  onDeleted,
  deletingIds,
  onDeleteStart,
}: PinnedViewProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const mutedColor = isDark ? "#9ca3af" : "#6b7280";
  const { contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const pinned = events.filter((e) => e.isPinned);

  if (pinned.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 60,
          paddingHorizontal: 24,
        }}
      >
        <Pin size={48} color={mutedColor} style={{ opacity: 0.4, marginBottom: 12 }} />
        <Text style={{ fontSize: 14, color: mutedColor, textAlign: "center" }}>
          No pinned events. Pin an event to see it here.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 16,
      }}
      showsVerticalScrollIndicator={false}
      {...scroll}
    >
      {sortByDateDesc(pinned).map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onEdit={() => onEdit(event)}
          onDeleted={onDeleted}
          deleting={deletingIds?.has(event.id)}
          onDeleteStart={onDeleteStart}
        />
      ))}
    </ScrollView>
  );
}
