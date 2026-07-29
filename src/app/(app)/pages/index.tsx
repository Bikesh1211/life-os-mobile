import { useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { useTheme } from "@/core/ui/theme";
import {
  ALL_NAV_ITEMS,
  groupNavItems,
  type FlatNavItem,
} from "@/core/navigation/registry";
import { searchNavItems } from "@/core/navigation/search";
import { useRecentRoutes } from "@/core/navigation/useRecentRoutes";

export default function PagesScreen() {
  const t = useTheme();
  const router = useRouter();
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const { remember } = useRecentRoutes();

  const [query, setQuery] = useState("");
  const [showComingSoon, setShowComingSoon] = useState(false);

  const visible = useMemo(
    () => (showComingSoon ? ALL_NAV_ITEMS : ALL_NAV_ITEMS.filter((i) => i.available)),
    [showComingSoon],
  );

  const groups = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return groupNavItems(visible);
    const hits = searchNavItems(visible, trimmed).map((h) => h.item);
    return hits.length > 0 ? [{ group: "Results", items: hits }] : [];
  }, [visible, query]);

  const availableCount = ALL_NAV_ITEMS.filter((i) => i.available).length;
  const comingSoonCount = ALL_NAV_ITEMS.length - availableCount;

  const open = (item: FlatNavItem) => {
    if (!item.available) return;
    remember(item.route);
    router.navigate(item.route as never);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: contentTop }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: t.fg }}>
          All Pages
        </Text>
        <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
          {availableCount} available
          {comingSoonCount > 0 ? ` · ${comingSoonCount} coming soon` : ""}
        </Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: t.fieldBg,
            borderRadius: 10,
            paddingHorizontal: 12,
            height: 40,
          }}
        >
          <Search size={15} color={t.muted} />
          <TextInput
            accessibilityLabel="Filter pages"
            value={query}
            onChangeText={setQuery}
            placeholder="Filter pages…"
            placeholderTextColor={t.muted}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ flex: 1, fontSize: 14, color: t.fg, padding: 0 }}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear filter"
              onPress={() => setQuery("")}
              hitSlop={8}
            >
              <X size={14} color={t.muted} />
            </Pressable>
          ) : null}
        </View>

        {comingSoonCount > 0 ? (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: showComingSoon }}
            accessibilityLabel="Show pages that are not built yet"
            onPress={() => setShowComingSoon((prev) => !prev)}
            style={{ alignSelf: "flex-start" }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: t.accent }}>
              {showComingSoon ? "Hide" : "Show"} pages not built yet
            </Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: contentBottom + 24,
        }}
        {...scroll}
      >
        {groups.length === 0 ? (
          <Text
            style={{
              fontSize: 13,
              color: t.muted,
              textAlign: "center",
              paddingVertical: 48,
            }}
          >
            Nothing matches “{query.trim()}”.
          </Text>
        ) : (
          groups.map(({ group, items }) => (
            <View key={group} style={{ marginBottom: 18 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: t.muted,
                  paddingVertical: 8,
                }}
              >
                {group}
              </Text>
              <View style={{ gap: 8 }}>
                {items.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !item.available }}
                    accessibilityLabel={
                      item.available
                        ? `${item.label}. ${item.description}`
                        : `${item.label}, not built yet`
                    }
                    onPress={() => open(item)}
                    disabled={!item.available}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      backgroundColor: t.cardBg,
                      borderWidth: 1,
                      borderColor: t.border,
                      borderRadius: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      opacity: !item.available ? 0.45 : pressed ? 0.7 : 1,
                    })}
                  >
                    <View
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: t.fieldBg,
                      }}
                    >
                      {item.icon({ size: 17, color: t.muted })}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 14, fontWeight: "700", color: t.fg }}
                      >
                        {item.label}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 11, color: t.muted, marginTop: 1 }}
                      >
                        {item.description}
                      </Text>
                    </View>
                    {!item.available ? (
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 999,
                          backgroundColor: t.fieldBg,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: "700",
                            color: t.muted,
                          }}
                        >
                          Soon
                        </Text>
                      </View>
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
