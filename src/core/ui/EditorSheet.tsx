import { X } from "lucide-react-native";
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

export type EditorTheme = {
  isDark: boolean;
  cardBg: string;
  fg: string;
  muted: string;
  fieldBg: string;
  fieldBorder: string;
  errorColor: string;
  divider: string;
  cancelBg: string;
  primary: string;
  onPrimary: string;
};

const EditorThemeContext = createContext<EditorTheme | null>(null);

export function useEditorTheme(): EditorTheme {
  const ctx = useContext(EditorThemeContext);
  const fallback = useDefaultEditorTheme();
  return ctx ?? fallback;
}

function useDefaultEditorTheme(): EditorTheme {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return useMemo(
    () => ({
      isDark,
      cardBg: isDark ? "#14141f" : "#ffffff",
      fg: isDark ? "#ffffff" : "#111827",
      muted: isDark ? "#9ca3af" : "#6b7280",
      fieldBg: isDark ? "rgba(255,255,255,0.06)" : "#ffffff",
      fieldBorder: isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb",
      errorColor: "#ef4444",
      divider: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
      cancelBg: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
      primary: "#3b82f6",
      onPrimary: "#ffffff",
    }),
    [isDark],
  );
}

export type EditorApi<V> = {
  values: V;
  setValues: (updater: (prev: V) => V) => void;
  errors: Record<string, string>;
  setError: (field: string, message: string | null) => void;
};

type EditorSheetProps<V> = {
  visible: boolean;
  onClose: () => void;
  initial: unknown;
  defaultValues: (initial: unknown) => V;
  validate: (values: V) => Record<string, string>;
  title: string;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (values: V) => Promise<void> | void;
  children: (api: EditorApi<V>) => ReactNode;
  footer?: ReactNode;
};

export function EditorSheet<V>({
  visible,
  onClose,
  initial,
  defaultValues,
  validate,
  title,
  submitLabel,
  submitting,
  onSubmit,
  children,
  footer,
}: EditorSheetProps<V>) {
  const theme = useDefaultEditorTheme();
  const [values, setValues] = useState<V>(() => defaultValues(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastReset, setLastReset] = useState<{ visible: boolean; initial: unknown }>(
    {
      visible,
      initial,
    },
  );

  if (lastReset.visible !== visible || lastReset.initial !== initial) {
    setLastReset({ visible, initial });
    setValues(defaultValues(initial));
    setErrors({});
  }

  const setError = (field: string, message: string | null) => {
    setErrors((prev) => {
      if (message === null) {
        if (!(field in prev)) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }
      if (prev[field] === message) return prev;
      return { ...prev, [field]: message };
    });
  };

  const handleSubmit = async () => {
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    await onSubmit(values);
  };

  const primaryLabel = submitting ? "Saving…" : submitLabel;

  return (
    <EditorThemeContext.Provider value={theme}>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.5)",
              justifyContent: "flex-end",
            }}
          >
            <Pressable
              accessibilityLabel="Dismiss"
              onPress={onClose}
              style={{ flex: 1 }}
            />
            <View
              style={{
                backgroundColor: theme.cardBg,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingTop: 8,
                maxHeight: "92%",
              }}
            >
              <View style={{ alignItems: "center", paddingVertical: 8 }}>
                <View
                  style={{
                    width: 36,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: theme.isDark
                      ? "rgba(255,255,255,0.15)"
                      : "rgba(0,0,0,0.15)",
                  }}
                />
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 20,
                  paddingVertical: 8,
                }}
              >
                <Text style={{ fontSize: 18, fontWeight: "700", color: theme.fg }}>
                  {title}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={onClose}
                  hitSlop={8}
                  style={{
                    padding: 6,
                    borderRadius: 999,
                    backgroundColor: theme.cancelBg,
                  }}
                >
                  <X size={18} color={theme.muted} />
                </Pressable>
              </View>

              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  paddingHorizontal: 20,
                  paddingBottom: 24,
                  gap: 14,
                }}
              >
                {children({ values, setValues, errors, setError })}

                {footer}

                <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={onClose}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: "center",
                      backgroundColor: theme.cancelBg,
                    }}
                  >
                    <Text style={{ color: theme.fg, fontSize: 14, fontWeight: "600" }}>
                      Cancel
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleSubmit}
                    disabled={submitting}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: "center",
                      backgroundColor: theme.primary,
                      opacity: submitting ? 0.7 : 1,
                    }}
                  >
                    <Text
                      style={{
                        color: theme.onPrimary,
                        fontSize: 14,
                        fontWeight: "700",
                      }}
                    >
                      {primaryLabel}
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </EditorThemeContext.Provider>
  );
}