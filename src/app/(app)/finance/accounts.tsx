import { Plus, Wallet } from "lucide-react-native";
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

import { CreateAccountModal } from "@/modules/finance/components/CreateAccountModal";
import { EditAccountModal } from "@/modules/finance/components/EditAccountModal";
import { EmptyState } from "@/modules/finance/components/EmptyState";
import {
  accountTone,
  accountTypeIcon,
} from "@/modules/finance/components/TabStrip";
import { useFinanceInsets } from "@/modules/finance/components/useFinanceInsets";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { formatCurrency } from "@/modules/finance/format";
import { useFinanceAccounts } from "@/modules/finance/queries";
import type { FinanceAccount } from "@/modules/finance/api";

export default function FinanceAccounts() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [createOpen, setCreateOpen] = useState(false);
  const [editAccount, setEditAccount] = useState<FinanceAccount | null>(null);
  const { contentTop, contentBottom } = useFinanceInsets();
  const scroll = useScrollPublish();
  const accent = isDark ? "#60a5fa" : "#3b82f6";

  const accountsQuery = useFinanceAccounts();

  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";

  if (accountsQuery.isLoading) {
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

  if (accountsQuery.isError) {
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
            Failed to load accounts
          </Text>
          <Text style={{ fontSize: 13, color: textMuted }}>
            {accountsQuery.error?.message ?? "Unknown error"}
          </Text>
        </View>
      </ScrollView>
    );
  }

  const accounts = accountsQuery.data ?? [];
  const totalBalance = accounts.reduce(
    (sum, a) => sum + Number(a.balance),
    0,
  );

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
            refreshing={accountsQuery.isRefetching}
            onRefresh={() => accountsQuery.refetch()}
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
              Accounts
            </Text>
            <Text style={{ fontSize: 13, color: textMuted, marginTop: 4 }}>
              Total: {formatCurrency(totalBalance)}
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
              Add Account
            </Text>
          </Pressable>
        </View>

        {accounts.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No accounts yet"
            description="Create your first financial account to start tracking balances."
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
                  Create your first account
                </Text>
              </Pressable>
            }
          />
        ) : (
          <View style={{ gap: 12 }}>
            {accounts.map((account) => {
              const Icon = accountTypeIcon(account.type);
              const tone = accountTone(account.type);
              const accentColor = isDark ? tone.accent.dark : tone.accent.light;
              const bgColor = isDark ? tone.bg.dark : tone.bg.light;

              return (
                <Pressable
                  key={account.id}
                  onPress={() => setEditAccount(account)}
                  style={({ pressed }) => ({
                    padding: 16,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: isDark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.06)",
                    backgroundColor: pressed
                      ? isDark
                        ? "rgba(255,255,255,0.04)"
                        : "rgba(0,0,0,0.03)"
                      : isDark
                        ? "#14141f"
                        : "#ffffff",
                  })}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: bgColor,
                      }}
                    >
                      <Icon size={22} color={accentColor} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: textPrimary,
                        }}
                      >
                        {account.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: textMuted,
                          textTransform: "capitalize",
                        }}
                      >
                        {account.type.replace(/_/g, " ")}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: "700",
                          color: textPrimary,
                        }}
                      >
                        {formatCurrency(Number(account.balance))}
                      </Text>
                      <Text style={{ fontSize: 11, color: textMuted }}>
                        {account.currency}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <CreateAccountModal
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <EditAccountModal
        account={editAccount}
        visible={!!editAccount}
        onClose={() => setEditAccount(null)}
      />
    </>
  );
}