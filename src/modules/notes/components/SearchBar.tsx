import { Search, X } from "lucide-react-native";
import { Pressable, TextInput, useColorScheme, View } from "react-native";

type SearchBarProps = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
};

export function SearchBar({ value, onChange, placeholder = "Search notes…" }: SearchBarProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        height: 40,
        borderRadius: 10,
        backgroundColor: bg,
        gap: 8,
      }}
    >
      <Search size={16} color={muted} />
      <TextInput
        accessibilityLabel="Search notes"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={muted}
        style={{ flex: 1, color: fg, fontSize: 14, padding: 0 }}
        returnKeyType="search"
        autoCapitalize="none"
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChange("")}
          hitSlop={8}
        >
          <X size={16} color={muted} />
        </Pressable>
      ) : null}
    </View>
  );
}
