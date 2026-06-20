import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

export class FinanceApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "FinanceApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

function describeNetworkError(err: unknown): FinanceApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new FinanceApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new FinanceApiError(
    err instanceof Error ? err.message : "Network error",
    0,
  );
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal } = options;

  const cookie = await getAuthCookieHeader();

  const url = `${Env.apiBaseUrl}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    throw describeNetworkError(err);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new FinanceApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

export type FinanceOverview = {
  summary: {
    monthlySpending: number | string;
    monthlyIncome: number | string;
    savingsRate: number | string;
    averageDailySpend: number | string;
    transactionCount: number | string;
  };
  categoryBreakdown: {
    categoryId: string | null;
    categoryName: string | null;
    categoryColor: string | null;
    categoryIcon: string | null;
    total: number | string;
    count: number | string;
  }[];
  timeline: { date: string; total: number | string; count: number | string }[];
  topMerchants: { merchant: string; total: number | string; count: number | string }[];
  categories: { id: string; name: string; icon: string | null }[];
};

export type FinanceAccount = {
  id: string;
  name: string;
  type: string;
  balance: string | number;
  currency: string;
  icon: string | null;
  color: string | null;
  isArchived: boolean;
};

export type FinanceTransaction = {
  id: string;
  userId: string;
  accountId: string | null;
  categoryId: string | null;
  type: "expense" | "income" | "transfer";
  amount: string | number;
  currency: string;
  merchant: string | null;
  description: string | null;
  paymentMethod: string | null;
  transactionDate: string;
  isRecurring: boolean;
  recurrence: string;
  notes: string | null;
};

export type FinanceBudget = {
  id: string;
  categoryId: string;
  amount: string | number;
  period: string;
  startDate: string;
  endDate: string | null;
  spent: number;
  remaining: number;
  percentageUsed: number;
  categoryName: string | null;
  categoryColor: string | null;
  categoryIcon: string | null;
};

export type FinanceAnalytics = {
  categoryBreakdown: {
    categoryName: string | null;
    categoryColor: string | null;
    total: number | string;
    count: number | string;
  }[];
  timeline: { date: string; total: number | string; count: number | string }[];
  topMerchants: { merchant: string; total: number | string; count: number | string }[];
  paymentMethods: {
    paymentMethod: string;
    total: number | string;
    count: number | string;
  }[];
  averageDaily: { average: number; total: number; daysInMonth: number };
  totalSpending: number | string;
  totalIncome: number | string;
};

export type FinanceSubscription = {
  id: string;
  amount: string | number;
  merchant: string | null;
  description: string | null;
  transactionDate: string;
  recurrence: string;
  categoryId: string | null;
  paymentMethod: string | null;
};

export type CreateTransactionInput = {
  amount: string;
  type?: "expense" | "income" | "transfer";
  currency?: string;
  merchant?: string;
  description?: string;
  categoryId?: string;
  accountId?: string;
  paymentMethod?: string;
  transactionDate?: string;
  isRecurring?: boolean;
  recurrence?: string;
  notes?: string;
};

export type UpdateTransactionInput = Partial<CreateTransactionInput>;

export type CreateAccountInput = {
  name: string;
  type: string;
  balance?: string;
  currency?: string;
  icon?: string;
  color?: string;
};

export type UpdateAccountInput = Partial<CreateAccountInput> & {
  adjustmentAmount?: string;
};

export type CreateBudgetInput = {
  categoryId: string;
  amount: string;
  period: string;
  startDate: string;
  endDate?: string;
};

export const financeApi = {
  overview: (signal?: AbortSignal) =>
    request<FinanceOverview>("/api/expenses/overview", { signal }),

  accounts: {
    list: (signal?: AbortSignal) =>
      request<FinanceAccount[]>("/api/expenses/accounts", { signal }),
    create: (data: CreateAccountInput) =>
      request<FinanceAccount>("/api/expenses/accounts", {
        method: "POST",
        body: data,
      }),
    update: (id: string, data: UpdateAccountInput) =>
      request<FinanceAccount>(`/api/expenses/accounts/${id}`, {
        method: "PATCH",
        body: data,
      }),
    remove: (id: string) =>
      request<void>(`/api/expenses/accounts/${id}`, { method: "DELETE" }),
  },

  transactions: {
    list: (
      params?: {
        limit?: number;
        offset?: number;
        search?: string;
        type?: string;
        categoryId?: string;
        accountId?: string;
      },
      signal?: AbortSignal,
    ) =>
      request<FinanceTransaction[]>(
        `/api/expenses/transactions${qs(params ?? {})}`,
        { signal },
      ),
    create: (data: CreateTransactionInput) =>
      request<FinanceTransaction>("/api/expenses/transactions", {
        method: "POST",
        body: data,
      }),
    update: (id: string, data: UpdateTransactionInput) =>
      request<FinanceTransaction>(`/api/expenses/transactions/${id}`, {
        method: "PATCH",
        body: data,
      }),
    remove: (id: string) =>
      request<void>(`/api/expenses/transactions/${id}`, { method: "DELETE" }),
  },

  budgets: {
    list: (signal?: AbortSignal) =>
      request<FinanceBudget[]>("/api/expenses/budgets", { signal }),
    create: (data: CreateBudgetInput) =>
      request<FinanceBudget>("/api/expenses/budgets", {
        method: "POST",
        body: data,
      }),
  },

  subscriptions: {
    list: (signal?: AbortSignal) =>
      request<FinanceSubscription[]>("/api/expenses/subscriptions", { signal }),
  },

  analytics: {
    list: (
      params?: { year?: number; month?: number },
      signal?: AbortSignal,
    ) =>
      request<FinanceAnalytics>(
        `/api/expenses/analytics${qs(params ?? {})}`,
        { signal },
      ),
  },
};