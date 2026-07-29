import dayjs from "dayjs";
import { Text, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import {
  DIFFICULTY_COLORS,
  DIFFICULTY_LABELS,
  EVENT_COLORS,
  EVENT_ICONS,
  FALLBACK_EVENT_ICON,
  eventTitle,
} from "../constants";
import type { CommitmentEvent } from "../types";

type Props = {
  events: CommitmentEvent[];
  showDifficulty?: boolean;
};

/** Bullet-and-rail log of every action taken on a commitment. */
export function EventTimeline({ events, showDifficulty = true }: Props) {
  const t = useTheme();

  return (
    <View>
      {events.map((event, index) => {
        const Icon = EVENT_ICONS[event.eventType] ?? FALLBACK_EVENT_ICON;
        const color = EVENT_COLORS[event.eventType] ?? t.muted;
        const last = index === events.length - 1;
        const from = event.metadata?.from;
        const to = event.metadata?.to;

        return (
          <View key={event.id} style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ width: 24, alignItems: "center" }}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${color}26`,
                }}
              >
                <Icon size={12} color={color} />
              </View>
              {!last ? (
                <View style={{ flex: 1, width: 2, backgroundColor: t.border }} />
              ) : null}
            </View>

            <View style={{ flex: 1, paddingBottom: last ? 0 : 16 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: t.fg }}>
                {eventTitle(event.eventType)}
              </Text>
              <Text style={{ fontSize: 12, color: t.muted, marginTop: 1 }}>
                {event.commitment?.title ?? "Unknown commitment"}
              </Text>
              {typeof from === "string" && typeof to === "string" ? (
                <Text style={{ fontSize: 11, color: t.muted, marginTop: 1 }}>
                  Status: {from} → {to}
                </Text>
              ) : null}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  marginTop: 4,
                }}
              >
                {showDifficulty && event.commitment ? (
                  <View
                    style={{
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                      borderRadius: 999,
                      backgroundColor: `${DIFFICULTY_COLORS[event.commitment.difficulty]}22`,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "700",
                        color: DIFFICULTY_COLORS[event.commitment.difficulty],
                      }}
                    >
                      {DIFFICULTY_LABELS[event.commitment.difficulty]}
                    </Text>
                  </View>
                ) : null}
                <Text style={{ fontSize: 11, color: t.muted }}>
                  {dayjs(event.timestamp).format("MMM D, YYYY h:mm A")}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
