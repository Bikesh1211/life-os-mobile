import {
  ArrowDownLeft,
  ArrowUpRight,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react-native";
import { Text, View } from "react-native";

import type { FinanceTransaction } from "../api";
import { formatCurrency } from "../format";

type TransactionRowProps = {
  transaction: FinanceTransaction;
  isDark: boolean;
};

function withAlpha(hex: string | null | undefined, alpha: number, fallback: string): string {
  if (!hex || !hex.startsWith("#") || hex.length !== 7) return fallback;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function TransactionRow({ transaction, isDark }: TransactionRowProps) {
  const amount = Number(transaction.amount) || 0;
  const isExpense = transaction.type === "expense";
  const isIncome = transaction.type === "income";
  const sign = isExpense ? "-" : isIncome ? "+" : "";
  const amountColor = isExpense
    ? isDark
      ? "#f87171"
      : "#dc2626"
    : isIncome
      ? isDark
        ? "#34d399"
        : "#059669"
      : isDark
        ? "#ffffff"
        : "#111827";

  const Icon: LucideIcon = isIncome ? ArrowDownLeft : isExpense ? ArrowUpRight : MoreHorizontal;
  const iconColor = isIncome
    ? "#10b981"
    : isExpense
      ? "#ef4444"
      : "#6b7280";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: withAlpha(iconColor, isDark ? 0.18 : 0.12, "rgba(107, 114, 128, 0.12)"),
        }}
      >
        <Icon size={18} strokeWidth={2} color={iconColor} />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: isDark ? "#ffffff" : "#111827",
          }}
        >
          {transaction.merchant ?? transaction.description ?? "Transaction"}
        </Text>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 12,
            color: isDark ? "#9ca3af" : "#6b7280",
            marginTop: 2,
          }}
        >
          {transaction.description && transaction.merchant
            ? transaction.description
            : (transaction.paymentMethod ?? transaction.notes ?? transaction.type)}
        </Text>
      </View>

      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: amountColor,
        }}
      >
        {sign}
        {formatCurrency(Math.abs(amount))}
      </Text>
    </View>
  );
}