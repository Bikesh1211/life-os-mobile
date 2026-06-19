import { Coins, History, Home, Menu, Zap, type LucideIcon } from "lucide-react-native";
import { usePathname, useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { Pressable, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ROUTES } from "@/constants/app";
import { useAppShellStore } from "@/core/stores/app-shell-store";

type Tab = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  kind: "route" | "drawer";
};

const TABS: Tab[] = [
  { id: "home", label: "Home", href: ROUTES.HOME, icon: Home, kind: "route" },
  { id: "finance", label: "Finance", href: ROUTES.FINANCE, icon: Coins, kind: "route" },
  { id: "quick-note", label: "Quick Note", href: ROUTES.QUICK_NOTE, icon: Zap, kind: "route" },
  { id: "timeline", label: "Timeline", href: ROUTES.TIMELINE, icon: History, kind: "route" },
  { id: "more", label: "More", href: "", icon: Menu, kind: "drawer" },
];

const ACTIVE_LIGHT = "#3b82f6";
const ACTIVE_DARK = "#60a5fa";
const INACTIVE_LIGHT = "#6b7280";
const INACTIVE_DARK = "#9ca3af";
const NAV_BG_LIGHT = "rgba(255, 255, 255, 0.92)";
const NAV_BG_DARK = "rgba(10, 10, 15, 0.92)";
const DIVIDER_LIGHT = "rgba(0, 0, 0, 0.08)";
const DIVIDER_DARK = "rgba(255, 255, 255, 0.06)";

function useActiveTab(pathname: string | null): string | undefined {
  return useMemo(() => {
    if (!pathname) return undefined;
    for (const t of TABS) {
      if (t.kind !== "route") continue;
      if (t.href === "/" && pathname === "/") return t.id;
      if (t.href !== "/" && pathname.startsWith(t.href)) return t.id;
    }
    return undefined;
  }, [pathname]);
}

function TabButton({
  tab,
  active,
  onPress,
}: {
  tab: Tab;
  active: boolean;
  onPress: () => void;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const activeColor = isDark ? ACTIVE_DARK : ACTIVE_LIGHT;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;

  const scale = useSharedValue(1);
  const Icon = tab.icon;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    scale.value = withSpring(0.96, { stiffness: 300, damping: 20 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    scale.value = withSpring(1, { stiffness: 300, damping: 20 });
  }, [scale]);

  return (
    <Animated.View style={[{ flex: 1 }, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: active }}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{
          height: "100%",
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon
          size={22}
          strokeWidth={active ? 2.5 : 1.75}
          color={active ? activeColor : inactiveColor}
        />
        {active ? (
          <View
            style={{
              marginTop: 2,
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: activeColor,
            }}
          />
        ) : (
          <View style={{ marginTop: 2, height: 4 }} />
        )}
      </Pressable>
    </Animated.View>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const activeTab = useActiveTab(pathname);
  const toggleDrawer = useAppShellStore((s) => s.toggleDrawer);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const onTabPress = useCallback(
    (tab: Tab) => {
      if (tab.kind === "drawer") {
        toggleDrawer();
        return;
      }
      router.push(tab.href as never);
    },
    [router, toggleDrawer],
  );

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        pointerEvents: "box-none",
      }}
    >
      <View
        style={{
          backgroundColor: isDark ? NAV_BG_DARK : NAV_BG_LIGHT,
          borderTopWidth: 1,
          borderTopColor: isDark ? DIVIDER_DARK : DIVIDER_LIGHT,
          paddingBottom: insets.bottom,
        }}
      >
        <View
          style={{
            height: 68,
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: Math.max(insets.left, 0),
            paddingRight: Math.max(insets.right, 0),
          }}
        >
          {TABS.map((tab) => (
            <TabButton
              key={tab.id}
              tab={tab}
              active={activeTab === tab.id}
              onPress={() => onTabPress(tab)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}