import { useMemo, useState, useCallback, useRef, useEffect, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { Search } from "lucide-react-native";

import { navigation, type NavGroup } from "@/core/navigation";
import { useAppShellStore } from "@/core/stores/app-shell-store";

type FlatNavItem = {
  id: string;
  label: string;
  description: string;
  route: string;
  icon: (props: { size?: number; color?: string }) => ReactNode;
  groupLabel: string;
  parentLabel?: string;
};

function flattenNav(groups: NavGroup[]): FlatNavItem[] {
  const result: FlatNavItem[] = [];
  for (const group of groups) {
    if (group.label === "Favorites") continue;
    for (const item of group.items) {
      if (!item.route) continue;
      result.push({
        id: item.featureId,
        label: item.label,
        description: item.description || group.label,
        route: item.route,
        icon: (props) => <item.icon size={props.size ?? 18} color={props.color} />,
        groupLabel: group.label,
      });
      if (item.children) {
        for (const child of item.children) {
          if (!child.route) continue;
          result.push({
            id: child.featureId,
            label: child.label,
            description: `${item.label} · ${group.label}`,
            route: child.route,
            icon: (props) => <child.icon size={props.size ?? 18} color={props.color} />,
            groupLabel: group.label,
            parentLabel: item.label,
          });
        }
      }
    }
  }
  return result;
}

const ALL_ITEMS = flattenNav(navigation);

export function CommandPalette() {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const spotlightOpen = useAppShellStore((s) => s.spotlightOpen);
  const closeSpotlight = useAppShellStore((s) => s.closeSpotlight);
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (spotlightOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [spotlightOpen]);

  const bg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const hoverBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const filtered = useMemo(() => {
    if (!query.trim()) return ALL_ITEMS;
    const q = query.toLowerCase();
    return ALL_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [query]);

  const close = useCallback(() => {
    closeSpotlight();
    setQuery("");
  }, [closeSpotlight]);

  const handleSelect = useCallback(
    (route: string) => {
      close();
      closeDrawer();
      router.navigate(route as never);
    },
    [close, closeDrawer, router],
  );

  return (
    <Modal
      visible={spotlightOpen}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <Pressable
          onPress={close}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-start",
            paddingTop: 80,
            paddingHorizontal: 16,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: bg,
              borderRadius: 16,
              maxHeight: "70%",
              minHeight: 200,
              overflow: "hidden",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              elevation: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: divider,
                gap: 10,
              }}
            >
              <Search size={18} color={muted} />
              <TextInput
                ref={inputRef}
                value={query}
                onChangeText={setQuery}
                placeholder="Search pages..."
                placeholderTextColor={muted}
                style={{
                  flex: 1,
                  fontSize: 16,
                  color: fg,
                  padding: 0,
                }}
                selectionColor="#3b82f6"
              />
              <Pressable
                onPress={close}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 6,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(0,0,0,0.05)",
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "600",
                    color: muted,
                  }}
                >
                  ESC
                </Text>
              </Pressable>
            </View>

            {filtered.length === 0 ? (
              <View style={{ padding: 32, alignItems: "center" }}>
                <Text style={{ fontSize: 14, color: muted }}>
                  No results found
                </Text>
              </View>
            ) : (
              <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                style={{ maxHeight: 400 }}
                contentContainerStyle={{ paddingVertical: 4 }}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => handleSelect(item.route)}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      backgroundColor: pressed ? hoverBg : "transparent",
                    })}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.05)"
                          : "rgba(0,0,0,0.04)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {item.icon({ size: 16, color: muted })}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: fg,
                        }}
                      >
                        {item.label}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 11,
                          color: muted,
                          marginTop: 1,
                        }}
                      >
                        {item.description}
                      </Text>
                    </View>
                  </Pressable>
                )}
              />
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
