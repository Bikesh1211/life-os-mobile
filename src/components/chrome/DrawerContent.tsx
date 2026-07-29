import { usePathname, useRouter } from "expo-router";
import {
  LayoutGrid,
  LogOut,
  MessageSquarePlus,
  Search,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { APP_NAME } from "@/constants/app";
import { useSession } from "@/core/auth/use-session";
import { PRIMARY_NAV_ITEMS, type FlatNavItem } from "@/core/navigation/registry";
import { useAppShellStore } from "@/core/stores/app-shell-store";

type SecondaryLink = {
  key: string;
  label: string;
  icon: LucideIcon;
  route?: string;
  action?: "search";
};

/** Everything not on the primary list stays one tap away through these. */
const SECONDARY_LINKS: SecondaryLink[] = [
  { key: "browse", label: "Browse all pages", icon: LayoutGrid, route: "/pages" },
  { key: "search", label: "Search", icon: Search, action: "search" },
];

const ACCOUNT_LINKS: SecondaryLink[] = [
  { key: "profile", label: "Profile", icon: User, route: "/profile" },
  { key: "settings", label: "Settings", icon: Settings, route: "/settings" },
  {
    key: "feedback",
    label: "Feedback",
    icon: MessageSquarePlus,
    route: "/feedback",
  },
];

export function DrawerContent() {
  const router = useRouter();
  const pathname = usePathname();
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);
  const openSpotlight = useAppShellStore((s) => s.openSpotlight);
  const { session, signOut } = useSession();

  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const navigate = (route: string) => {
    closeDrawer();
    router.navigate(route as never);
  };

  const handleSignOut = async () => {
    closeDrawer();
    await signOut();
    router.replace("/sign-in");
  };

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 12,
          borderBottomWidth: 1,
          borderBottomColor: divider,
        }}
      >
        <BrandLogo variant="mark" size={24} />
        <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>
          {APP_NAME}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingTop: 10, gap: 1 }}>
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavRow
              key={item.id}
              item={item}
              pathname={pathname}
              onPress={() => navigate(item.route)}
            />
          ))}
        </View>

        <View
          style={{
            height: 1,
            backgroundColor: divider,
            marginVertical: 10,
            marginHorizontal: 4,
          }}
        />

        <View style={{ gap: 1 }}>
          {SECONDARY_LINKS.map((link) => (
            <SimpleRow
              key={link.key}
              label={link.label}
              icon={link.icon}
              active={link.route ? pathname === link.route : false}
              onPress={() => {
                if (link.action === "search") {
                  closeDrawer();
                  openSpotlight();
                  return;
                }
                if (link.route) navigate(link.route);
              }}
            />
          ))}
        </View>

        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: 1.2,
            color: muted,
            paddingHorizontal: 12,
            paddingTop: 18,
            paddingBottom: 6,
          }}
        >
          Account
        </Text>
        <View style={{ gap: 1 }}>
          {ACCOUNT_LINKS.map((link) => (
            <SimpleRow
              key={link.key}
              label={link.label}
              icon={link.icon}
              active={pathname === link.route}
              onPress={() => link.route && navigate(link.route)}
            />
          ))}
        </View>
      </ScrollView>

      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: divider,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 16,
          gap: 8,
        }}
      >
        {session?.user?.email ? (
          <Text
            numberOfLines={1}
            style={{ fontSize: 12, color: muted, paddingHorizontal: 4 }}
          >
            {session.user.email}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={handleSignOut}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            backgroundColor: pressed
              ? isDark
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.04)"
              : "transparent",
          })}
        >
          <LogOut size={18} strokeWidth={1.75} color={fg} />
          <Text style={{ fontSize: 14, fontWeight: "500", color: fg }}>
            Sign out
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function NavRow({
  item,
  pathname,
  onPress,
}: {
  item: FlatNavItem;
  pathname: string;
  onPress: () => void;
}) {
  // "/" would prefix-match everything, so the dashboard matches exactly.
  const active =
    item.route === "/"
      ? pathname === "/"
      : pathname === item.route || pathname.startsWith(`${item.route}/`);

  return (
    <Row
      label={item.label}
      renderIcon={(color, strokeWidth) =>
        item.icon({ size: 18, color, strokeWidth })
      }
      active={active}
      onPress={onPress}
    />
  );
}

function SimpleRow({
  label,
  icon: Icon,
  active,
  onPress,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Row
      label={label}
      renderIcon={(color, strokeWidth) => (
        <Icon size={18} color={color} strokeWidth={strokeWidth} />
      )}
      active={active}
      onPress={onPress}
    />
  );
}

function Row({
  label,
  renderIcon,
  active,
  onPress,
}: {
  label: string;
  renderIcon: (color: string, strokeWidth: number) => React.ReactNode;
  active: boolean;
  onPress: () => void;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const hoverBg = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
  const activeBg = isDark ? "rgba(59,130,246,0.1)" : "rgba(59,130,246,0.08)";
  const activeFg = isDark ? "#60a5fa" : "#2563eb";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? hoverBg : active ? activeBg : "transparent",
        borderRadius: 8,
      })}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      >
        {renderIcon(active ? activeFg : muted, active ? 2.5 : 1.75)}
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: 14,
            fontWeight: active ? "600" : "500",
            color: active ? activeFg : fg,
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
