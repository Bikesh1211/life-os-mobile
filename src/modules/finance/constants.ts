export const DEFAULT_CURRENCY = "NPR";

export const PAYMENT_METHODS = [
  "cash",
  "debit_card",
  "credit_card",
  "bank_transfer",
  "digital_wallet",
  "upi",
  "paypal",
  "crypto",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const ACCOUNT_TYPES = [
  "checking",
  "savings",
  "credit",
  "cash",
  "wallet",
  "investment",
] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const TRANSACTION_TYPES = ["expense", "income", "transfer"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const BUDGET_PERIODS = ["weekly", "monthly", "yearly", "custom"] as const;

export type BudgetPeriod = (typeof BUDGET_PERIODS)[number];

export const RECURRENCE_OPTIONS = [
  "none",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "custom",
] as const;

export type RecurrenceOption = (typeof RECURRENCE_OPTIONS)[number];

export const DEFAULT_CATEGORIES = [
  { name: "Food & Dining", icon: "Utensils", color: "#FF6B6B" },
  { name: "Transportation", icon: "Car", color: "#4ECDC4" },
  { name: "Shopping", icon: "ShoppingBag", color: "#FFD93D" },
  { name: "Entertainment", icon: "Gamepad2", color: "#A78BFA" },
  { name: "Health", icon: "Heart", color: "#F472B6" },
  { name: "Education", icon: "BookOpen", color: "#60A5FA" },
  { name: "Bills", icon: "Receipt", color: "#F97316" },
  { name: "Travel", icon: "Plane", color: "#34D399" },
  { name: "Housing", icon: "Home", color: "#FB923C" },
  { name: "Investments", icon: "TrendingUp", color: "#818CF8" },
  { name: "Gifts", icon: "Gift", color: "#E879F9" },
  { name: "Other", icon: "MoreHorizontal", color: "#9CA3AF" },
] as const;

export function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}