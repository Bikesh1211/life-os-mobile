import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { Bell, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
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
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSession } from "@/core/auth/use-session";
import { useScrollStore } from "@/core/stores/scroll-store";
import { NAVBAR_HEIGHT } from "@/constants/chrome";

const SHOW_THRESHOLD = 12;
const HIDE_THRESHOLD = 64;
const ANIMATION_MS = 220;
const BELL_DOT_UNREAD = 3;

const NAV_BG_LIGHT = "rgba(255,255,255,0.88)";
const NAV_BG_DARK = "rgba(10,10,21,0.88)";
const BORDER_LIGHT = "rgba(0,0,0,0.06)";
const BORDER_DARK = "rgba(255,255,255,0.08)";

export function TopNavBar() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();
  const { session } = useSession();

  const scrollY = useScrollStore((s) => s.scrollY);
  const lastScrollYRef = useRef(0);
  const translateY = useSharedValue(0);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const last = lastScrollYRef.current;
    const delta = scrollY - last;
    const scrollingDown = delta > 0;
    const scrollingUp = delta < 0;

    if (scrollY <= 0) {
      translateY.value = withTiming(0, { duration: ANIMATION_MS, easing: Easing.out(Easing.cubic) });
    } else if (scrollingDown && scrollY > HIDE_THRESHOLD) {
      translateY.value = withTiming(-(insets.top + NAVBAR_HEIGHT), {
        duration: ANIMATION_MS,
        easing: Easing.in(Easing.cubic),
      });
    } else if (scrollingUp && delta < -SHOW_THRESHOLD) {
      translateY.value = withTiming(0, { duration: ANIMATION_MS, easing: Easing.out(Easing.cubic) });
    }

    lastScrollYRef.current = scrollY;
  }, [scrollY, translateY, insets.top]);

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const bg = isDark ? NAV_BG_DARK : NAV_BG_LIGHT;
  const border = isDark ? BORDER_DARK : BORDER_LIGHT;
  const fg = isDark ? "#ffffff" : "#111827";
  const avatarBg = isDark ? "#1f2937" : "#e5e7eb";

  const avatarUrl =
    (session?.user?.user_metadata?.avatar_url as string | undefined) ?? null;
  const displayName =
    (session?.user?.user_metadata?.full_name as string | undefined) ??
    session?.user?.email ??
    "You";
  const initial = (displayName.trim().charAt(0) || "L").toUpperCase();

  return (
    <>
      <Animated.View
        accessibilityLabel="Top navigation"
        pointerEvents="box-none"
        style={[
          {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 60,
          },
          barStyle,
        ]}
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
              justifyContent: "flex-end",
              paddingHorizontal: 12,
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
              onPress={() => router.push("/profile" as never)}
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
      </Animated.View>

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
