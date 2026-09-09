import { Link } from "expo-router";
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

import { requestPasswordReset } from "@/core/auth/auth-api";

export default function ForgotPassword() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email) return;
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const msg = await requestPasswordReset(email);
      setMessage(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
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
      style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, paddingTop: insets.top + 24 }}
    >
      <View
        style={{ width: "100%", maxWidth: 400, borderRadius: 16, padding: 24, gap: 16, backgroundColor: cardBg, borderWidth: 1, borderColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)" }}
      >
        <Text style={{ fontSize: 22, fontWeight: "700", color: fg, textAlign: "center" }}>
          Reset your password
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
          placeholderTextColor={muted}
          style={{ borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, backgroundColor: inputBg, borderWidth: 1, borderColor: inputBorder, color: inputText }}
        />
        {error ? <Text style={{ color: "#ef4444", fontSize: 14 }}>{error}</Text> : null}
        {message ? <Text style={{ color: "#22c55e", fontSize: 14 }}>{message}</Text> : null}
        <Pressable
          onPress={handleSubmit}
          disabled={loading || !email}
          style={{ backgroundColor: "#6366f1", borderRadius: 12, paddingVertical: 14, alignItems: "center", opacity: loading ? 0.85 : 1 }}
        >
          {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={{ color: "#ffffff", fontWeight: "600" }}>Send reset link</Text>}
        </Pressable>
        <Link href="/sign-in" asChild>
          <Pressable style={{ alignItems: "center" }}>
            <Text style={{ color: "#6366f1", fontSize: 14, fontWeight: "500" }}>Back to sign in</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}
