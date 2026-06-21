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
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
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
const NAV_BG_LIGHT = "#ffffff";
const NAV_BG_DARK = "#0a0a15";
const PILL_SOFT_LIGHT = "rgba(59, 130, 246, 0.14)";
const PILL_SOFT_DARK = "rgba(96, 165, 250, 0.18)";

const PILL_HORIZONTAL_INSET = 10;
const PILL_VERTICAL_OFFSET = 8;
const PILL_HEIGHT = 52;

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
  labelActiveColor,
  labelInactiveColor,
}: {
  tab: Tab;
  active: boolean;
  onPress: () => void;
  activeColor: string;
  inactiveColor: string;
  labelActiveColor: string;
  labelInactiveColor: string;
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
        { flex: 1, alignItems: "center", justifyContent: "center" },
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
          paddingHorizontal: 12,
          paddingVertical: 8,
          minHeight: 48,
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
            marginTop: 3,
            fontSize: 11,
            fontWeight: active ? "600" : "500",
            color: active ? labelActiveColor : labelInactiveColor,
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

function ActivePill({
  translateX,
  width,
  backgroundColor,
  pillScale,
}: {
  translateX: SharedValue<number>;
  width: number;
  backgroundColor: string;
  pillScale: SharedValue<number>;
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { scale: pillScale.value },
    ],
  }));

  const animatedBgStyle = useAnimatedStyle(() => ({
    opacity: pillScale.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top: PILL_VERTICAL_OFFSET,
          height: PILL_HEIGHT,
          width,
          borderRadius: 18,
          backgroundColor,
          zIndex: 0,
        } as ViewStyle,
        animatedStyle,
      ]}
    >
      <Animated.View
        style={[
          { flex: 1, borderRadius: 18, backgroundColor },
          animatedBgStyle,
        ]}
      />
    </Animated.View>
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

  const usableWidth =
    windowWidth - Math.max(insets.left, 0) - Math.max(insets.right, 0);
  const tabWidth = usableWidth / TABS.length;
  const pillWidth = Math.max(40, tabWidth - PILL_HORIZONTAL_INSET * 2);
  const tabOffset =
    Math.max(insets.left, 0) + activeIndex * tabWidth + PILL_HORIZONTAL_INSET;

  const pillX = useSharedValue(tabOffset);
  const pillScale = useSharedValue(1);

  useEffect(() => {
    pillX.value = withSpring(tabOffset, {
      stiffness: 260,
      damping: 24,
      mass: 0.9,
    });
  }, [tabOffset, pillX]);

  useEffect(() => {
    pillScale.value = withTiming(1, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [activeIndex, pillScale]);

  const activeColor = isDark ? ACTIVE_DARK : ACTIVE_LIGHT;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const labelActiveColor = activeColor;
  const labelInactiveColor = inactiveColor;
  const navBg = isDark ? NAV_BG_DARK : NAV_BG_LIGHT;
  const pillBg = isDark ? PILL_SOFT_DARK : PILL_SOFT_LIGHT;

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
          backgroundColor: navBg,
          paddingBottom: insets.bottom,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.45 : 0.08,
          shadowRadius: 12,
          elevation: 16,
          overflow: "visible",
        }}
      >
        <View
          style={{
            height: 68,
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: Math.max(insets.left, 0),
            paddingRight: Math.max(insets.right, 0),
            position: "relative",
          }}
        >
          <ActivePill
            translateX={pillX}
            width={pillWidth}
            backgroundColor={pillBg}
            pillScale={pillScale}
          />
          {TABS.map((tab) => (
            <View
              key={tab.id}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
              }}
            >
              <TabButton
                tab={tab}
                active={activeId === tab.id}
                onPress={() => onTabPress(tab)}
                activeColor={activeColor}
                inactiveColor={inactiveColor}
                labelActiveColor={labelActiveColor}
                labelInactiveColor={labelInactiveColor}
              />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
