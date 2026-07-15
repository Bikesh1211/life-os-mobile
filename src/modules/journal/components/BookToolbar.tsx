import { ArrowLeft, ArrowRight, Bookmark, Palette, Search, X } from "lucide-react-native";
import { Pressable, Text, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  currentPage: number;
  totalPages: number;
  dateLabel: string;
  sortOrder: "asc" | "desc";
  hasBookmark: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleSearch: () => void;
  onToggleSort: () => void;
  onToggleTheme: () => void;
  onToggleBookmark: () => void;
  onClose: () => void;
};

export function BookToolbar({
  currentPage,
  totalPages,
  dateLabel,
  hasBookmark,
  onPrev,
  onNext,
  onToggleSearch,
  onToggleTheme,
  onToggleBookmark,
  onClose,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();
  const bg = isDark ? "rgba(10,10,15,0.92)" : "rgba(255,255,255,0.92)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View style={{
      borderTopWidth: 1, borderTopColor: border,
      backgroundColor: bg,
      paddingBottom: Math.max(insets.bottom, 0),
    }}>
      <View style={{
        flexDirection: "row", alignItems: "center",
        paddingHorizontal: 8, height: 52,
      }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
          <ToolbarBtn icon={X} label="Close" onPress={onClose} muted={muted} />
          <ToolbarBtn icon={ArrowLeft} label="Previous" onPress={onPrev} muted={muted} />
          <ToolbarBtn icon={ArrowRight} label="Next" onPress={onNext} muted={muted} />
        </View>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Text numberOfLines={1} style={{ fontSize: 12, color: muted, maxWidth: 200 }}>
            {dateLabel}
          </Text>
          <Text style={{ fontSize: 10, color: muted, opacity: 0.6 }}>
            {currentPage + 1} / {totalPages}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
          <ToolbarBtn
            icon={hasBookmark ? Bookmark : Bookmark}
            label="Bookmark"
            onPress={onToggleBookmark}
            muted={muted}
            color={hasBookmark ? "#eab308" : undefined}
            filled={hasBookmark}
          />
          <ToolbarBtn icon={Palette} label="Theme" onPress={onToggleTheme} muted={muted} />
          <ToolbarBtn icon={Search} label="Search" onPress={onToggleSearch} muted={muted} />
        </View>
      </View>
    </View>
  );
}

function ToolbarBtn({
  icon: Icon,
  label,
  onPress,
  muted,
  color,
  filled,
}: {
  icon: typeof X;
  label: string;
  onPress: () => void;
  muted: string;
  color?: string;
  filled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      hitSlop={8}
      style={{
        width: 36, height: 36, borderRadius: 8,
        alignItems: "center", justifyContent: "center",
      }}
    >
      <Icon size={18} color={color ?? muted} strokeWidth={filled ? 2.5 : 1.75} />
    </Pressable>
  );
}