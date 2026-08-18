import { useCallback, useEffect, useRef, useState } from "react";
import { Stack, usePathname, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { View } from "react-native";

import { tryDevAutoLogin } from "@/core/auth/auto-login";
import { useSession } from "@/core/auth/use-session";
import { BottomNav } from "@/components/chrome/BottomNav";
import { CommandPalette } from "@/components/chrome/CommandPalette";
import { DrawerContent } from "@/components/chrome/DrawerContent";
import { MobileDrawer } from "@/components/chrome/MobileDrawer";
import { TopNavBar } from "@/components/chrome/TopNavBar";
import { CinematicBand } from "@/core/theme/CinematicBand";

export default function AppLayout() {
  const { session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const showChrome = !pathname.startsWith("/journal/") || pathname === "/journal/";
  const [autoLoginState, setAutoLoginState] = useState<"pending" | "resolved">(
    "pending",
  );
  const splashHiddenRef = useRef(false);

  const hideSplash = useCallback(() => {
    if (splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "authed") return;
    if (autoLoginState !== "pending") return;

    let cancelled = false;
    void (async () => {
      await tryDevAutoLogin();
      if (cancelled) return;
      setAutoLoginState("resolved");
    })();

    return () => {
      cancelled = true;
    };
  }, [status, autoLoginState]);

  const ready =
    status === "authed" ||
    (status === "unauthed" && autoLoginState === "resolved");

  useEffect(() => {
    if (ready) hideSplash();
  }, [ready, hideSplash]);

  useEffect(() => {
    if (!ready) return;
    if (status !== "unauthed") return;
    router.replace("/sign-in");
  }, [ready, status, router]);

  if (!ready) return null;
  if (!session) return null;

  return (
    <>
      {showChrome && <TopNavBar />}
      {showChrome && <CinematicBand />}
      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="finance" />
          <Stack.Screen name="goals/index" />
          <Stack.Screen name="habits/index" />
          <Stack.Screen name="movies/index" />
          <Stack.Screen name="movies/memories/index" />
          <Stack.Screen name="movies/favorites/index" />
          <Stack.Screen name="movies/watchlist/index" />
          <Stack.Screen name="movies/watched/index" />
          <Stack.Screen name="movies/ratings/index" />
          <Stack.Screen name="movies/quotes/index" />
          <Stack.Screen name="movies/collections/index" />
          <Stack.Screen name="movies/media/index" />
          <Stack.Screen name="movies/media/[id]" />
          <Stack.Screen name="movies/discover/index" />
          <Stack.Screen name="movies/tv-shows/index" />
          <Stack.Screen name="movies/anime/index" />
          <Stack.Screen name="movies/statistics/index" />
          <Stack.Screen name="music/index" />
          <Stack.Screen name="music/memories/index" />
          <Stack.Screen name="music/journal/index" />
          <Stack.Screen name="music/mood/index" />
          <Stack.Screen name="music/favorites/index" />
          <Stack.Screen name="music/ratings/index" />
          <Stack.Screen name="music/library/index" />
          <Stack.Screen name="music/tracks/index" />
          <Stack.Screen name="music/albums/index" />
          <Stack.Screen name="music/artists/index" />
          <Stack.Screen name="music/collections/index" />
          <Stack.Screen name="music/history/index" />
          <Stack.Screen name="music/timeline/index" />
          <Stack.Screen name="music/explore/index" />
          <Stack.Screen name="music/search/index" />
          <Stack.Screen name="music/recap/index" />
          <Stack.Screen name="music/goals/index" />
          <Stack.Screen name="music/analytics/index" />
          <Stack.Screen name="journal/index" />
          <Stack.Screen name="journal/new" />
          <Stack.Screen name="journal/[id]" />
          <Stack.Screen name="knowledge/index" />
          <Stack.Screen name="countdown/index" />
          <Stack.Screen name="countdown/[id]" />
          <Stack.Screen name="gamification/index" />
          <Stack.Screen name="integrity/index" />
          <Stack.Screen name="strategy/index" />
          <Stack.Screen name="discipline/index" />
          <Stack.Screen name="feedback/index" />
          <Stack.Screen name="pages/index" />
          <Stack.Screen name="notes/index" />
          <Stack.Screen name="notes/[id]" />
          <Stack.Screen name="tasks/index" />
          <Stack.Screen name="travel/index" />
          <Stack.Screen name="travel/explore/index" />
          <Stack.Screen name="travel/explore/[category]" />
          <Stack.Screen name="travel/explore/expeditions/[slug]" />
          <Stack.Screen name="travel/explore/places/[slug]" />
          <Stack.Screen name="travel/explore/stories/[slug]" />
          <Stack.Screen name="travel/explore/gallery" />
          <Stack.Screen name="travel/explore/timeline" />
          <Stack.Screen name="travel/explore/bucket-list" />
          <Stack.Screen name="library/index" />
          <Stack.Screen name="library/[shelf]/index" />
          <Stack.Screen name="library/[shelf]/[slug]/index" />
          <Stack.Screen name="library/[shelf]/[slug]/read" />
          <Stack.Screen name="quick-note" />
          <Stack.Screen name="timeline" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="settings" />
        </Stack>
      </View>
      {showChrome && <BottomNav />}
      <MobileDrawer>
        <DrawerContent />
      </MobileDrawer>
      <CommandPalette />
    </>
  );
}