import dayjs from "dayjs";
import { MessageSquarePlus, Send } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { ChipSelect } from "@/core/ui/ChipSelect";
import { useTheme } from "@/core/ui/theme";

import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  MESSAGE_MAX_LENGTH,
} from "@/modules/feedback/constants";
import {
  useFeedbackEntries,
  useSubmitFeedback,
} from "@/modules/feedback/queries";
import {
  FEEDBACK_CATEGORIES,
  type FeedbackCategory,
} from "@/modules/feedback/types";

export default function FeedbackScreen() {
  const t = useTheme();
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [category, setCategory] = useState<FeedbackCategory>("general");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const list = useFeedbackEntries();
  const submit = useSubmitFeedback();

  const handleSubmit = useCallback(async () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    try {
      await submit.mutateAsync({
        category,
        message: trimmed,
        isAnonymous,
      });
      setMessage("");
      setCategory("general");
      setIsAnonymous(false);
    } catch {
      Alert.alert("Could not send", "Check your connection and try again.");
    }
  }, [submit, category, message, isAnonymous]);

  const canSend = message.trim().length > 0 && !submit.isPending;
  const entries = list.data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: contentTop }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: t.fg }}>
          Feedback
        </Text>
        <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
          Tell us what is working and what is not
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingTop: 4,
          paddingBottom: contentBottom + 24,
          gap: 12,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={list.isFetching}
            onRefresh={() => list.refetch()}
            tintColor={t.accent}
          />
        }
        {...scroll}
      >
        <View
          style={{
            backgroundColor: t.cardBg,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 12,
            padding: 16,
            gap: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <MessageSquarePlus size={16} color={t.accent} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg }}>
              Send feedback
            </Text>
          </View>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 12, fontWeight: "600", color: t.muted }}>
              Category
            </Text>
            <ChipSelect
              accessibilityLabelPrefix="Category"
              options={FEEDBACK_CATEGORIES.map((c) => ({
                value: c,
                label: CATEGORY_LABELS[c],
                color: CATEGORY_COLORS[c],
              }))}
              value={category}
              onChange={(next) => setCategory(next ?? "general")}
            />
          </View>

          <View style={{ gap: 6 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: t.muted }}>
                Message
              </Text>
              <Text style={{ fontSize: 11, color: t.muted }}>
                {message.length}/{MESSAGE_MAX_LENGTH}
              </Text>
            </View>
            <TextInput
              accessibilityLabel="Feedback message"
              value={message}
              onChangeText={(text) => setMessage(text.slice(0, MESSAGE_MAX_LENGTH))}
              placeholder="What's on your mind?"
              placeholderTextColor={t.muted}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              style={{
                fontSize: 14,
                color: t.fg,
                backgroundColor: t.fieldBg,
                borderWidth: 1,
                borderColor: t.border,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                minHeight: 120,
              }}
            />
          </View>

          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: isAnonymous }}
            accessibilityLabel="Send anonymously"
            onPress={() => setIsAnonymous((prev) => !prev)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 10,
              backgroundColor: t.fieldBg,
            }}
          >
            <Text style={{ flex: 1, fontSize: 14, fontWeight: "600", color: t.fg }}>
              Send anonymously
            </Text>
            <Text style={{ fontSize: 13, color: t.muted }}>
              {isAnonymous ? "On" : "Off"}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send feedback"
            onPress={handleSubmit}
            disabled={!canSend}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingVertical: 12,
              borderRadius: 10,
              backgroundColor: canSend ? t.accent : "rgba(59,130,246,0.4)",
            }}
          >
            {submit.isPending ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Send size={15} color="#ffffff" />
            )}
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
              {submit.isPending ? "Sending…" : "Send"}
            </Text>
          </Pressable>
        </View>

        <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg, marginTop: 4 }}>
          Your feedback
        </Text>

        {list.isLoading ? (
          <ActivityIndicator size="small" color={t.accent} />
        ) : entries.length === 0 ? (
          <Text
            style={{
              fontSize: 13,
              color: t.muted,
              textAlign: "center",
              paddingVertical: 32,
            }}
          >
            Nothing sent yet.
          </Text>
        ) : (
          entries.map((entry) => {
            const color = CATEGORY_COLORS[entry.category] ?? t.muted;
            return (
              <View
                key={entry.id}
                style={{
                  backgroundColor: t.cardBg,
                  borderWidth: 1,
                  borderColor: t.border,
                  borderLeftWidth: 3,
                  borderLeftColor: color,
                  borderRadius: 12,
                  padding: 14,
                  gap: 6,
                }}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 999,
                      backgroundColor: `${color}22`,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "700", color }}>
                      {CATEGORY_LABELS[entry.category] ?? entry.category}
                    </Text>
                  </View>
                  {entry.isAnonymous ? (
                    <Text style={{ fontSize: 10, color: t.muted }}>Anonymous</Text>
                  ) : null}
                  <View style={{ flex: 1 }} />
                  <Text style={{ fontSize: 11, color: t.muted }}>
                    {dayjs(entry.createdAt).format("MMM D, YYYY")}
                  </Text>
                </View>
                <Text style={{ fontSize: 13, color: t.fg, lineHeight: 18 }}>
                  {entry.message}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
