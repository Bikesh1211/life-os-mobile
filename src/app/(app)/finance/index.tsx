import dayjs from "dayjs";
import { Plus, Receipt, TrendingUp, Wallet } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { CategoryBreakdown } from "@/modules/finance/components/CategoryBreakdown";
import { FinanceMetricCard } from "@/modules/finance/components/FinanceMetricCard";
import { QuickAddModal } from "@/modules/finance/components/QuickAddModal";
import { SpendingTimelineChart } from "@/modules/finance/components/SpendingTimelineChart";
import { formatCurrency } from "@/modules/finance/format";
import {
  useFinanceAccounts,
  useFinanceOverview,
} from "@/modules/finance/queries";
import { useFinanceInsets } from "@/modules/finance/components/useFinanceInsets";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { Coins } from "@/modules/finance/components/TabStrip";

export default function FinanceDashboard() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [addOpen, setAddOpen] = useState(false);
  const { contentTop, contentBottom } = useFinanceInsets();
  const scroll = useScrollPublish();
  const accent = isDark ? "#60a5fa" : "#3b82f6";

  const overview = useFinanceOverview();
  const accounts = useFinanceAccounts();

  const isLoading = overview.isLoading || accounts.isLoading;

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";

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

  if (overview.isError) {
    return (
      <ScrollView
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingHorizontal: 16,
          paddingBottom: contentBottom,
          gap: 16,
        }}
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
            Failed to load finance data
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>
            {overview.error?.message ?? "Unknown error"}
          </Text>
        </View>
      </ScrollView>
    );
  }

  const data = overview.data;
  if (!data) return null;

  const s = data.summary;
  const monthlySpending = Number(s.monthlySpending) || 0;
  const monthlyIncome = Number(s.monthlyIncome) || 0;
  const savingsRate = Number(s.savingsRate) || 0;
  const averageDaily = Number(s.averageDailySpend) || 0;
  const onTrack = savingsRate > 20;

  const timeline = data.timeline.map((d) => ({
    date: d.date,
    total: Number(d.total),
    count: Number(d.count) || 0,
  }));
  const categoryData = data.categoryBreakdown.map((c) => ({
    ...c,
    total: Number(c.total),
  }));

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingHorizontal: 16,
          paddingBottom: contentBottom,
          gap: 20,
        }}
        refreshControl={
          <RefreshControl
            refreshing={overview.isRefetching}
            onRefresh={() => overview.refetch()}
            tintColor={accent}
          />
        }
        {...scroll}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <View>
            <Text
              style={{ fontSize: 24, fontWeight: "700", color: textPrimary }}
            >
              Finance
            </Text>
            <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
              {dayjs().format("MMMM YYYY")}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add expense"
            onPress={() => setAddOpen(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor: accent,
            }}
          >
            <Plus size={16} strokeWidth={2.5} color="#ffffff" />
            <Text
              style={{
                color: "#ffffff",
                fontSize: 13,
                fontWeight: "600",
              }}
            >
              Add Expense
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          <View style={{ flexBasis: "47%", flexGrow: 1 }}>
            <FinanceMetricCard
              label="Monthly Spending"
              value={formatCurrency(monthlySpending)}
              subtitle={`${s.transactionCount} transactions`}
              icon={Coins}
              tone="red"
              isDark={isDark}
            />
          </View>
          <View style={{ flexBasis: "47%", flexGrow: 1 }}>
            <FinanceMetricCard
              label="Monthly Income"
              value={formatCurrency(monthlyIncome)}
              icon={TrendingUp}
              tone="green"
              isDark={isDark}
            />
          </View>
          <View style={{ flexBasis: "47%", flexGrow: 1 }}>
            <FinanceMetricCard
              label="Savings Rate"
              value={`${savingsRate.toFixed(1)}%`}
              subtitle="of income saved"
              icon={Wallet}
              tone="blue"
              trend={{
                value: onTrack ? "On track" : "Needs improvement",
                positive: onTrack,
              }}
              isDark={isDark}
            />
          </View>
          <View style={{ flexBasis: "47%", flexGrow: 1 }}>
            <FinanceMetricCard
              label="Avg Daily Spend"
              value={formatCurrency(averageDaily)}
              icon={Receipt}
              tone="violet"
              isDark={isDark}
            />
          </View>
        </View>

        <SpendingTimelineChart data={timeline} isDark={isDark} />

        <CategoryBreakdown
          data={categoryData}
          totalSpending={monthlySpending}
          isDark={isDark}
        />
      </ScrollView>

      <QuickAddModal
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        accounts={accounts.data ?? []}
        categories={data.categories}
      />
    </>
  );
}