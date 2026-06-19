import {
  BookOpen,
  Car,
  Gamepad2,
  Gift,
  Heart,
  Home,
  MoreHorizontal,
  Plane,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  type LucideIcon,
} from "lucide-react-native";
import { Text, View } from "react-native";

type CategoryItem = {
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
  categoryIcon: string | null;
  total: number | string;
  count: number | string;
};

const ICON_MAP: Record<string, LucideIcon> = {
  IconToolsKitchen2: Utensils,
  IconCar: Car,
  IconShoppingBag: ShoppingBag,
  IconDeviceGamepad2: Gamepad2,
  IconHeart: Heart,
  IconBook: BookOpen,
  IconReceipt: Receipt,
  IconPlane: Plane,
  IconHome: Home,
  IconTrendingUp: TrendingUp,
  IconGift: Gift,
  IconDots: MoreHorizontal,
};

function getIcon(iconName: string | null): LucideIcon {
  if (!iconName) return MoreHorizontal;
  return ICON_MAP[iconName] ?? MoreHorizontal;
}

function withAlpha(hex: string, alpha: number): string {
  if (!hex || !hex.startsWith("#") || hex.length !== 7) {
    return `rgba(107, 114, 128, ${alpha})`;
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

type CategoryBreakdownProps = {
  data: CategoryItem[];
  totalSpending: number;
  isDark: boolean;
};

export function CategoryBreakdown({
  data,
  totalSpending,
  isDark,
}: CategoryBreakdownProps) {
  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.06)",
        backgroundColor: isDark ? "#14141f" : "#ffffff",
        padding: 16,
        gap: 12,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: isDark ? "#ffffff" : "#111827",
        }}
      >
        Spending by Category
      </Text>

      <View style={{ gap: 12 }}>
        {data.map((item, index) => {
          const itemTotal = Number(item.total) || 0;
          const percentage =
            totalSpending > 0 ? (itemTotal / totalSpending) * 100 : 0;
          const Icon = getIcon(item.categoryIcon);
          const color = item.categoryColor ?? "#6b7280";

          return (
            <View
              key={item.categoryId ?? `uncategorized-${index}`}
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: withAlpha(color, isDark ? 0.2 : 0.15),
                }}
              >
                <Icon size={18} strokeWidth={2} color={color} />
              </View>

              <View style={{ flex: 1, gap: 4 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: isDark ? "#ffffff" : "#111827",
                    }}
                    numberOfLines={1}
                  >
                    {item.categoryName ?? "Uncategorized"}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      color: isDark ? "#ffffff" : "#111827",
                    }}
                  >
                    ₹{itemTotal.toLocaleString("en-IN")}
                  </Text>
                </View>
                <View
                  style={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: isDark
                      ? "rgba(255, 255, 255, 0.05)"
                      : "rgba(0, 0, 0, 0.06)",
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${Math.min(percentage, 100)}%`,
                      height: "100%",
                      backgroundColor: color,
                      borderRadius: 3,
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 11,
                    color: isDark ? "#9ca3af" : "#6b7280",
                  }}
                >
                  {percentage.toFixed(1)}% · {item.count} transactions
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}