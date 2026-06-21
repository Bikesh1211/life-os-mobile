import {
  Coins,
  History,
  Home,
  Menu,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { usePathname, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import {
  Pressable,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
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
  {
    id: "finance",
    label: "Finance",
    href: ROUTES.FINANCE,
    icon: Coins,
    kind: "route",
  },
  {
    id: "quick-note",
    label: "Quick Note",
    href: ROUTES.QUICK_NOTE,
    icon: Zap,
    kind: "route",
  },
  {
    id: "timeline",
    label: "Timeline",
    href: ROUTES.TIMELINE,
    icon: History,
    kind: "route",
  },
  { id: "more", label: "More", href: "", icon: Menu, kind: "drawer" },
];

const ACTIVE_LIGHT = "#3b82f6";
const ACTIVE_DARK = "#60a5fa";
const INACTIVE_LIGHT = "#6b7280";
const INACTIVE_DARK = "#9ca3af";

const SURFACE_LIGHT = "#ffffff";
const SURFACE_DARK = "#0a0a15";
const SURFACE_BORDER_LIGHT = "rgba(17, 24, 39, 0.06)";
const SURFACE_BORDER_DARK = "rgba(255, 255, 255, 0.08)";

const NAV_HEIGHT = 64;
const NAV_TOP_RADIUS = 24;
const UNDERLINE_WIDTH = 28;
const UNDERLINE_HEIGHT = 3;
const UNDERLINE_BOTTOM = 8;

function useActiveTabId(
  pathname: string | null,
  drawerOpen: boolean,
): string | undefined {
  return useMemo(() => {
    if (drawerOpen) return "more";
    if (!pathname) return undefined;
    for (const t of TABS) {
      if (t.kind !== "route") continue;
      if (t.href === "/" && pathname === "/") return t.id;
      if (t.href !== "/" && pathname.startsWith(t.href)) return t.id;
    }
    return undefined;
  }, [pathname, drawerOpen]);
}

function TabButton({
  tab,
  active,
  onPress,
  activeColor,
  inactiveColor,
}: {
  tab: Tab;
  active: boolean;
  onPress: () => void;
  activeColor: string;
  inactiveColor: string;
}) {
  const scale = useSharedValue(1);
  const Icon = tab.icon;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    scale.value = withSpring(0.92, { stiffness: 320, damping: 18 });
  }, [scale]);
  const handlePressOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    scale.value = withSpring(1, { stiffness: 320, damping: 18 });
  }, [scale]);

  return (
    <Animated.View
      style={[
        {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1,
        },
        animatedStyle,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: active }}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 8,
          paddingHorizontal: 4,
          minHeight: 48,
          minWidth: 48,
        }}
      >
        <Icon
          size={22}
          strokeWidth={active ? 2.5 : 1.75}
          color={active ? activeColor : inactiveColor}
        />
        <Animated.Text
          numberOfLines={1}
          style={{
            marginTop: 4,
            fontSize: 11,
            fontWeight: active ? "700" : "500",
            color: active ? activeColor : inactiveColor,
            includeFontPadding: false,
            lineHeight: 14,
          }}
        >
          {tab.label}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

function ActiveUnderline({
  translateX,
  width,
  color,
}: {
  translateX: SharedValue<number>;
  width: number;
  color: string;
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          bottom: UNDERLINE_BOTTOM,
          left: 0,
          width,
          height: UNDERLINE_HEIGHT,
          borderRadius: UNDERLINE_HEIGHT / 2,
          backgroundColor: color,
          zIndex: 2,
        },
        animatedStyle,
      ]}
    />
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const drawerOpen = useAppShellStore((s) => s.drawerOpen);
  const toggleDrawer = useAppShellStore((s) => s.toggleDrawer);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { width: windowWidth } = useWindowDimensions();

  const activeId = useActiveTabId(pathname, drawerOpen);
  const activeIndex = useMemo(
    () => Math.max(0, TABS.findIndex((t) => t.id === activeId)),
    [activeId],
  );

  const usableWidth = windowWidth;
  const tabWidth = usableWidth / TABS.length;

  const targetUnderlineX =
    activeIndex * tabWidth + (tabWidth - UNDERLINE_WIDTH) / 2;
  const underlineX = useSharedValue(targetUnderlineX);

  useEffect(() => {
    underlineX.value = withSpring(targetUnderlineX, {
      stiffness: 260,
      damping: 24,
      mass: 0.9,
    });
  }, [targetUnderlineX, underlineX]);

  const activeColor = isDark ? ACTIVE_DARK : ACTIVE_LIGHT;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const surface = isDark ? SURFACE_DARK : SURFACE_LIGHT;
  const surfaceBorder = isDark
    ? SURFACE_BORDER_DARK
    : SURFACE_BORDER_LIGHT;

  const onTabPress = useCallback(
    (tab: Tab) => {
      if (tab.kind === "drawer") {
        toggleDrawer();
        return;
      }
      router.navigate(tab.href as never);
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
          height: NAV_HEIGHT,
          paddingBottom: Math.max(insets.bottom, 0),
          backgroundColor: surface,
          borderTopWidth: 1,
          borderTopColor: surfaceBorder,
          borderTopLeftRadius: NAV_TOP_RADIUS,
          borderTopRightRadius: NAV_TOP_RADIUS,
          flexDirection: "row",
          alignItems: "center",
          position: "relative",
        }}
      >
        <ActiveUnderline
          translateX={underlineX}
          width={UNDERLINE_WIDTH}
          color={activeColor}
        />
        {TABS.map((tab) => (
          <TabButton
            key={tab.id}
            tab={tab}
            active={activeId === tab.id}
            onPress={() => onTabPress(tab)}
            activeColor={activeColor}
            inactiveColor={inactiveColor}
          />
        ))}
      </View>
    </View>
  );
}
