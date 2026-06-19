import { Sparkles, type LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";

type ComingSoonProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
};

export function ComingSoon({
  title,
  description = "This space is part of the next phase. Tap another tab to keep exploring.",
  icon: Icon = Sparkles,
}: ComingSoonProps) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
      <View
        style={{
          marginBottom: 24,
          width: 80,
          height: 80,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          backgroundColor: "#3b82f6",
        }}
      >
        <Icon size={36} strokeWidth={1.5} color="#ffffff" />
      </View>
      <Text className="text-2xl font-bold text-gray-900 dark:text-white">
        {title}
      </Text>
      <Text className="mt-3 text-center text-base leading-6 text-gray-500 dark:text-gray-400">
        {description}
      </Text>
      <Text className="mt-8 text-xs uppercase tracking-widest text-gray-400 dark:text-gray-600">
        Coming soon
      </Text>
    </View>
  );
}