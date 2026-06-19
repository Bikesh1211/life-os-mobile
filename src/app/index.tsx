import Constants from "expo-constants";
import { useState } from "react";
import { Pressable, Text, View, useColorScheme } from "react-native";

const APP_NAME = (Constants.expoConfig?.name as string | undefined) ?? "App";

export default function Index() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [count, setCount] = useState(0);

  return (
    <View
      className={`flex-1 items-center justify-center px-6 ${isDark ? "bg-black" : "bg-white"}`}
    >
      <Text
        className={`text-3xl font-bold ${isDark ? "text-white" : "text-black"}`}
      >
        Welcome to {APP_NAME}
      </Text>
      <Text
        className={`mt-2 text-base ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
      >
        Tap the button to get started
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setCount((c) => c + 1)}
        className={`mt-10 rounded-full px-8 py-4 active:opacity-70 ${isDark ? "bg-white" : "bg-black"}`}
      >
        <Text
          className={`text-lg font-semibold ${isDark ? "text-black" : "text-white"}`}
        >
          Count: {count}
        </Text>
      </Pressable>
    </View>
  );
}