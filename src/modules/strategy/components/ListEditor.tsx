import { Pencil, Plus, Trash2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";

import { useTheme } from "@/core/ui/theme";

import { useDeleteSection, useSaveSection, useUpdateSection } from "../queries";
import type { SectionContent, SectionDef, StrategySection } from "../types";
import { ItemSheet } from "./ItemSheet";

type Props = {
  section: SectionDef;
  items: StrategySection[];
};

/** A collection of records, each editable in a sheet. */
export function ListEditor({ section, items }: Props) {
  const t = useTheme();
  const save = useSaveSection();
  const update = useUpdateSection();
  const remove = useDeleteSection();

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<StrategySection | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());

  const handleCreate = useCallback(
    async (content: SectionContent) => {
      try {
        await save.mutateAsync({ sectionType: section.type, content });
        setCreateOpen(false);
      } catch {
        // Keep the sheet open so the entered content survives.
      }
    },
    [save, section.type],
  );

  const handleUpdate = useCallback(
    async (content: SectionContent) => {
      if (!editing) return;
      try {
        await update.mutateAsync({
          sectionType: section.type,
          id: editing.id,
          content,
        });
        setEditing(null);
      } catch {
        // Same here.
      }
    },
    [editing, update, section.type],
  );

  const handleDelete = useCallback(
    (item: StrategySection) => {
      const title = String(item.content[section.fields[0].key] ?? "this entry");
      Alert.alert(`Delete "${title}"?`, "This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setBusyIds((prev) => new Set(prev).add(item.id));
            try {
              await remove.mutateAsync({
                sectionType: section.type,
                id: item.id,
              });
            } catch {
              // The list refetches on success; a failure changes nothing.
            } finally {
              setBusyIds((prev) => {
                const next = new Set(prev);
                next.delete(item.id);
                return next;
              });
            }
          },
        },
      ]);
    },
    [remove, section],
  );

  const [titleField, ...detailFields] = section.fields;

  return (
    <View style={{ gap: 10 }}>
      {items.length === 0 ? (
        <View
          style={{
            backgroundColor: t.cardBg,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 12,
            padding: 28,
            alignItems: "center",
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 13, color: t.muted, textAlign: "center" }}>
            {section.emptyMessage}
          </Text>
        </View>
      ) : (
        items.map((item) => {
          const busy = busyIds.has(item.id);
          const title = String(item.content[titleField.key] ?? "") || "Untitled";
          return (
            <View
              key={item.id}
              style={{
                backgroundColor: t.cardBg,
                borderWidth: 1,
                borderColor: t.border,
                borderRadius: 12,
                padding: 14,
                gap: 8,
                opacity: busy ? 0.5 : 1,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Text
                  numberOfLines={2}
                  style={{ flex: 1, fontSize: 15, fontWeight: "700", color: t.fg }}
                >
                  {title}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${title}`}
                  onPress={() => setEditing(item)}
                  hitSlop={8}
                  style={{ padding: 4 }}
                >
                  <Pencil size={15} color={t.muted} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${title}`}
                  onPress={() => handleDelete(item)}
                  hitSlop={8}
                  style={{ padding: 4 }}
                >
                  {busy ? (
                    <ActivityIndicator size="small" color={t.danger} />
                  ) : (
                    <Trash2 size={15} color={t.danger} />
                  )}
                </Pressable>
              </View>

              {detailFields.map((field) => {
                const raw = item.content[field.key];
                const text = raw === undefined || raw === "" ? "—" : String(raw);
                return (
                  <View key={field.key} style={{ gap: 1 }}>
                    <Text style={{ fontSize: 11, color: t.muted }}>
                      {field.label}
                    </Text>
                    <Text style={{ fontSize: 13, color: t.fg, lineHeight: 18 }}>
                      {text}
                    </Text>
                  </View>
                );
              })}
            </View>
          );
        })
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={section.addLabel ?? "Add"}
        onPress={() => setCreateOpen(true)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingVertical: 12,
          borderRadius: 10,
          backgroundColor: t.accentSoft,
        }}
      >
        <Plus size={16} color={t.accent} />
        <Text style={{ fontSize: 13, fontWeight: "700", color: t.accent }}>
          {section.addLabel ?? "Add"}
        </Text>
      </Pressable>

      <ItemSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        section={section}
        initial={null}
        submitting={save.isPending}
        onSubmit={handleCreate}
      />
      <ItemSheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        section={section}
        initial={editing}
        submitting={update.isPending}
        onSubmit={handleUpdate}
      />
    </View>
  );
}
