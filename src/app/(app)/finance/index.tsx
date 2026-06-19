import {
  Coins,
  Plus,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react-native";
import dayjs from "dayjs";
import { useRouter } from "expo-router";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FinanceApiError } from "@/modules/finance/api";
import { AddExpenseModal } from "@/modules/finance/components/AddExpenseModal";
import { CategoryBreakdown } from "@/modules/finance/components/CategoryBreakdown";
import { FinanceMetricCard } from "@/modules/finance/components/FinanceMetricCard";
import { SpendingTimelineChart } from "@/modules/finance/components/SpendingTimelineChart";
import { formatCurrency, formatPercent } from "@/modules/finance/format";
import { useFinanceOverview } from "@/modules/finance/queries";

export default function FinanceDashboard() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);

  const { data, isLoading, isError, error, refetch, isRefetching } =
    useFinanceOverview();

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";
  const accent = isDark ? "#60a5fa" : "#3b82f6";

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
    const message =
      error instanceof FinanceApiError
        ? `${error.status}: ${error.message}`
        : error instanceof Error
          ? error.message
          : "Could not load finance data.";

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: 92 + insets.bottom,
          gap: 16,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={accent}
          />
        }
      >
        <View>
          <Text style={{ fontSize: 24, fontWeight: "700", color: textPrimary }}>
            Finance
          </Text>
        </View>
        <View
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isDark
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.06)",
            backgroundColor: isDark ? "#14141f" : "#ffffff",
            padding: 24,
            gap: 12,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: isDark ? "#f87171" : "#dc2626",
            }}
          >
            {message.includes("Not signed in") ? "Sign in required" : "Failed to load"}
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>{message}</Text>
          {message.includes("Not signed in") ? (
            <Pressable
              onPress={() => router.replace("/sign-in")}
              style={{
                paddingVertical: 12,
                borderRadius: 10,
                backgroundColor: accent,
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}>
                Sign in
              </Text>
            </Pressable>
          ) : (
            <>
              <Text style={{ fontSize: 12, color: textMuted, lineHeight: 18 }}>
                Make sure the web app is reachable at{" "}
                {process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://lifeos.linq.com.np"}.
              </Text>
              <Pressable
                onPress={() => refetch()}
                style={{
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: accent,
                  alignItems: "center",
                  marginTop: 8,
                }}
              >
                <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}>
                  Retry
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    );
  }

  if (!data) return null;

  const s = data.summary;
  const savingsRate = Number(s.savingsRate) || 0;
  const totalSpending = Number(s.monthlySpending) || 0;
  const onTrack = savingsRate > 20;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 92 + insets.bottom,
        gap: 20,
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={accent}
        />
      }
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
          <Text style={{ color: "#ffffff", fontSize: 13, fontWeight: "600" }}>
            Add Expense
          </Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <View style={{ flexBasis: "47%", flexGrow: 1 }}>
          <FinanceMetricCard
            label="Monthly Spending"
            value={formatCurrency(s.monthlySpending)}
            subtitle={`${s.transactionCount} transactions`}
            icon={Coins}
            tone="red"
            isDark={isDark}
          />
        </View>
        <View style={{ flexBasis: "47%", flexGrow: 1 }}>
          <FinanceMetricCard
            label="Monthly Income"
            value={formatCurrency(s.monthlyIncome)}
            icon={TrendingUp}
            tone="green"
            isDark={isDark}
          />
        </View>
        <View style={{ flexBasis: "47%", flexGrow: 1 }}>
          <FinanceMetricCard
            label="Savings Rate"
            value={formatPercent(savingsRate)}
            subtitle="of income saved"
            icon={Wallet}
            tone="blue"
            trend={{ value: onTrack ? "On track" : "Needs improvement", positive: onTrack }}
            isDark={isDark}
          />
        </View>
        <View style={{ flexBasis: "47%", flexGrow: 1 }}>
          <FinanceMetricCard
            label="Avg Daily Spend"
            value={formatCurrency(s.averageDailySpend)}
            icon={Receipt}
            tone="violet"
            isDark={isDark}
          />
        </View>
      </View>

      <SpendingTimelineChart data={data.timeline} isDark={isDark} />

      <CategoryBreakdown
        data={data.categoryBreakdown}
        totalSpending={totalSpending}
        isDark={isDark}
      />

      <Pressable
        onPress={() => router.push("/finance/transactions")}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          backgroundColor: isDark ? "#14141f" : "#ffffff",
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: "600", color: textPrimary }}>
          See all transactions
        </Text>
        <Text style={{ fontSize: 14, color: accent }}>→</Text>
      </Pressable>

      <AddExpenseModal
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        isDark={isDark}
      />
    </ScrollView>
  );
}