import { useRouter } from "expo-router";
import { Check, X } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  ToastAndroid,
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
  const fieldBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)";
  const fieldBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const accent = "#3b82f6";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoteCategory>("personal");
  const [titleError, setTitleError] = useState<string | null>(null);
  const titleInputRef = useRef<TextInput>(null);

  const create = useCreateNote();

  const handleSave = useCallback(async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Title is required");
      titleInputRef.current?.focus();
      return;
    }
    setTitleError(null);
    try {
      await create.mutateAsync({
        title: trimmedTitle,
        content: content.trim() || undefined,
        category,
      });
      if (Platform.OS === "android") {
        ToastAndroid.show("Note saved", ToastAndroid.SHORT);
      }
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/notes" as never);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save the note.";
      Alert.alert("Save failed", message);
    }
  }, [title, content, category, create, router]);

  const isPending = create.isPending;
  const hasTitle = title.trim().length > 0;
  const saveEnabled = hasTitle && !isPending;

  const SaveButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isPending ? "Saving note" : "Save note"}
      accessibilityState={{ disabled: !saveEnabled, busy: isPending }}
      onPress={handleSave}
      disabled={!saveEnabled}
      hitSlop={8}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: saveEnabled
          ? accent
          : isDark
            ? "rgba(59,130,246,0.20)"
            : "rgba(59,130,246,0.30)",
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {isPending ? (
        <ActivityIndicator size="small" color="#ffffff" />
      ) : (
        <>
          <Check size={16} color="#ffffff" strokeWidth={2.5} />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: "#ffffff",
              includeFontPadding: false,
            }}
          >
            Save
          </Text>
        </>
      )}
    </Pressable>
  );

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
          gap: 12,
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
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: 18,
            fontWeight: "700",
            color: fg,
            textAlign: "center",
          }}
        >
          Quick Note
        </Text>
        {SaveButton}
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
            <Text style={{ fontSize: 11, fontWeight: "700", color: muted, letterSpacing: 0.5, textTransform: "uppercase" }}>
              Title <Text style={{ color: errorColor }}>*</Text>
            </Text>
            <TextInput
              ref={titleInputRef}
              accessibilityLabel="Note title"
              value={title}
              onChangeText={(t: string) => {
                setTitle(t);
                if (titleError) setTitleError(null);
              }}
              placeholder="What's this note about?"
              placeholderTextColor={muted}
              style={{
                color: fg,
                fontSize: 18,
                fontWeight: "700",
                backgroundColor: fieldBg,
                borderWidth: 1,
                borderColor: titleError ? errorColor : fieldBorder,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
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
            <Text style={{ fontSize: 11, fontWeight: "700", color: muted, letterSpacing: 0.5, textTransform: "uppercase" }}>
              Content
            </Text>
            <TextInput
              accessibilityLabel="Note content"
              value={content}
              onChangeText={setContent}
              placeholder="Capture the thought…"
              placeholderTextColor={muted}
              multiline
              textAlignVertical="top"
              style={{
                color: fg,
                fontSize: 16,
                backgroundColor: fieldBg,
                borderWidth: 1,
                borderColor: fieldBorder,
                borderRadius: 10,
                minHeight: 240,
                paddingHorizontal: 12,
                paddingVertical: 10,
                lineHeight: 24,
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={{
          flexDirection: "row",
          gap: 12,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: contentBottom + 16,
          backgroundColor: bg,
          borderTopWidth: 1,
          borderTopColor: isDark
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.06)",
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          onPress={() => router.back()}
          style={({ pressed }) => ({
            paddingVertical: 16,
            paddingHorizontal: 20,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isDark
              ? "rgba(255,255,255,0.06)"
              : "rgba(0,0,0,0.04)",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: fg,
            }}
          >
            Cancel
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPending ? "Saving note" : "Save note"}
          accessibilityState={{ disabled: !saveEnabled, busy: isPending }}
          onPress={handleSave}
          disabled={!saveEnabled}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            paddingVertical: 16,
            borderRadius: 14,
            backgroundColor: saveEnabled
              ? accent
              : isDark
                ? "rgba(59,130,246,0.25)"
                : "rgba(59,130,246,0.35)",
            opacity: pressed ? 0.9 : 1,
          })}
        >
          {isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Check size={20} color="#ffffff" strokeWidth={3} />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "800",
                  color: saveEnabled ? "#ffffff" : isDark ? "#9ca3af" : "#cbd5e1",
                  letterSpacing: 0.3,
                }}
              >
                Save Note
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}
