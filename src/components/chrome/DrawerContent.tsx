import { useState } from "react";
import { usePathname, useRouter } from "expo-router";
import { ChevronRight, LogOut } from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { APP_NAME } from "@/constants/app";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useSession } from "@/core/auth/use-session";
import { useAppShellStore } from "@/core/stores/app-shell-store";
import {
  navigation,
  type NavItem,
  type NavGroup,
} from "@/core/navigation";

const SPECIAL_GROUPS = new Set(["Favorites"]);
const IGNORE_GROUPS = new Set(["Favorites"]);

function DrawerNavItem({
  item,
  depth = 0,
  onNavigate,
  onToggle,
  isOpen,
  hasChildren,
}: {
  item: NavItem;
  depth?: number;
  onNavigate: (route: string) => void;
  onToggle?: () => void;
  isOpen?: boolean;
  hasChildren?: boolean;
}) {
  const pathname = usePathname();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const hoverBg = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
  const activeBg = isDark
    ? "rgba(59,130,246,0.1)"
    : "rgba(59,130,246,0.08)";
  const activeFg = isDark ? "#60a5fa" : "#2563eb";

  const isActive =
    pathname === item.route || pathname.startsWith(item.route + "/");
  const Icon = item.icon;

  const content = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginLeft: depth * 16,
      }}
    >
      <Icon
        size={18}
        strokeWidth={isActive ? 2.5 : 1.75}
        color={isActive ? activeFg : muted}
      />
      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          fontSize: depth > 0 ? 13 : 14,
          fontWeight: isActive ? "600" : "500",
          color: isActive ? activeFg : fg,
        }}
      >
        {item.label}
      </Text>
      {hasChildren && (
        <ChevronRight
          size={14}
          color={muted}
          style={{
            transform: [{ rotate: isOpen ? "90deg" : "0deg" }],
          }}
        />
      )}
    </View>
  );

  if (hasChildren && onToggle) {
    return (
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => ({
          backgroundColor: pressed
            ? hoverBg
            : isActive
              ? activeBg
              : "transparent",
          borderRadius: 8,
        })}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => onNavigate(item.route)}
      style={({ pressed }) => ({
        backgroundColor: pressed
          ? hoverBg
          : isActive
            ? activeBg
            : "transparent",
        borderRadius: 8,
      })}
    >
      {content}
    </Pressable>
  );
}

function DrawerGroupSection({ group }: { group: NavGroup }) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const pathname = usePathname();
  const router = useRouter();
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);

  const isSpecial = SPECIAL_GROUPS.has(group.label);

  const hasActiveItem = group.items.some((item) => {
    if (pathname === item.route || pathname.startsWith(item.route + "/"))
      return true;
    return (
      item.children?.some(
        (c) => pathname === c.route || pathname.startsWith(c.route + "/"),
      ) ?? false
    );
  });

  const [open, setOpen] = useState(isSpecial || hasActiveItem);

  const handleNavigate = (route: string) => {
    closeDrawer();
    router.navigate(route as never);
  };

  if (IGNORE_GROUPS.has(group.label) && group.items.length === 0) {
    return null;
  }

  return (
    <View style={{ marginBottom: 4 }}>
      <Pressable
        onPress={isSpecial ? undefined : () => setOpen((o) => !o)}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 12,
          paddingTop: 14,
          paddingBottom: 6,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        {!isSpecial && (
          <ChevronRight
            size={10}
            strokeWidth={1.5}
            color={muted}
            style={{
              transform: [{ rotate: open ? "90deg" : "0deg" }],
            }}
          />
        )}
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: 1.2,
            color: muted,
          }}
        >
          {group.label}
        </Text>
      </Pressable>

      {open && (
        <View style={{ paddingHorizontal: 4, gap: 1 }}>
          {group.items.map((item) => {
            if (item.children && item.children.length > 0) {
              return (
                <DrawerParentItem
                  key={item.featureId}
                  item={item}
                  onNavigate={handleNavigate}
                  depth={0}
                />
              );
            }
            return (
              <DrawerNavItem
                key={item.featureId}
                item={item}
                onNavigate={handleNavigate}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}

function DrawerParentItem({
  item,
  depth = 0,
  onNavigate,
}: {
  item: NavItem;
  depth?: number;
  onNavigate: (route: string) => void;
}) {
  const pathname = usePathname();
  const hasActiveChild =
    item.children?.some(
      (c) => pathname === c.route || pathname.startsWith(c.route + "/"),
    ) ?? false;
  const [open, setOpen] = useState(hasActiveChild);

  const handleToggle = () => setOpen((o) => !o);

  return (
    <View>
      <DrawerNavItem
        item={item}
        depth={depth}
        onNavigate={onNavigate}
        onToggle={handleToggle}
        isOpen={open}
        hasChildren
      />
      {open && (
        <View style={{ gap: 1 }}>
          {item.children?.map((child) => (
            <DrawerNavItem
              key={child.featureId}
              item={child}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export function DrawerContent() {
  const router = useRouter();
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);
  const { session, signOut } = useSession();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const handleSignOut = async () => {
    closeDrawer();
    await signOut();
    router.replace("/sign-in");
  };

  const groups = navigation.filter(
    (g) => !IGNORE_GROUPS.has(g.label) || g.items.length > 0,
  );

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
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: fg,
          }}
        >
          {APP_NAME}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {groups.map((group) => (
          <DrawerGroupSection key={group.label} group={group} />
        ))}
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
            style={{
              fontSize: 12,
              color: muted,
              paddingHorizontal: 4,
            }}
            numberOfLines={1}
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
          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: fg,
            }}
          >
            Sign out
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
