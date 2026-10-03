import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { APP_TAGLINE } from "@/constants/app";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { getSupabase } from "@/core/supabase/client";

const INDIGO = "#6366f1";
const INDIGO_BG_15 = "rgba(99, 102, 241, 0.15)";

export default function SignIn() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(24);
  const brandOpacity = useSharedValue(0);
  const brandTranslateY = useSharedValue(24);

  useEffect(() => {
    brandOpacity.value = withDelay(
      50,
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );
    brandTranslateY.value = withDelay(
      50,
      withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );
    cardOpacity.value = withDelay(
      250,
      withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }),
    );
    cardTranslateY.value = withDelay(
      250,
      withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) }),
    );
  }, [brandOpacity, brandTranslateY, cardOpacity, cardTranslateY]);

  const brandAnimatedStyle = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
    transform: [{ translateY: brandTranslateY.value }],
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }],
  }));

  async function handleSignIn() {
    if (!email || !password) return;
    setError(null);
    setLoading(true);

    try {
      const { error: signInError } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Sign in is unavailable right now.",
      );
      setLoading(false);
      return;
    }

    router.replace("/");
  }

  const cardBg = isDark ? "rgba(20, 21, 23, 0.7)" : "rgba(255, 255, 255, 0.85)";
  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark
    ? "rgba(255, 255, 255, 0.08)"
    : "#dee2e6";
  const inputText = isDark ? "#C1C2C5" : "#1A1B1E";
  const labelColor = isDark ? "#ffffff" : "#1A1B1E";
  const mutedColor = isDark ? "#909296" : "#5C5F66";
  const dimmedColor = isDark ? "#9ca3af" : "#6b7280";

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          padding: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            flexDirection: isWide ? "row" : "column",
            alignItems: "center",
            justifyContent: "center",
            gap: isWide ? 64 : 32,
            maxWidth: 1024,
            alignSelf: "center",
            width: "100%",
          }}
        >
          <Animated.View
            style={[
              {
                flex: isWide ? 1 : undefined,
                alignItems: isWide ? "flex-start" : "center",
                maxWidth: isWide ? 480 : 360,
              },
              brandAnimatedStyle,
            ]}
          >
            <BrandLogo
              variant="wordmark"
              width={isWide ? 240 : 200}
              height={isWide ? 96 : 80}
              color="auto"
            />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "500",
                color: dimmedColor,
                marginTop: 6,
                textAlign: isWide ? "left" : "center",
              }}
            >
              {APP_TAGLINE}
            </Text>
            {isWide ? (
              <Text
                style={{
                  fontSize: 14,
                  color: dimmedColor,
                  marginTop: 12,
                  lineHeight: 20,
                }}
              >
                Your personal command center for everything that matters.
                Organize tasks, goals, health, finances, and ideas in one
                seamless experience.
              </Text>
            ) : null}
          </Animated.View>

          <Animated.View
            style={[
              {
                width: "100%",
                maxWidth: 400,
                borderRadius: 16,
                padding: isWide ? 32 : 24,
                backgroundColor: cardBg,
                borderWidth: 1,
                borderColor: isDark
                  ? "rgba(255, 255, 255, 0.06)"
                  : "rgba(0, 0, 0, 0.04)",
                boxShadow: `0px 8px 40px rgba(0, 0, 0, ${isDark ? 0.35 : 0.08})`,
                elevation: 8,
                gap: 20,
              },
              cardAnimatedStyle,
            ]}
          >
            <View style={{ gap: 4, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "600",
                  color: labelColor,
                }}
              >
                Sign in
              </Text>
              <Text style={{ fontSize: 14, color: dimmedColor }}>
                Welcome back
              </Text>
            </View>

            <View style={{ gap: 16 }}>
              <View style={{ gap: 6 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: labelColor,
                  }}
                >
                  Email
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  placeholder="you@example.com"
                  placeholderTextColor={dimmedColor}
                  style={{
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 15,
                    backgroundColor: inputBg,
                    borderWidth: 1,
                    borderColor: inputBorder,
                    color: inputText,
                  }}
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: labelColor,
                  }}
                >
                  Password
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  textContentType="password"
                  placeholder="Your password"
                  placeholderTextColor={dimmedColor}
                  style={{
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 15,
                    backgroundColor: inputBg,
                    borderWidth: 1,
                    borderColor: inputBorder,
                    color: inputText,
                  }}
                />
              </View>

              {error ? (
                <Text style={{ color: "#ef4444", fontSize: 14 }}>{error}</Text>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={handleSignIn}
                disabled={loading || !email || !password}
                style={({ pressed }) => ({
                  borderRadius: 12,
                  paddingVertical: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: loading || pressed ? 0.85 : 1,
                  backgroundColor: INDIGO,
                  boxShadow: "0px 4px 14px rgba(99, 102, 241, 0.3)",
                  elevation: 4,
                })}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text
                    style={{
                      color: "#ffffff",
                      fontSize: 15,
                      fontWeight: "600",
                    }}
                  >
                    Sign in
                  </Text>
                )}
              </Pressable>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.06)"
                    : "#e9ecef",
                }}
              />
              <Text
                style={{
                  fontSize: 12,
                  color: mutedColor,
                }}
              >
                or continue with
              </Text>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.06)"
                    : "#e9ecef",
                }}
              />
            </View>

            <Pressable
              disabled
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: 12,
                paddingVertical: 11,
                borderWidth: 1,
                borderColor: inputBorder,
                backgroundColor: isDark
                  ? "rgba(26, 27, 30, 0.6)"
                  : "#ffffff",
                opacity: 0.55,
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: INDIGO_BG_15,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 11, color: INDIGO, fontWeight: "700" }}>
                  G
                </Text>
              </View>
              <Text
                style={{
                  color: labelColor,
                  fontSize: 14,
                  fontWeight: "500",
                }}
              >
                Google (coming soon)
              </Text>
            </Pressable>

            <View style={{ alignItems: "center" }}>
              <Link href="/forgot-password" asChild>
                <Pressable>
                  <Text
                    style={{
                      color: INDIGO,
                      fontSize: 14,
                      fontWeight: "500",
                    }}
                  >
                    Forgot password?
                  </Text>
                </Pressable>
              </Link>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <Text style={{ color: mutedColor, fontSize: 14 }}>
                Don&apos;t have an account?
              </Text>
              <Link href="/sign-up" asChild>
                <Pressable>
                  <Text
                    style={{
                      color: INDIGO,
                      fontSize: 14,
                      fontWeight: "500",
                    }}
                  >
                    Sign up
                  </Text>
                </Pressable>
              </Link>
            </View>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}