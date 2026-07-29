import dayjs from "dayjs";
import { ActivityIndicator, Text, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import { XP_COLOR } from "../constants";
import type { XpTransaction } from "../types";

type Props = {
  transactions: XpTransaction[];
  isLoading: boolean;
};

export function XpHistoryList({ transactions, isLoading }: Props) {
  const t = useTheme();

  if (isLoading) {
    return (
      <View style={{ paddingVertical: 40, alignItems: "center" }}>
        <ActivityIndicator size="small" color={t.accent} />
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <Text
        style={{
          fontSize: 13,
          color: t.muted,
          textAlign: "center",
          paddingVertical: 40,
          paddingHorizontal: 24,
          lineHeight: 19,
        }}
      >
        No XP history yet. Complete habits, tasks and routines to earn XP.
      </Text>
    );
  }

  return (
    <View style={{ gap: 0 }}>
      {transactions.map((tx, index) => {
        const last = index === transactions.length - 1;
        return (
          <View key={tx.id} style={{ flexDirection: "row", gap: 12 }}>
            {/* Bullet-and-rail, the native form of the web's Timeline. */}
            <View style={{ width: 12, alignItems: "center" }}>
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  marginTop: 4,
                  backgroundColor: XP_COLOR,
                }}
              />
              {!last ? (
                <View style={{ flex: 1, width: 2, backgroundColor: t.border }} />
              ) : null}
            </View>

            <View style={{ flex: 1, paddingBottom: last ? 0 : 16 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <Text
                  style={{
                    flexShrink: 1,
                    fontSize: 13,
                    fontWeight: "600",
                    color: t.fg,
                  }}
                >
                  {tx.description}
                </Text>
                <View
                  style={{
                    paddingHorizontal: 7,
                    paddingVertical: 2,
                    borderRadius: 999,
                    backgroundColor: `${XP_COLOR}26`,
                  }}
                >
                  <Text
                    style={{ fontSize: 10, fontWeight: "700", color: XP_COLOR }}
                  >
                    +{tx.xpAmount} XP
                  </Text>
                </View>
              </View>
              <Text style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>
                {dayjs(tx.createdAt).format("MMM D, YYYY · h:mm A")}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
