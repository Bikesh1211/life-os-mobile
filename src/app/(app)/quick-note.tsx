import { useRouter } from "expo-router";
import { Check, X } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";

import { CategorySelect } from "@/modules/notes/components/CategorySelect";
import { useCreateNote } from "@/modules/notes/queries";
import type { NoteCategory } from "@/modules/notes/types";

export default function QuickNote() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { contentTop, contentBottom } = useChromeInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const errorColor = "#ef4444";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoteCategory>("personal");
  const [titleError, setTitleError] = useState<string | null>(null);

  const create = useCreateNote();

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      setTitleError("Title is required");
      return;
    }
    try {
      await create.mutateAsync({
        title: title.trim(),
        content: content.trim() || undefined,
        category,
      });
      router.back();
    } catch {}
  }, [title, content, category, create, router]);

  const canSave = title.trim().length > 0 && !create.isPending;

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 8,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          onPress={() => router.back()}
          hitSlop={8}
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isDark
              ? "rgba(255,255,255,0.06)"
              : "rgba(0,0,0,0.04)",
          }}
        >
          <X size={18} color={fg} />
        </Pressable>
        <Text style={{ fontSize: 16, fontWeight: "700", color: fg }}>
          Quick Note
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save note"
          onPress={handleSave}
          disabled={!canSave}
          hitSlop={8}
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: canSave ? "#3b82f6" : "rgba(59,130,246,0.30)",
          }}
        >
          {create.isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Check size={18} color="#ffffff" />
          )}
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
      >
        <ScrollView
          contentContainerStyle={{
            paddingTop: contentTop + 8,
            paddingHorizontal: 16,
            paddingBottom: contentBottom + 24,
            gap: 14,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: "700", color: muted, letterSpacing: 0.5, textTransform: "uppercase" }}>
              Category
            </Text>
            <CategorySelect
              value={category}
              onChange={setCategory}
            />
          </View>

          <View style={{ gap: 6 }}>
            <TextInput
              accessibilityLabel="Note title"
              value={title}
              onChangeText={(t: string) => {
                setTitle(t);
                if (titleError) setTitleError(null);
              }}
              placeholder="Title"
              placeholderTextColor={muted}
              style={{
                color: fg,
                fontSize: 22,
                fontWeight: "700",
                backgroundColor: "transparent",
                paddingVertical: 4,
                paddingHorizontal: 0,
              }}
              autoFocus
              returnKeyType="next"
            />
            {titleError ? (
              <Text style={{ fontSize: 12, color: errorColor }}>
                {titleError}
              </Text>
            ) : null}
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: isDark
                ? "rgba(255,255,255,0.08)"
                : "rgba(0,0,0,0.06)",
            }}
          />

          <View style={{ gap: 6 }}>
            <TextInput
              accessibilityLabel="Note content"
              value={content}
              onChangeText={setContent}
              placeholder="What's on your mind?"
              placeholderTextColor={muted}
              multiline
              textAlignVertical="top"
              style={{
                color: fg,
                fontSize: 16,
                backgroundColor: "transparent",
                minHeight: 240,
                paddingVertical: 8,
                paddingHorizontal: 0,
                lineHeight: 24,
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
