import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  ArrowUpNarrowWide,
  Bookmark,
  BookmarkCheck,
  Palette,
  Search,
  Type,
  X,
} from "lucide-react-native";
import type { ComponentType } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { READER_THEMES, type ReaderTheme } from "../reader";

type Props = {
  currentPage: number;
  totalPages: number;
  dateLabel: string;
  sortOrder: "asc" | "desc";
  hasBookmark: boolean;
  loadingMore: boolean;
  /** More years are still loadable, so the end of the book is not yet in view. */
  hasMoreYears: boolean;
  theme: ReaderTheme;
  onPrev: () => void;
  onNext: () => void;
  onToggleSearch: () => void;
  onToggleSort: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onToggleBookmark: () => void;
  onClose: () => void;
};

export function BookToolbar({
  currentPage,
  totalPages,
  dateLabel,
  sortOrder,
  hasBookmark,
  loadingMore,
  hasMoreYears,
  theme,
  onPrev,
  onNext,
  onToggleSearch,
  onToggleSort,
  onToggleTheme,
  onOpenSettings,
  onToggleBookmark,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const colors = READER_THEMES[theme];

  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: colors.border,
        backgroundColor: colors.bg,
        paddingBottom: insets.bottom,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingTop: 6,
          paddingHorizontal: 12,
        }}
      >
        {loadingMore ? <ActivityIndicator size="small" color={colors.muted} /> : null}
        <Text
          numberOfLines={1}
          style={{ fontSize: 12, color: colors.muted, maxWidth: 220 }}
        >
          {dateLabel}
        </Text>
        <Text style={{ fontSize: 11, color: colors.muted, opacity: 0.6 }}>
          {totalPages === 0 ? "0 / 0" : `${currentPage + 1} / ${totalPages}`}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 6,
          height: 48,
        }}
      >
        <ToolbarBtn icon={X} label="Close reader" onPress={onClose} color={colors.muted} />
        <ToolbarBtn
          icon={ArrowLeft}
          label="Previous page"
          onPress={onPrev}
          color={colors.muted}
          disabled={currentPage <= 0}
        />
        <ToolbarBtn
          icon={ArrowRight}
          label="Next page"
          onPress={onNext}
          color={colors.muted}
          disabled={currentPage >= totalPages - 1 && !hasMoreYears}
        />

        <View style={{ flex: 1 }} />

        <ToolbarBtn
          icon={hasBookmark ? BookmarkCheck : Bookmark}
          label={hasBookmark ? "Remove bookmark" : "Bookmark this page"}
          onPress={onToggleBookmark}
          color={hasBookmark ? "#eab308" : colors.muted}
        />
        <ToolbarBtn
          icon={Palette}
          label="Cycle reader theme"
          onPress={onToggleTheme}
          color={colors.muted}
        />
        <ToolbarBtn
          icon={Type}
          label="Reading settings"
          onPress={onOpenSettings}
          color={colors.muted}
        />
        <ToolbarBtn
          icon={sortOrder === "asc" ? ArrowUpNarrowWide : ArrowDownWideNarrow}
          label={sortOrder === "asc" ? "Oldest first" : "Newest first"}
          onPress={onToggleSort}
          color={colors.muted}
        />
        <ToolbarBtn
          icon={Search}
          label="Search entries"
          onPress={onToggleSearch}
          color={colors.muted}
        />
      </View>
    </View>
  );
}

type IconProps = { size?: number; color?: string };

function ToolbarBtn({
  icon: Icon,
  label,
  onPress,
  color,
  disabled,
}: {
  icon: ComponentType<IconProps>;
  label: string;
  onPress: () => void;
  color: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => ({
        width: 38,
        height: 38,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
      })}
    >
      <Icon size={18} color={color} />
    </Pressable>
  );
}
