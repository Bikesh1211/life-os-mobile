import dayjs from "dayjs";
import { RotateCcw, Save } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { useTheme } from "@/core/ui/theme";

import {
  useRestoreStrategyVersion,
  useSaveStrategyVersion,
  useStrategyVersions,
} from "../queries";

export function VersionsPanel() {
  const t = useTheme();
  const versionsQuery = useStrategyVersions();
  const saveVersion = useSaveStrategyVersion();
  const restore = useRestoreStrategyVersion();

  const [summary, setSummary] = useState("");
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const handleSave = useCallback(async () => {
    try {
      await saveVersion.mutateAsync(summary.trim() || undefined);
      setSummary("");
    } catch {
      Alert.alert("Could not save", "Check your connection and try again.");
    }
  }, [saveVersion, summary]);

  const handleRestore = useCallback(
    (id: string, versionNumber: number) => {
      Alert.alert(
        `Restore version ${versionNumber}?`,
        "This replaces all current Operating Manual content. Anything not saved to a version will be lost.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Restore",
            style: "destructive",
            onPress: async () => {
              setRestoringId(id);
              try {
                await restore.mutateAsync(id);
              } catch {
                Alert.alert("Could not restore", "Please try again.");
              } finally {
                setRestoringId(null);
              }
            },
          },
        ],
      );
    },
    [restore],
  );

  const versions = versionsQuery.data ?? [];

  return (
    <View style={{ gap: 12 }}>
      <View
        style={{
          backgroundColor: t.cardBg,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 12,
          padding: 16,
          gap: 10,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg }}>
          Save a version
        </Text>
        <Text style={{ fontSize: 12, color: t.muted, lineHeight: 17 }}>
          Snapshots the whole manual so you can roll back to it later.
        </Text>
        <TextInput
          accessibilityLabel="Version summary"
          value={summary}
          onChangeText={setSummary}
          placeholder="What changed? (optional)"
          placeholderTextColor={t.muted}
          style={{
            fontSize: 14,
            color: t.fg,
            backgroundColor: t.fieldBg,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save version"
          onPress={handleSave}
          disabled={saveVersion.isPending}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingVertical: 11,
            borderRadius: 10,
            backgroundColor: t.accent,
            opacity: saveVersion.isPending ? 0.6 : 1,
          }}
        >
          {saveVersion.isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Save size={15} color="#ffffff" />
          )}
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
            Save Version
          </Text>
        </Pressable>
      </View>

      {versionsQuery.isLoading ? (
        <ActivityIndicator size="small" color={t.accent} />
      ) : versions.length === 0 ? (
        <Text
          style={{
            fontSize: 13,
            color: t.muted,
            textAlign: "center",
            paddingVertical: 32,
          }}
        >
          No versions saved yet.
        </Text>
      ) : (
        versions.map((version) => (
          <View
            key={version.id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              backgroundColor: t.cardBg,
              borderWidth: 1,
              borderColor: t.border,
              borderRadius: 12,
              padding: 14,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg }}>
                Version {version.versionNumber}
              </Text>
              {version.summary ? (
                <Text style={{ fontSize: 12, color: t.fg, marginTop: 2 }}>
                  {version.summary}
                </Text>
              ) : null}
              <Text style={{ fontSize: 11, color: t.muted, marginTop: 3 }}>
                {dayjs(version.createdAt).format("MMM D, YYYY h:mm A")} ·{" "}
                {version.wordCount} words
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Restore version ${version.versionNumber}`}
              onPress={() => handleRestore(version.id, version.versionNumber)}
              disabled={restoringId !== null}
              hitSlop={8}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: t.fieldBg,
              }}
            >
              {restoringId === version.id ? (
                <ActivityIndicator size="small" color={t.accent} />
              ) : (
                <RotateCcw size={16} color={t.accent} />
              )}
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}
