import dayjs from "dayjs";
import { Plus, PiggyBank } from "lucide-react-native";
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

import { CreateBudgetModal } from "@/modules/finance/components/CreateBudgetModal";
import { EmptyState } from "@/modules/finance/components/EmptyState";
import { categoryColor } from "@/modules/finance/components/TabStrip";
import { useFinanceInsets } from "@/modules/finance/components/useFinanceInsets";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { formatCurrency } from "@/modules/finance/format";
import {
  useFinanceBudgets,
  useFinanceOverview,
} from "@/modules/finance/queries";

export default function FinanceBudgets() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [createOpen, setCreateOpen] = useState(false);
  const { contentTop, contentBottom } = useFinanceInsets();
  const scroll = useScrollPublish();
  const accent = isDark ? "#60a5fa" : "#3b82f6";

  const budgetsQuery = useFinanceBudgets();
  const overviewQuery = useFinanceOverview();

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";

  if (budgetsQuery.isLoading) {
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

  if (budgetsQuery.isError) {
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
            Failed to load budgets
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>
            {budgetsQuery.error?.message ?? "Unknown error"}
          </Text>
        </View>
      </ScrollView>
    );
  }

  const budgets = budgetsQuery.data ?? [];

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
            refreshing={budgetsQuery.isRefetching}
            onRefresh={() => budgetsQuery.refetch()}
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
              Budgets
            </Text>
            <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
              Track spending against your limits
            </Text>
          </View>
          <Pressable
            onPress={() => setCreateOpen(true)}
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
              New Budget
            </Text>
          </Pressable>
        </View>

        {budgets.length === 0 ? (
          <EmptyState
            icon={PiggyBank}
            title="No budgets yet"
            description="Create a budget to start tracking your spending limits."
            action={
              <Pressable
                onPress={() => setCreateOpen(true)}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 18,
                  borderRadius: 10,
                  backgroundColor: accent,
                }}
              >
                <Text
                  style={{
                    color: "#ffffff",
                    fontSize: 13,
                    fontWeight: "600",
                  }}
                >
                  Create your first budget
                </Text>
              </Pressable>
            }
          />
        ) : (
          <View style={{ gap: 12 }}>
            {budgets.map((budget) => {
              const remaining =
                Number(budget.amount) - (Number(budget.spent) || 0);
              const overspent = remaining < 0;
              const daysLeft = budget.endDate
                ? dayjs(budget.endDate).diff(dayjs(), "day")
                : dayjs().endOf("month").diff(dayjs(), "day");
              const used = budget.percentageUsed ?? 0;
              const color = categoryColor(budget.categoryName);
              const progressColor = used > 90 ? "#ef4444" : used > 70 ? "#eab308" : color;

              return (
                <View
                  key={budget.id}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: isDark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.06)",
                    backgroundColor: isDark ? "#14141f" : "#ffffff",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: textPrimary,
                      }}
                    >
                      {budget.categoryName ?? "Budget"}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: textMuted,
                        textTransform: "capitalize",
                      }}
                    >
                      {budget.period}
                    </Text>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "flex-end",
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          fontSize: 22,
                          fontWeight: "700",
                          color: textPrimary,
                        }}
                      >
                        {formatCurrency(Number(budget.spent) || 0)}
                      </Text>
                      <Text style={{ fontSize: 12, color: textMuted }}>
                        of {formatCurrency(Number(budget.amount))} used
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: overspent
                            ? "#ef4444"
                            : isDark
                              ? "#34d399"
                              : "#10b981",
                        }}
                      >
                        {overspent ? "-" : ""}
                        {formatCurrency(Math.abs(remaining))}
                      </Text>
                      <Text style={{ fontSize: 11, color: textMuted }}>
                        {overspent ? "overspent" : "remaining"}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.05)",
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        width: `${Math.min(used, 100)}%`,
                        height: "100%",
                        backgroundColor: progressColor,
                      }}
                    />
                  </View>

                  <Text style={{ fontSize: 11, color: textMuted }}>
                    {daysLeft > 0 ? `${daysLeft} days left` : "Period ending"}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <CreateBudgetModal
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        categories={overviewQuery.data?.categories ?? []}
      />
    </>
  );
}