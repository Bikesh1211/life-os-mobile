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
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal } = options;

  const cookie = await getAuthCookieHeader();

  const url = `${Env.apiBaseUrl}${path}`;
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new FinanceApiError(text || res.statusText, res.status);
  }

  return (await res.json()) as T;
}

export const financeApi = {
  overview: (signal?: AbortSignal) =>
    request<FinanceOverview>("/api/expenses/overview", { signal }),
  accounts: (signal?: AbortSignal) =>
    request<FinanceAccount[]>("/api/expenses/accounts", { signal }),
  transactions: (params?: { limit?: number; offset?: number }, signal?: AbortSignal) => {
    const search = new URLSearchParams();
    if (params?.limit) search.set("limit", String(params.limit));
    if (params?.offset) search.set("offset", String(params.offset));
    const qs = search.toString();
    return request<FinanceTransaction[]>(`/api/expenses/transactions${qs ? `?${qs}` : ""}`, { signal });
  },
};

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