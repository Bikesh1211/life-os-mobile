import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { WebView } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useJournalEntry, useCreateJournalEntry, useUpdateJournalEntry } from "../queries";
import type { Mood } from "../types";
import { MoodPicker } from "./MoodPicker";
import { ReflectionScorePicker } from "./ReflectionScorePicker";

const TIPTAP_HTML = `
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
      font-size: 15px; line-height: 1.6; padding: 16px; color: #111827;
    }
    .ProseMirror { outline: none; min-height: 300px; }
    .ProseMirror p { margin: 0.5em 0; }
    .ProseMirror h1 { font-size: 1.5em; font-weight: 700; margin: 0.8em 0 0.4em; }
    .ProseMirror h2 { font-size: 1.25em; font-weight: 600; margin: 0.6em 0 0.3em; }
    .ProseMirror h3 { font-size: 1.1em; font-weight: 600; margin: 0.5em 0 0.25em; }
    .ProseMirror ul, .ProseMirror ol { padding-left: 1.5em; }
    .ProseMirror blockquote {
      border-left: 3px solid #3b82f6; padding-left: 1em;
      color: #6b7280; margin: 0.5em 0;
    }
    .ProseMirror p.is-editor-empty:first-child::before {
      content: attr(data-placeholder); float: left; color: #adb5bd;
      pointer-events: none; height: 0;
    }
  </style>
</head>
<body>
  <div id="editor"></div>
  <script>
    let editor = null;
    function initEditor(content) {
      if (editor) editor.destroy();
      editor = new TiptapCore.Editor({
        element: document.querySelector('#editor'),
        extensions: [
          TiptapStarterKit.configure({ history: { depth: 100 } }),
          TiptapUnderline,
          TiptapPlaceholder.configure({ placeholder: 'Write your thoughts...' }),
        ],
        content: content || '',
        onUpdate: ({ editor }) => {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'content',
            html: editor.getHTML(),
            text: editor.getText(),
            json: JSON.stringify(editor.getJSON()),
          }));
        },
      });
    }

    window.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'setContent') {
          initEditor(msg.content);
        } else if (msg.type === 'toggleBold') {
          editor.chain().focus().toggleBold().run();
        } else if (msg.type === 'toggleItalic') {
          editor.chain().focus().toggleItalic().run();
        } else if (msg.type === 'toggleHeading') {
          editor.chain().focus().toggleHeading({ level: msg.level }).run();
        } else if (msg.type === 'toggleBulletList') {
          editor.chain().focus().toggleBulletList().run();
        } else if (msg.type === 'toggleOrderedList') {
          editor.chain().focus().toggleOrderedList().run();
        } else if (msg.type === 'toggleBlockquote') {
          editor.chain().focus().toggleBlockquote().run();
        } else if (msg.type === 'toggleUnderline') {
          editor.chain().focus().toggleUnderline().run();
        } else if (msg.type === 'undo') {
          editor.chain().focus().undo().run();
        } else if (msg.type === 'redo') {
          editor.chain().focus().redo().run();
        }
      } catch (e) {}
    });

    document.addEventListener('DOMContentLoaded', () => initEditor(''));
  </script>
</body>
</html>
`;

type Props = {
  entryId?: string;
};

export function JournalEditor({ entryId }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: existingEntry, isLoading: entryLoading } = useJournalEntry(entryId ?? null);
  const create = useCreateJournalEntry();
  const update = useUpdateJournalEntry();

  const [title, setTitle] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [reflectionScore, setReflectionScore] = useState<number | null>(null);
  const [contentText, setContentText] = useState("");
  const [contentJson, setContentJson] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (existingEntry) {
      setTitle(existingEntry.title);
      setMood(existingEntry.mood);
      setReflectionScore(existingEntry.reflectionScore);
      setContentText(existingEntry.content ?? "");
      if (webViewRef.current && existingEntry.content) {
        webViewRef.current.postMessage(
          JSON.stringify({ type: "setContent", content: existingEntry.content }),
        );
      }
    }
  }, [existingEntry]);

  const handleWebViewMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === "content") {
        setContentText(msg.text);
        setContentJson(msg.json);
      }
    } catch {}
  }, []);

  const execEditor = useCallback((cmd: string, payload?: Record<string, unknown>) => {
    webViewRef.current?.postMessage(JSON.stringify({ type: cmd, ...payload }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (entryId) {
        await update.mutateAsync({
          id: entryId,
          data: { title: title.trim(), content: contentText || undefined, mood: mood ?? undefined, reflectionScore: reflectionScore ?? undefined },
        });
      } else {
        await create.mutateAsync({
          title: title.trim(), content: contentText || undefined, mood: mood ?? undefined, reflectionScore: reflectionScore ?? undefined,
        });
      }
      router.back();
    } catch {}
    setSaving(false);
  }, [title, contentText, mood, reflectionScore, entryId, create, update, router]);

  if (entryLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="small" color="#3b82f6" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: bg }}
    >
      <View style={{ paddingTop: insets.top }}>
        <View style={{
          flexDirection: "row", alignItems: "center", justifyContent: "space-between",
          paddingHorizontal: 12, height: 48,
        }}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={{ padding: 4 }}>
            <ArrowLeft size={22} color={fg} />
          </Pressable>
          <Text style={{ fontSize: 15, fontWeight: "700", color: fg }}>
            {entryId ? "Edit Entry" : "New Entry"}
          </Text>
          <Pressable
            onPress={handleSave}
            disabled={saving || !title.trim()}
            style={{
              paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8,
              backgroundColor: !title.trim() ? "rgba(59,130,246,0.4)" : "#3b82f6",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
              {saving ? "Saving..." : "Save"}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 4, gap: 8 }}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={muted}
          style={{ fontSize: 22, fontWeight: "700", color: fg, padding: 0 }}
          returnKeyType="next"
        />

        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <MoodPicker value={mood} onChange={setMood} />
          <View style={{ flex: 1 }}>
            <ReflectionScorePicker value={reflectionScore} onChange={setReflectionScore} />
          </View>
        </View>
      </View>

      <View style={{
        flexDirection: "row", paddingHorizontal: 8, paddingVertical: 4, gap: 2,
        borderBottomWidth: 1, borderBottomColor: border,
      }}>
        <ToolbarBtn label="B" onPress={() => execEditor("toggleBold")} isDark={isDark} />
        <ToolbarBtn label="I" onPress={() => execEditor("toggleItalic")} isDark={isDark} />
        <ToolbarBtn label="U" onPress={() => execEditor("toggleUnderline")} isDark={isDark} />
        <View style={{ width: 1, backgroundColor: border, marginHorizontal: 4 }} />
        <ToolbarBtn label="H1" onPress={() => execEditor("toggleHeading", { level: 1 })} isDark={isDark} />
        <ToolbarBtn label="H2" onPress={() => execEditor("toggleHeading", { level: 2 })} isDark={isDark} />
        <ToolbarBtn label="H3" onPress={() => execEditor("toggleHeading", { level: 3 })} isDark={isDark} />
        <View style={{ width: 1, backgroundColor: border, marginHorizontal: 4 }} />
        <ToolbarBtn label="•" onPress={() => execEditor("toggleBulletList")} isDark={isDark} />
        <ToolbarBtn label="1." onPress={() => execEditor("toggleOrderedList")} isDark={isDark} />
        <ToolbarBtn label={'"'} onPress={() => execEditor("toggleBlockquote")} isDark={isDark} />
      </View>

      <View style={{ flex: 1 }}>
        <WebView
          ref={webViewRef}
          source={{ html: TIPTAP_HTML }}
          onMessage={handleWebViewMessage}
          style={{ backgroundColor: bg }}
          scrollEnabled
          showsVerticalScrollIndicator={false}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={["*"]}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function ToolbarBtn({ label, onPress, isDark }: { label: string; onPress: () => void; isDark: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 34, height: 34, borderRadius: 6,
        alignItems: "center", justifyContent: "center",
      }}
    >
      <Text style={{
        fontSize: 13, fontWeight: "700",
        color: isDark ? "#e5e7eb" : "#374151",
      }}>
        {label}
      </Text>
    </Pressable>
  );
}