import { usePathname, useRouter } from "expo-router";
import { Image } from "expo-image";
import { Bell, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSession } from "@/core/auth/use-session";
import { APP_NAME_SHORT, ROUTES } from "@/constants/app";
import { NAVBAR_HEIGHT } from "@/constants/chrome";

const BELL_DOT_UNREAD = 3;

const NAV_BG_LIGHT = "#ffffff";
const NAV_BG_DARK = "#0a0a15";
const BORDER_LIGHT = "rgba(0,0,0,0.06)";
const BORDER_DARK = "rgba(255,255,255,0.08)";
const LOGO_BG_LIGHT = "#3b82f6";
const LOGO_BG_DARK = "#3b82f6";

const MODULE_NAMES: { prefix: string; name: string }[] = [
  { prefix: "/quick-note", name: "Quick Note" },
  { prefix: "/finance", name: "Finance" },
  { prefix: "/habits", name: "Habits" },
  { prefix: "/journal", name: "Journal" },
  { prefix: "/knowledge", name: "Knowledge Vault" },
  { prefix: "/music", name: "Music" },
  { prefix: "/notes", name: "Notes" },
  { prefix: "/tasks", name: "Tasks" },
  { prefix: "/travel", name: "Travel" },
  { prefix: "/goals", name: "Goals" },
  { prefix: "/timeline", name: "Timeline" },
  { prefix: "/profile", name: "Profile" },
  { prefix: "/settings", name: "Settings" },
  { prefix: "/", name: "Hub" },
];

function getModuleName(pathname: string | null): string {
  if (!pathname) return "Hub";
  for (const m of MODULE_NAMES) {
    if (m.prefix === "/") continue;
    if (pathname === m.prefix || pathname.startsWith(`${m.prefix}/`)) {
      return m.name;
    }
  }
  if (pathname === "/") return "Hub";
  return "Hub";
}

export function TopNavBar() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();
  const pathname = usePathname();
  const { session } = useSession();
  const [notifOpen, setNotifOpen] = useState(false);

  const bg = isDark ? NAV_BG_DARK : NAV_BG_LIGHT;
  const border = isDark ? BORDER_DARK : BORDER_LIGHT;
  const fg = isDark ? "#ffffff" : "#111827";
  const avatarBg = isDark ? "#1f2937" : "#e5e7eb";
  const logoBg = isDark ? LOGO_BG_DARK : LOGO_BG_LIGHT;

  const moduleName = useMemo(() => getModuleName(pathname), [pathname]);
  const logoInitial = (APP_NAME_SHORT.charAt(0) || "L").toUpperCase();

  const avatarUrl =
    (session?.user?.user_metadata?.avatar_url as string | undefined) ?? null;
  const displayName =
    (session?.user?.user_metadata?.full_name as string | undefined) ??
    session?.user?.email ??
    "You";
  const initial = (displayName.trim().charAt(0) || "L").toUpperCase();

  return (
    <>
      <View
        accessibilityLabel="Top navigation"
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
        }}
      >
        <View
          style={{
            paddingTop: insets.top,
            backgroundColor: bg,
            borderBottomWidth: 1,
            borderBottomColor: border,
          }}
        >
          <View
            style={{
              height: NAVBAR_HEIGHT,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 12,
              gap: 12,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                flex: 1,
                minWidth: 0,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Go to ${APP_NAME_SHORT} home`}
                onPress={() => router.navigate(ROUTES.HOME as never)}
                hitSlop={6}
                style={({ pressed }) => ({
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: logoBg,
                  shadowColor: logoBg,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: pressed ? 0.20 : 0.35,
                  shadowRadius: 4,
                  elevation: 3,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "800",
                    color: "#ffffff",
                    includeFontPadding: false,
                    lineHeight: 18,
                  }}
                >
                  {logoInitial}
                </Text>
              </Pressable>
              <Text
                accessibilityRole="header"
                accessibilityLabel={`Current section: ${moduleName}`}
                numberOfLines={1}
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: fg,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {moduleName}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                BELL_DOT_UNREAD > 0
                  ? `Notifications, ${BELL_DOT_UNREAD} unread`
                  : "Notifications"
              }
              onPress={() => setNotifOpen(true)}
              hitSlop={8}
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.05)"
                  : "rgba(0,0,0,0.04)",
              }}
            >
              <Bell size={20} color={fg} />
              {BELL_DOT_UNREAD > 0 ? (
                <View
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    minWidth: 16,
                    height: 16,
                    borderRadius: 8,
                    paddingHorizontal: 4,
                    backgroundColor: "#ef4444",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    borderColor: bg,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "700",
                      color: "#ffffff",
                    }}
                  >
                    {BELL_DOT_UNREAD > 9 ? "9+" : BELL_DOT_UNREAD}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              onPress={() => router.navigate("/profile" as never)}
              hitSlop={8}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingHorizontal: 6,
                paddingVertical: 4,
                borderRadius: 999,
              }}
            >
              <Avatar
                url={avatarUrl}
                initial={initial}
                size={32}
                bg={avatarBg}
                fg={fg}
              />
            </Pressable>
            </View>
          </View>
        </View>
      </View>

      <NotificationsSheet
        visible={notifOpen}
        onClose={() => setNotifOpen(false)}
      />
    </>
  );
}

function Avatar({
  url,
  initial,
  size,
  bg,
  fg,
}: {
  url: string | null;
  initial: string;
  size: number;
  bg: string;
  fg: string;
}) {
  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
        }}
        contentFit="cover"
        accessibilityLabel="Profile photo"
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: fg === "#ffffff" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
      }}
    >
      <Text style={{ fontSize: size * 0.42, fontWeight: "700", color: fg }}>
        {initial}
      </Text>
    </View>
  );
}

function NotificationsSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            accessibilityLabel="Dismiss"
            onPress={onClose}
            style={{ flex: 1 }}
          />
          <View
            style={{
              backgroundColor: cardBg,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: 24,
              maxHeight: "80%",
            }}
          >
            <View style={{ alignItems: "center", paddingVertical: 8 }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: muted,
                  opacity: 0.4,
                }}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 8,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: "700", color: fg }}>
                Notifications
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={onClose}
                hitSlop={8}
                style={{
                  padding: 6,
                  borderRadius: 999,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.04)",
                }}
              >
                <X size={18} color={muted} />
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={{ paddingVertical: 12, gap: 8 }}
            >
              <EmptyNotifications isDark={isDark} fg={fg} muted={muted} divider={divider} />
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function EmptyNotifications({
  isDark,
  fg,
  muted,
  divider,
}: {
  isDark: boolean;
  fg: string;
  muted: string;
  divider: string;
}) {
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: 40,
        paddingHorizontal: 24,
        borderTopWidth: 1,
        borderTopColor: divider,
      }}
    >
      <Bell size={36} color={muted} style={{ opacity: 0.5, marginBottom: 12 }} />
      <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>
        No notifications yet
      </Text>
      <Text
        style={{
          fontSize: 12,
          color: muted,
          marginTop: 4,
          textAlign: "center",
        }}
      >
        You&apos;re all caught up. We&apos;ll let you know when something new happens.
      </Text>
    </View>
  );
}
