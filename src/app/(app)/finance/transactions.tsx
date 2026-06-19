import dayjs from "dayjs";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { FinanceTransaction } from "@/modules/finance/api";
import { TransactionRow } from "@/modules/finance/components/TransactionRow";
import { formatCurrency } from "@/modules/finance/format";
import { useFinanceTransactions } from "@/modules/finance/queries";

function groupByDate(transactions: FinanceTransaction[]): {
  label: string;
  total: number;
  items: FinanceTransaction[];
}[] {
  const groups = new Map<string, FinanceTransaction[]>();

  for (const tx of transactions) {
    const day = dayjs(tx.transactionDate).format("YYYY-MM-DD");
    const list = groups.get(day) ?? [];
    list.push(tx);
    groups.set(day, list);
  }

  return Array.from(groups.entries())
    .sort((a, b) => (a[0] > b[0] ? -1 : 1))
    .map(([day, items]) => {
      const total = items.reduce(
        (sum, t) => sum + (Number(t.amount) || 0) * (t.type === "expense" ? 1 : 0),
        0,
      );
      const dt = dayjs(day);
      const today = dayjs().startOf("day");
      const yesterday = today.subtract(1, "day");

      let label: string;
      if (dt.isSame(today, "day")) label = "Today";
      else if (dt.isSame(yesterday, "day")) label = "Yesterday";
      else if (dt.isSame(today, "year")) label = dt.format("ddd, MMM D");
      else label = dt.format("MMM D, YYYY");

      return { label, total, items };
    });
}

export default function FinanceTransactions() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const accent = isDark ? "#60a5fa" : "#3b82f6";

  const { data, isLoading, isError, error, refetch, isRefetching } =
    useFinanceTransactions({ limit: 100 });

  const groups = useMemo(
    () => (data ? groupByDate(data) : []),
    [data],
  );

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark ? "#0a0a15" : "#ffffff",
        }}
      >
        <ActivityIndicator color={accent} />
      </View>
    );
  }

  if (isError) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          backgroundColor: isDark ? "#0a0a15" : "#ffffff",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: isDark ? "#f87171" : "#dc2626",
            marginBottom: 8,
          }}
        >
          Failed to load transactions
        </Text>
        <Text
          style={{ fontSize: 13, color: textMuted, textAlign: "center" }}
        >
          {error instanceof Error ? error.message : "Unknown error"}
        </Text>
      </View>
    );
  }

  if (!data || data.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          backgroundColor: isDark ? "#0a0a15" : "#ffffff",
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: textPrimary,
            marginBottom: 8,
          }}
        >
          No transactions yet
        </Text>
        <Text style={{ fontSize: 14, color: textMuted, textAlign: "center" }}>
          Once you add expenses in the web app, they&apos;ll show up here.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 92 + insets.bottom,
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={accent}
        />
      }
    >
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: "700", color: textPrimary }}>
          Transactions
        </Text>
        <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
          {data.length} most recent
        </Text>
      </View>

      <View
        style={{
          borderRadius: 12,
          borderWidth: 1,
          borderColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          backgroundColor: isDark ? "#14141f" : "#ffffff",
          overflow: "hidden",
        }}
      >
        {groups.map((group, gIdx) => (
          <View key={group.label}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingHorizontal: 16,
                paddingVertical: 10,
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.02)"
                  : "rgba(0,0,0,0.02)",
                borderTopWidth: gIdx === 0 ? 0 : 1,
                borderBottomWidth: 1,
                borderColor: divider,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                  color: textMuted,
                }}
              >
                {group.label}
              </Text>
              {group.total > 0 ? (
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    color: textMuted,
                  }}
                >
                  {formatCurrency(group.total)}
                </Text>
              ) : null}
            </View>

            {group.items.map((tx, tIdx) => (
              <View
                key={tx.id}
                style={{
                  paddingHorizontal: 16,
                  borderBottomWidth: tIdx === group.items.length - 1 ? 0 : 1,
                  borderColor: divider,
                }}
              >
                <TransactionRow transaction={tx} isDark={isDark} />
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={{ alignItems: "center", marginTop: 24 }}>
        <Text
          onPress={() => router.back()}
          style={{ fontSize: 13, color: accent, fontWeight: "500" }}
        >
          ← Back to Finance
        </Text>
      </View>
    </ScrollView>
  );
}