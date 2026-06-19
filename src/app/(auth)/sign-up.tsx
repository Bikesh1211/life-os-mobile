import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { APP_NAME } from "@/constants/app";

export default function SignUp() {
  const insets = useSafeAreaInsets();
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
          maxWidth: 360,
          borderRadius: 16,
          padding: 24,
          gap: 16,
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          borderWidth: 1,
          borderColor: "rgba(0, 0, 0, 0.06)",
        }}
      >
        <Text
          style={{
            fontSize: 22,
            fontWeight: "700",
            color: "#0f172a",
            textAlign: "center",
          }}
        >
          Create your account
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#5C5F66",
            textAlign: "center",
            lineHeight: 20,
          }}
        >
          Sign up is coming soon to the {APP_NAME} mobile app. For now, please
          create your account from the web app and sign in here.
        </Text>
        <Link href="/sign-in" asChild>
          <Pressable
            style={{
              backgroundColor: "#6366f1",
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#ffffff", fontWeight: "600" }}>
              Back to sign in
            </Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}