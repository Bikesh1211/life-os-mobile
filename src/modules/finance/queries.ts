import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import {
  financeApi,
  type CreateAccountInput,
  type CreateBudgetInput,
  type CreateTransactionInput,
  type UpdateAccountInput,
  type UpdateTransactionInput,
} from "./api";

export const financeKeys = {
  all: ["finance"] as const,
  overview: () => [...financeKeys.all, "overview"] as const,
  accounts: () => [...financeKeys.all, "accounts"] as const,
  transactions: (params?: Record<string, unknown>) =>
    [...financeKeys.all, "transactions", params ?? {}] as const,
  budgets: () => [...financeKeys.all, "budgets"] as const,
  subscriptions: () => [...financeKeys.all, "subscriptions"] as const,
  analytics: (params?: Record<string, unknown>) =>
    [...financeKeys.all, "analytics", params ?? {}] as const,
};

export function useFinanceOverview() {
  return useQuery({
    queryKey: financeKeys.overview(),
    queryFn: ({ signal }) => financeApi.overview(signal),
    ...cache("standard"),
  });
}

export function useFinanceAccounts() {
  return useQuery({
    queryKey: financeKeys.accounts(),
    queryFn: ({ signal }) => financeApi.accounts.list(signal),
    ...cache("standard"),
  });
}

export function useFinanceTransactions(
  params?: Parameters<typeof financeApi.transactions.list>[0],
) {
  return useQuery({
    queryKey: financeKeys.transactions(params),
    queryFn: ({ signal }) => financeApi.transactions.list(params, signal),
    ...cache("standard"),
  });
}

export function useFinanceBudgets() {
  return useQuery({
    queryKey: financeKeys.budgets(),
    queryFn: ({ signal }) => financeApi.budgets.list(signal),
    ...cache("standard"),
  });
}

export function useFinanceSubscriptions() {
  return useQuery({
    queryKey: financeKeys.subscriptions(),
    queryFn: ({ signal }) => financeApi.subscriptions.list(signal),
    ...cache("standard"),
  });
}

export function useFinanceAnalytics(
  params?: Parameters<typeof financeApi.analytics.list>[0],
) {
  return useQuery({
    queryKey: financeKeys.analytics(params),
    queryFn: ({ signal }) => financeApi.analytics.list(params, signal),
    ...cache("reference"),
  });
}

function useInvalidateFinance() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: financeKeys.all });
  };
}

export function useCreateTransaction() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: (data: CreateTransactionInput) =>
      financeApi.transactions.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateTransaction() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTransactionInput }) =>
      financeApi.transactions.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: (id: string) => financeApi.transactions.remove(id),
    onSuccess: invalidate,
  });
}

export function useCreateAccount() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: (data: CreateAccountInput) => financeApi.accounts.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateAccount() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAccountInput }) =>
      financeApi.accounts.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteAccount() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: (id: string) => financeApi.accounts.remove(id),
    onSuccess: invalidate,
  });
}

export function useCreateBudget() {
  const invalidate = useInvalidateFinance();
  return useMutation({
    mutationFn: (data: CreateBudgetInput) => financeApi.budgets.create(data),
    onSuccess: invalidate,
  });
}