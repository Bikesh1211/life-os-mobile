import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { signUpWithPassword } from "@/core/auth/auth-api";

export default function SignUp() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (!email || !password) return;
    setError(null);
    setLoading(true);
    try {
      await signUpWithPassword(email, password, fullName.trim() || undefined);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
      setLoading(false);
    }
  }

  const fg = isDark ? "#ffffff" : "#0f172a";
  const muted = isDark ? "#9ca3af" : "#5C5F66";
  const cardBg = isDark ? "rgba(20,21,23,0.7)" : "rgba(255,255,255,0.85)";
  const inputBg = isDark ? "rgba(26,27,30,0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";
  const inputText = isDark ? "#C1C2C5" : "#1A1B1E";

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        paddingTop: insets.top + 24,
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 16,
          padding: 24,
          gap: 16,
          backgroundColor: cardBg,
          borderWidth: 1,
          borderColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "700", color: fg, textAlign: "center" }}>
          Create your account
        </Text>
        <View style={{ gap: 12 }}>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            placeholder="Full name (optional)"
            placeholderTextColor={muted}
            style={{ borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, backgroundColor: inputBg, borderWidth: 1, borderColor: inputBorder, color: inputText }}
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={muted}
            style={{ borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, backgroundColor: inputBg, borderWidth: 1, borderColor: inputBorder, color: inputText }}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Password (min 6 characters)"
            placeholderTextColor={muted}
            style={{ borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, backgroundColor: inputBg, borderWidth: 1, borderColor: inputBorder, color: inputText }}
          />
        </View>
        {error ? <Text style={{ color: "#ef4444", fontSize: 14 }}>{error}</Text> : null}
        <Pressable
          onPress={handleSignUp}
          disabled={loading || !email || !password}
          style={{ backgroundColor: "#6366f1", borderRadius: 12, paddingVertical: 14, alignItems: "center", opacity: loading ? 0.85 : 1 }}
        >
          {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={{ color: "#ffffff", fontWeight: "600" }}>Sign up</Text>}
        </Pressable>
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 4 }}>
          <Text style={{ color: muted, fontSize: 14 }}>Have an account?</Text>
          <Link href="/sign-in" asChild>
            <Pressable>
              <Text style={{ color: "#6366f1", fontSize: 14, fontWeight: "500" }}>Sign in</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}
