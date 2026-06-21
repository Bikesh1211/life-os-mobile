import { useRouter } from "expo-router";
import { Image } from "expo-image";
import {
  ChevronLeft,
  LogOut,
  Mail,
  Settings as SettingsIcon,
  User,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSession } from "@/core/auth/use-session";
import { useChromeInsets } from "@/constants/chrome";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentBottom } = useChromeInsets();

  const meta = (session?.user?.user_metadata ?? {}) as Record<string, unknown>;
  const initialName =
    typeof meta.full_name === "string" && meta.full_name.length > 0
      ? meta.full_name
      : typeof meta.name === "string" && meta.name.length > 0
        ? meta.name
        : "";
  const avatarUrl =
    typeof meta.avatar_url === "string" ? meta.avatar_url : null;

  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6";
  const errorColor = "#ef4444";
  const initials = ((name || session?.user?.email || "L").charAt(0) || "L").toUpperCase();

  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === initialName) return;
    setSaving(true);
    try {
      const { getSupabase } = await import("@/core/supabase/client");
      const { error } = await getSupabase().auth.updateUser({
        data: { ...meta, full_name: trimmed },
      });
      if (error) {
        Alert.alert("Could not save", error.message);
      }
    } catch (e) {
      Alert.alert("Could not save", e instanceof Error ? e.message : "Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign out?", "You'll need to sign in again to use Life OS.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          setSignedOut(true);
          try {
            const { getSupabase } = await import("@/core/supabase/client");
            await getSupabase().auth.signOut();
            router.replace("/sign-in" as never);
          } catch (e) {
            setSignedOut(false);
            Alert.alert("Sign out failed", e instanceof Error ? e.message : "Unknown error");
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 8,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          hitSlop={8}
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: fieldBg,
          }}
        >
          <ChevronLeft size={20} color={fg} />
        </Pressable>
        <Text style={{ fontSize: 20, fontWeight: "700", color: fg }}>
          Profile
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: contentBottom + 24,
          gap: 16,
        }}
      >
        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border,
            padding: 20,
            alignItems: "center",
          }}
        >
          {avatarUrl ? (
            <AvatarImage url={avatarUrl} initials={initials} size={88} isDark={isDark} fg={fg} />
          ) : (
            <InitialsAvatar initials={initials} size={88} isDark={isDark} fg={fg} />
          )}
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: fg,
              marginTop: 12,
            }}
          >
            {name || session?.user?.email || "You"}
          </Text>
          {session?.user?.email ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
              }}
            >
              <Mail size={12} color={muted} />
              <Text style={{ fontSize: 12, color: muted }}>
                {session.user.email}
              </Text>
            </View>
          ) : null}
        </View>

        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border,
            padding: 16,
            gap: 12,
          }}
        >
          <FieldLabel icon={User} label="Display name" fg={fg} muted={muted} />
          <TextInput
            accessibilityLabel="Display name"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={muted}
            style={{
              color: fg,
              fontSize: 15,
              backgroundColor: fieldBg,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={handleSaveName}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save name"
            onPress={handleSaveName}
            disabled={saving || name.trim() === initialName}
            style={{
              paddingVertical: 10,
              borderRadius: 10,
              alignItems: "center",
              backgroundColor: "#3b82f6",
              opacity: saving || name.trim() === initialName ? 0.5 : 1,
            }}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "700" }}>
                Save name
              </Text>
            )}
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => router.push("/settings" as never)}
          style={{
            backgroundColor: cardBg,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: isDark ? "rgba(59,130,246,0.15)" : "#dbeafe",
            }}
          >
            <SettingsIcon size={18} color={isDark ? "#60a5fa" : "#2563eb"} />
          </View>
          <Text style={{ flex: 1, fontSize: 15, fontWeight: "600", color: fg }}>
            Settings
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={handleSignOut}
          disabled={signedOut}
          style={{
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: "center",
            backgroundColor: "rgba(239,68,68,0.12)",
            opacity: signedOut ? 0.6 : 1,
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {signedOut ? (
            <ActivityIndicator size="small" color={errorColor} />
          ) : (
            <LogOut size={18} color={errorColor} />
          )}
          <Text style={{ color: errorColor, fontSize: 15, fontWeight: "700" }}>
            {signedOut ? "Signing out…" : "Sign out"}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function FieldLabel({
  icon: Icon,
  label,
  fg,
  muted,
}: {
  icon: typeof User;
  label: string;
  fg: string;
  muted: string;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Icon size={14} color={muted} />
      <Text style={{ fontSize: 12, fontWeight: "600", color: muted }}>
        {label}
      </Text>
    </View>
  );
}

function AvatarImage({
  url,
  initials,
  size,
  isDark,
  fg,
}: {
  url: string;
  initials: string;
  size: number;
  isDark: boolean;
  fg: string;
}) {
  return (
    <Image
      source={{ uri: url }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: isDark ? "#1f2937" : "#e5e7eb",
      }}
      contentFit="cover"
      accessibilityLabel="Profile photo"
      onError={() => {}}
    />
  );
}

function InitialsAvatar({
  initials,
  size,
  isDark,
  fg,
}: {
  initials: string;
  size: number;
  isDark: boolean;
  fg: string;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: isDark ? "#1f2937" : "#e5e7eb",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
      }}
    >
      <Text style={{ fontSize: size * 0.4, fontWeight: "700", color: fg }}>
        {initials}
      </Text>
    </View>
  );
}
