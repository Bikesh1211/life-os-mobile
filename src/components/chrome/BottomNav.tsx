import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import { Coins, Home, Plus, Search, Timeline } from "lucide-react-native";
import { useCallback, useMemo } from "react";
import { Pressable, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useAppShellStore } from "@/core/stores/app-shell-store";

type Tab = {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
  kind: "route" | "action";
};

const TABS: Tab[] = [
  { id: "home", label: "Home", href: "/", icon: Home, kind: "route" },
  { id: "finance", label: "Finance", href: "/finance", icon: Coins, kind: "route" },
  {
    id: "quick-note",
    label: "Quick Note",
    href: "/quick-note",
    icon: Plus,
    kind: "route",
  },
  { id: "timeline", label: "Timeline", href: "/timeline", icon: Timeline, kind: "route" },
  { id: "search", label: "Search", href: "", icon: Search, kind: "action" },
];

const ACTIVE_LIGHT = "#3b82f6";
const ACTIVE_DARK = "#60a5fa";
const INACTIVE_LIGHT = "#6b7280";
const INACTIVE_DARK = "#9ca3af";

const NAV_HEIGHT = 68;

function useActiveTabId(pathname: string | null): string | undefined {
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

function DotIndicator({ color, visible }: { color: string; visible: boolean }) {
  if (!visible) return null;

  return (
    <View
      style={{
        position: "absolute",
        bottom: 8,
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: color,
      }}
    />
  );
}

function CenterTabButton({
  tab,
  onPress,
}: {
  tab: Tab;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const Icon = tab.icon;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.9, { stiffness: 320, damping: 18 });
  }, [scale]);
  const handlePressOut = useCallback(() => {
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
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <LinearGradient
          colors={["#3b82f6", "#2563eb"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#3b82f6",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.4,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Icon size={22} strokeWidth={2.5} color="#ffffff" />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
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
    scale.value = withSpring(0.92, { stiffness: 320, damping: 18 });
  }, [scale]);
  const handlePressOut = useCallback(() => {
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
          minHeight: 48,
          minWidth: 48,
        }}
      >
        <Icon
          size={22}
          strokeWidth={active ? 2.5 : 1.75}
          color={active ? activeColor : inactiveColor}
        />
        <DotIndicator color={activeColor} visible={active} />
      </Pressable>
    </Animated.View>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const openSpotlight = useAppShellStore((s) => s.openSpotlight);

  const activeId = useActiveTabId(pathname);

  const activeColor = isDark ? ACTIVE_DARK : ACTIVE_LIGHT;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;

  const onTabPress = useCallback(
    (tab: Tab) => {
      if (tab.kind === "action") {
        openSpotlight();
        return;
      }
      router.navigate(tab.href as never);
    },
    [router, openSpotlight],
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
      <BlurView
        intensity={80}
        tint={isDark ? "dark" : "light"}
        style={{
          borderTopWidth: 1,
          borderTopColor: isDark
            ? "rgba(255, 255, 255, 0.06)"
            : "rgba(0, 0, 0, 0.08)",
          paddingBottom: Math.max(insets.bottom, 0),
        }}
      >
        <View
          style={{
            height: NAV_HEIGHT,
            flexDirection: "row",
            alignItems: "center",
            position: "relative",
          }}
        >
          {TABS.map((tab) =>
            tab.id === "quick-note" ? (
              <CenterTabButton
                key={tab.id}
                tab={tab}
                onPress={() => onTabPress(tab)}
              />
            ) : (
              <TabButton
                key={tab.id}
                tab={tab}
                active={activeId === tab.id}
                onPress={() => onTabPress(tab)}
                activeColor={activeColor}
                inactiveColor={inactiveColor}
              />
            ),
          )}
        </View>
      </BlurView>
    </View>
  );
}
