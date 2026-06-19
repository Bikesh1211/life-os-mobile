import { useEffect } from "react";
import { Stack } from "expo-router";

import { BottomNav } from "@/components/chrome/BottomNav";
import { DrawerContent } from "@/components/chrome/DrawerContent";
import { MobileDrawer } from "@/components/chrome/MobileDrawer";
import { clearAuthCookieCache } from "@/core/auth/cookie";
import { getSupabase } from "@/core/supabase/client";

export default function AppLayout() {
  useEffect(() => {
    const { data: sub } = getSupabase().auth.onAuthStateChange(() => {
      clearAuthCookieCache();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="finance/index" />
        <Stack.Screen name="finance/transactions" />
        <Stack.Screen name="quick-note" />
        <Stack.Screen name="timeline" />
      </Stack>
      <BottomNav />
      <MobileDrawer>
        <DrawerContent />
      </MobileDrawer>
    </>
  );
}