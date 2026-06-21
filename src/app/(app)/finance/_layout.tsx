import { Stack, usePathname, useRouter } from "expo-router";
import { useMemo } from "react";

import {
  FINANCE_TABS,
  TabStrip,
  type FinanceTab,
} from "@/modules/finance/components/TabStrip";

const TABS: FinanceTab[] = FINANCE_TABS;

export default function FinanceLayout() {
  const router = useRouter();
  const pathname = usePathname();

  const active = useMemo(() => {
    const match = TABS.find((t) =>
      t.value === "/finance" ? pathname === "/finance" : pathname.startsWith(t.value),
    );
    return match?.value ?? "/finance";
  }, [pathname]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="transactions" />
        <Stack.Screen name="budgets" />
        <Stack.Screen name="accounts" />
        <Stack.Screen name="subscriptions" />
        <Stack.Screen name="analytics" />
      </Stack>
      <TabStrip
        tabs={TABS}
        active={active}
        onChange={(value) => router.navigate(value as never)}
      />
    </>
  );
}