import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  CloudOff,
  Settings2,
  Trash2,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { WebView } from "react-native-webview";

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

const EDITOR_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <script src="https://cdn.jsdelivr.net/npm/@tiptap/core@2.11.5/dist/index.umd.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@tiptap/starter-kit@2.11.5/dist/index.umd.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@tiptap/extension-underline@2.11.5/dist/index.umd.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@tiptap/extension-placeholder@2.11.5/dist/index.umd.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 15px; line-height: 1.6; padding: 16px;
      color: var(--fg); background: var(--bg);
    }
    .ProseMirror { outline: none; min-height: 320px; }
    .ProseMirror p { margin: 0.5em 0; }
    .ProseMirror h1 { font-size: 1.5em; font-weight: 700; margin: 0.8em 0 0.4em; }
    .ProseMirror h2 { font-size: 1.25em; font-weight: 600; margin: 0.6em 0 0.3em; }
    .ProseMirror h3 { font-size: 1.1em; font-weight: 600; margin: 0.5em 0 0.25em; }
    .ProseMirror ul, .ProseMirror ol { padding-left: 1.5em; }
    .ProseMirror blockquote {
      border-left: 3px solid #3b82f6; padding-left: 1em;
      color: var(--muted); margin: 0.5em 0;
    }
    .ProseMirror p.is-editor-empty:first-child::before {
      content: attr(data-placeholder); float: left; color: var(--muted);
      pointer-events: none; height: 0;
    }
  </style>
</head>
<body>
  <div id="editor"></div>
  <script>
    var editor = null;

    function send(payload) {
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    }

    function initEditor(text) {
      if (editor) editor.destroy();
      editor = new TiptapCore.Editor({
        element: document.querySelector('#editor'),
        extensions: [
          TiptapStarterKit.configure({ history: { depth: 100 } }),
          TiptapUnderline,
          TiptapPlaceholder.configure({ placeholder: 'Write your thoughts…' }),
        ],
        content: (text || '')
          .split('\\n\\n')
          .map(function (block) {
            return '<p>' + block.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\\n/g, '<br>') + '</p>';
          })
          .join(''),
        onUpdate: function (props) {
          send({ type: 'content', text: props.editor.getText() });
        },
      });
    }

    function handleMessage(event) {
      try {
        var msg = JSON.parse(event.data);
        if (msg.type === 'setContent') { initEditor(msg.content); return; }
        if (msg.type === 'setTheme') {
          document.documentElement.style.setProperty('--fg', msg.fg);
          document.documentElement.style.setProperty('--bg', msg.bg);
          document.documentElement.style.setProperty('--muted', msg.muted);
          return;
        }
        if (!editor) return;
        var chain = editor.chain().focus();
        switch (msg.type) {
          case 'toggleBold': chain.toggleBold().run(); break;
          case 'toggleItalic': chain.toggleItalic().run(); break;
          case 'toggleUnderline': chain.toggleUnderline().run(); break;
          case 'toggleHeading': chain.toggleHeading({ level: msg.level }).run(); break;
          case 'toggleBulletList': chain.toggleBulletList().run(); break;
          case 'toggleOrderedList': chain.toggleOrderedList().run(); break;
          case 'toggleBlockquote': chain.toggleBlockquote().run(); break;
          case 'undo': chain.undo().run(); break;
          case 'redo': chain.redo().run(); break;
        }
      } catch (e) {}
    }

    // Android delivers injected messages on document, iOS on window.
    window.addEventListener('message', handleMessage);
    document.addEventListener('message', handleMessage);

    function boot() {
      initEditor('');
      // Content arrives only once the native side knows the editor exists.
      send({ type: 'ready' });
    }

    if (document.readyState === 'complete') boot();
    else window.addEventListener('load', boot);
  </script>
</body>
</html>
`;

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
  const border = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const entryQuery = useJournalEntry(entryId ?? null);
  const create = useCreateJournalEntry();
  const update = useUpdateJournalEntry();
  const remove = useDeleteJournalEntry();

  const [values, setValues] = useState<JournalFormValues>(emptyValues);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editorReady, setEditorReady] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [pristine, setPristine] = useState<string>(() =>
    JSON.stringify(emptyValues()),
  );
  const webViewRef = useRef<WebView>(null);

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
  const seededContent = entry?.content ?? "";

  // The WebView can only receive content once its editor has booted. Loading
  // an empty document would just re-create the editor the user is typing in.
  useEffect(() => {
    if (!editorReady || !hydrated || !seededContent) return;
    webViewRef.current?.postMessage(
      JSON.stringify({ type: "setContent", content: seededContent }),
    );
  }, [editorReady, hydrated, seededContent]);

  useEffect(() => {
    if (!editorReady) return;
    webViewRef.current?.postMessage(
      JSON.stringify({ type: "setTheme", fg, bg, muted }),
    );
  }, [editorReady, fg, bg, muted]);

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

  const handleMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === "ready") setEditorReady(true);
      else if (msg.type === "content") {
        setValues((v) => (v.content === msg.text ? v : { ...v, content: msg.text }));
      }
    } catch {
      // A malformed bridge message is not worth surfacing.
    }
  }, []);

  const exec = useCallback((type: string, payload?: Record<string, unknown>) => {
    webViewRef.current?.postMessage(JSON.stringify({ type, ...payload }));
  }, []);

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

      <View
        style={{
          flexDirection: "row",
          paddingHorizontal: 8,
          paddingVertical: 4,
          gap: 2,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: border,
        }}
      >
        <FormatBtn label="B" hint="Bold" onPress={() => exec("toggleBold")} isDark={isDark} />
        <FormatBtn label="I" hint="Italic" onPress={() => exec("toggleItalic")} isDark={isDark} />
        <FormatBtn label="U" hint="Underline" onPress={() => exec("toggleUnderline")} isDark={isDark} />
        <View style={{ width: 1, backgroundColor: border, marginHorizontal: 4 }} />
        <FormatBtn label="H1" hint="Heading 1" onPress={() => exec("toggleHeading", { level: 1 })} isDark={isDark} />
        <FormatBtn label="H2" hint="Heading 2" onPress={() => exec("toggleHeading", { level: 2 })} isDark={isDark} />
        <FormatBtn label="H3" hint="Heading 3" onPress={() => exec("toggleHeading", { level: 3 })} isDark={isDark} />
        <View style={{ width: 1, backgroundColor: border, marginHorizontal: 4 }} />
        <FormatBtn label="•" hint="Bullet list" onPress={() => exec("toggleBulletList")} isDark={isDark} />
        <FormatBtn label="1." hint="Numbered list" onPress={() => exec("toggleOrderedList")} isDark={isDark} />
        <FormatBtn label="❝" hint="Quote" onPress={() => exec("toggleBlockquote")} isDark={isDark} />
      </View>

      <View style={{ flex: 1 }}>
        <WebView
          ref={webViewRef}
          source={{ html: EDITOR_HTML }}
          onMessage={handleMessage}
          style={{ backgroundColor: bg }}
          scrollEnabled
          showsVerticalScrollIndicator={false}
          javaScriptEnabled
          domStorageEnabled
          hideKeyboardAccessoryView
          originWhitelist={["*"]}
        />
      </View>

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

function FormatBtn({
  label,
  hint,
  onPress,
  isDark,
}: {
  label: string;
  hint: string;
  onPress: () => void;
  isDark: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 34,
        height: 34,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.5 : 1,
      })}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: "700",
          color: isDark ? "#e5e7eb" : "#374151",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
