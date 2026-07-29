import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  CloudOff,
  Settings2,
  Trash2,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ACCENT } from "../constants";
import { useAutoSave } from "../hooks/useAutoSave";
import {
  useCreateJournalEntry,
  useDeleteJournalEntry,
  useJournalEntry,
  useUpdateJournalEntry,
} from "../queries";
import type { CreateJournalInput, JournalFormValues } from "../types";
import { EntryDetailsSheet } from "./EntryDetailsSheet";
import { MarkdownComposer } from "./MarkdownComposer";


function emptyValues(): JournalFormValues {
  return {
    title: "",
    content: "",
    mood: null,
    reflectionScore: null,
    tags: [],
    isPinned: false,
    isPrivate: true,
    eventDate: null,
  };
}

function toPayload(values: JournalFormValues): CreateJournalInput {
  return {
    title: values.title.trim(),
    content: values.content.trim() || undefined,
    mood: values.mood ?? undefined,
    reflectionScore: values.reflectionScore ?? undefined,
    tags: values.tags,
    isPinned: values.isPinned,
    isPrivate: values.isPrivate,
    eventDate: values.eventDate ?? undefined,
  };
}

type Props = {
  entryId?: string;
};

export function JournalEditor({ entryId }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const entryQuery = useJournalEntry(entryId ?? null);
  const create = useCreateJournalEntry();
  const update = useUpdateJournalEntry();
  const remove = useDeleteJournalEntry();

  const [values, setValues] = useState<JournalFormValues>(emptyValues);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [pristine, setPristine] = useState<string>(() =>
    JSON.stringify(emptyValues()),
  );

  const entry = entryQuery.data ?? null;

  // Seed the form from the fetched entry once, without clobbering later edits.
  if (entry && loadedId !== entry.id) {
    const seeded: JournalFormValues = {
      title: entry.title,
      content: entry.content ?? "",
      mood: entry.mood,
      reflectionScore: entry.reflectionScore,
      tags: entry.tags ?? [],
      isPinned: entry.isPinned,
      isPrivate: entry.isPrivate,
      eventDate: entry.eventDate,
    };
    setLoadedId(entry.id);
    setValues(seeded);
    setPristine(JSON.stringify(seeded));
  }

  const hydrated = entryId ? loadedId !== null : true;

  const handleAutoSave = useCallback(async () => {
    if (!entryId || !values.title.trim()) return;
    await update.mutateAsync({ id: entryId, data: toPayload(values) });
  }, [entryId, values, update]);

  const autoSave = useAutoSave({ onSave: handleAutoSave, debounceMs: 3000 });
  const { scheduleSave } = autoSave;

  // Only existing entries autosave, and only once something actually changed —
  // a new entry needs an explicit first save.
  const dirty = JSON.stringify(values) !== pristine;
  useEffect(() => {
    if (!entryId || !hydrated || !dirty || !values.title.trim()) return;
    scheduleSave();
  }, [entryId, hydrated, dirty, values, scheduleSave]);

  const handleSave = useCallback(async () => {
    if (!values.title.trim()) return;
    setSaving(true);
    try {
      if (entryId) {
        await update.mutateAsync({ id: entryId, data: toPayload(values) });
      } else {
        await create.mutateAsync(toPayload(values));
      }
      router.back();
    } catch {
      Alert.alert("Could not save", "Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }, [values, entryId, create, update, router]);

  const handleDelete = useCallback(() => {
    if (!entryId) return;
    Alert.alert("Delete this entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await remove.mutateAsync(entryId);
            router.back();
          } catch {
            Alert.alert("Could not delete", "Check your connection and try again.");
          }
        },
      },
    ]);
  }, [entryId, remove, router]);

  const status = useMemo(() => {
    if (!entryId) return null;
    switch (autoSave.status) {
      case "saving":
        return { icon: CloudOff, label: "Saving…", color: muted };
      case "saved":
        return { icon: Check, label: "Saved", color: "#22c55e" };
      case "error":
        return { icon: CircleAlert, label: "Save failed", color: "#ef4444" };
      default:
        return null;
    }
  }, [entryId, autoSave.status, muted]);

  if (entryId && entryQuery.isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="small" color={ACCENT} />
      </View>
    );
  }

  if (entryId && !entryQuery.isLoading && !entry) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: insets.top,
          gap: 12,
        }}
      >
        <Text style={{ fontSize: 15, color: muted }}>Entry not found</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 9,
            borderRadius: 10,
            backgroundColor: ACCENT,
          }}
        >
          <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 13 }}>
            Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const canSave = values.title.trim().length > 0 && !saving;
  const StatusIcon = status?.icon;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: bg }}
    >
      <View style={{ paddingTop: insets.top }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 12,
            height: 48,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            hitSlop={8}
            style={{ padding: 4 }}
          >
            <ArrowLeft size={22} color={fg} />
          </Pressable>

          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 5 }}>
            {status && StatusIcon ? (
              <>
                <StatusIcon size={12} color={status.color} />
                <Text style={{ fontSize: 11, color: status.color }}>
                  {status.label}
                </Text>
              </>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Entry details"
            onPress={() => setDetailsOpen(true)}
            hitSlop={8}
            style={{ padding: 6 }}
          >
            <Settings2 size={18} color={muted} />
          </Pressable>

          {entryId ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete entry"
              onPress={handleDelete}
              hitSlop={8}
              style={{ padding: 6 }}
            >
              <Trash2 size={17} color="#ef4444" />
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={entryId ? "Update entry" : "Save entry"}
            onPress={handleSave}
            disabled={!canSave}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 8,
              backgroundColor: canSave ? ACCENT : "rgba(59,130,246,0.4)",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
              {saving ? "Saving…" : entryId ? "Update" : "Save"}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
        <TextInput
          accessibilityLabel="Entry title"
          value={values.title}
          onChangeText={(title) => setValues((v) => ({ ...v, title }))}
          placeholder="Title"
          placeholderTextColor={muted}
          style={{ fontSize: 22, fontWeight: "700", color: fg, padding: 0 }}
          returnKeyType="next"
        />
      </View>

      <MarkdownComposer
        value={values.content}
        onChangeText={(content) => setValues((v) => ({ ...v, content }))}
      />

      <EntryDetailsSheet
        visible={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        values={values}
        onChange={setValues}
        createdAt={entry?.createdAt}
        updatedAt={entry?.updatedAt}
      />
    </KeyboardAvoidingView>
  );
}
