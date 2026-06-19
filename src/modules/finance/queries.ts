import { useQuery } from "@tanstack/react-query";

import { financeApi } from "./api";

export const financeKeys = {
  all: ["finance"] as const,
  overview: () => [...financeKeys.all, "overview"] as const,
  accounts: () => [...financeKeys.all, "accounts"] as const,
  transactions: (params?: { limit?: number; offset?: number }) =>
    [...financeKeys.all, "transactions", params ?? {}] as const,
};

export function useFinanceOverview() {
  return useQuery({
    queryKey: financeKeys.overview(),
    queryFn: ({ signal }) => financeApi.overview(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useFinanceAccounts() {
  return useQuery({
    queryKey: financeKeys.accounts(),
    queryFn: ({ signal }) => financeApi.accounts(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useFinanceTransactions(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: financeKeys.transactions(params),
    queryFn: ({ signal }) => financeApi.transactions(params, signal),
    staleTime: 60 * 1000,
  });
}