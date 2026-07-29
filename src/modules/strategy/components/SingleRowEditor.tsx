import { Check, Save } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import { useSaveSection } from "../queries";
import type { SectionContent, SectionDef, StrategySection } from "../types";
import { emptyContent, FieldInput } from "./FieldInput";

type Props = {
  section: SectionDef;
  existing: StrategySection | undefined;
};

/**
 * One record with many fields. POSTing a single-row section type upserts, so
 * saving repeatedly never creates duplicates.
 */
export function SingleRowEditor({ section, existing }: Props) {
  const t = useTheme();
  const save = useSaveSection();

  const [values, setValues] = useState<SectionContent>(
    () => existing?.content ?? emptyContent(section.fields),
  );
  const [loadedId, setLoadedId] = useState<string | null>(existing?.id ?? null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Adopt the server copy when it first arrives, without discarding edits made
  // since — the id only changes when a different record loads.
  if (existing && loadedId !== existing.id) {
    setLoadedId(existing.id);
    setValues(existing.content);
  }

  const handleSave = useCallback(async () => {
    try {
      await save.mutateAsync({ sectionType: section.type, content: values });
      setSavedAt(Date.now());
    } catch {
      // Leave the form untouched so nothing typed is lost.
    }
  }, [save, section.type, values]);

  return (
    <View style={{ gap: 14 }}>
      <View
        style={{
          backgroundColor: t.cardBg,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 12,
          padding: 16,
          gap: 14,
        }}
      >
        {section.fields.map((field) => (
          <FieldInput
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={(value) =>
              setValues((prev) => ({ ...prev, [field.key]: value }))
            }
          />
        ))}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Save ${section.label}`}
          onPress={handleSave}
          disabled={save.isPending}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: t.accent,
            opacity: save.isPending ? 0.6 : 1,
          }}
        >
          {save.isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Save size={15} color="#ffffff" />
          )}
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#ffffff" }}>
            Save
          </Text>
        </Pressable>

        {savedAt !== null && !save.isPending ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Check size={13} color={t.success} />
            <Text style={{ fontSize: 12, color: t.success }}>Saved</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
