import dayjs from "dayjs";
import { ListTodo } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { EditTransactionModal } from "@/modules/finance/components/EditTransactionModal";
import { EmptyState } from "@/modules/finance/components/EmptyState";
import { TransactionRow } from "@/modules/finance/components/TransactionRow";
import { useFinanceInsets } from "@/modules/finance/components/useFinanceInsets";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { formatCurrency } from "@/modules/finance/format";
import {
  useDeleteTransaction,
  useFinanceAccounts,
  useFinanceOverview,
  useFinanceTransactions,
} from "@/modules/finance/queries";
import type { FinanceTransaction } from "@/modules/finance/api";
import { useDebounce } from "@/core/hooks/use-debounce";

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

const PAGE_SIZE = 50;

export default function FinanceTransactions() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editTransaction, setEditTransaction] = useState<FinanceTransaction | null>(
    null,
  );
  const { contentTop, contentBottom } = useFinanceInsets();
  const scroll = useScrollPublish();
  const accent = isDark ? "#60a5fa" : "#3b82f6";
  const router = useRouter();
  const deleteTransaction = useDeleteTransaction();

  const debouncedSearch = useDebounce(search, 300);

  const queryParams = useMemo(
    () => ({
      limit: PAGE_SIZE * page,
      offset: 0,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch, page],
  );

  const overviewQuery = useFinanceOverview();
  const accountsQuery = useFinanceAccounts();
  const transactionsQuery = useFinanceTransactions(queryParams);

  const groups = useMemo(
    () => (transactionsQuery.data ? groupByDate(transactionsQuery.data) : []),
    [transactionsQuery.data],
  );

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";

  if (transactionsQuery.isLoading) {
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

  if (transactionsQuery.isError) {
    return (
      <ScrollView
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingHorizontal: 16,
          paddingBottom: contentBottom,
        }}
        {...scroll}
      >
        <View
          style={{
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isDark
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.06)",
            backgroundColor: isDark ? "#14141f" : "#ffffff",
            gap: 8,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: isDark ? "#f87171" : "#dc2626",
            }}
          >
            Failed to load transactions
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>
            {transactionsQuery.error?.message ?? "Unknown error"}
          </Text>
        </View>
      </ScrollView>
    );
  }

  const hasMore =
    (transactionsQuery.data?.length ?? 0) === PAGE_SIZE * page;

  const handleDelete = (tx: FinanceTransaction) => {
    const merchant = tx.merchant ?? "this transaction";
    Alert.alert("Delete transaction", `Delete "${merchant}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteTransaction.mutate(tx.id),
      },
    ]);
  };

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingHorizontal: 16,
          paddingBottom: contentBottom,
          gap: 16,
        }}
        refreshControl={
          <RefreshControl
            refreshing={transactionsQuery.isRefetching}
            onRefresh={() => transactionsQuery.refetch()}
            tintColor={accent}
          />
        }
        {...scroll}
      >
        <View>
          <Text style={{ fontSize: 24, fontWeight: "700", color: textPrimary }}>
            Transactions
          </Text>
          <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
            {transactionsQuery.data?.length ?? 0} most recent
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: inputBg,
            borderWidth: 1,
            borderColor: inputBorder,
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 14, color: textMuted }}>🔍</Text>
          <TextInput
            value={search}
            onChangeText={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search merchants, notes…"
            placeholderTextColor={textMuted}
            style={{
              flex: 1,
              paddingVertical: 4,
              fontSize: 14,
              color: textPrimary,
            }}
            returnKeyType="search"
          />
        </View>

        {transactionsQuery.data?.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No transactions yet"
            description={
              search
                ? "No transactions match your search. Try a different keyword."
                : "Once you add expenses in the Finance tab, they'll show up here."
            }
            action={
              <Pressable
                onPress={() => router.navigate("/finance" as never)}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  backgroundColor: accent,
                }}
              >
                <Text
                  style={{ color: "#ffffff", fontSize: 13, fontWeight: "600" }}
                >
                  Go to Dashboard
                </Text>
              </Pressable>
            }
          />
        ) : (
          <View
            style={{
              borderRadius: 12,
              borderWidth: 1,
              borderColor: isDark
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.06)",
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
                  <Pressable
                    key={tx.id}
                    onPress={() => setEditTransaction(tx)}
                    onLongPress={() => handleDelete(tx)}
                    style={({ pressed }) => ({
                      paddingHorizontal: 16,
                      borderBottomWidth:
                        tIdx === group.items.length - 1 ? 0 : 1,
                      borderColor: divider,
                      backgroundColor: pressed
                        ? isDark
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(0,0,0,0.03)"
                        : "transparent",
                    })}
                  >
                    <TransactionRow transaction={tx} isDark={isDark} />
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
        )}

        {hasMore ? (
          <Pressable
            onPress={() => setPage((p) => p + 1)}
            style={{
              alignSelf: "center",
              paddingVertical: 10,
              paddingHorizontal: 18,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: inputBorder,
              backgroundColor: isDark
                ? "rgba(255,255,255,0.04)"
                : "rgba(0,0,0,0.03)",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: accent,
              }}
            >
              Load more
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <EditTransactionModal
        transaction={editTransaction}
        visible={!!editTransaction}
        onClose={() => setEditTransaction(null)}
        accounts={accountsQuery.data ?? []}
        categories={overviewQuery.data?.categories ?? []}
      />
    </>
  );
}