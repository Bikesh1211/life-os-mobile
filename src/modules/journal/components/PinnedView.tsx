import { useRouter } from "expo-router";
import { Pin } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { ACCENT } from "../constants";
import type { JournalEntry } from "../types";
import { JournalRow } from "./JournalRow";
import { P, useColorScheme } from "@/core/theme/runtime";

type Props = {
  entries: JournalEntry[];
  onTogglePin: (entry: JournalEntry) => void;
  onTogglePrivate: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
  busyIds: Set<string>;
};

export function PinnedView({
  entries,
  onTogglePin,
  onTogglePrivate,
  onDelete,
  busyIds,
}: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = P.textPrimary;
  const muted = P.textMuted;
  const { contentBottom } = useChromeInsets();
  const router = useRouter();

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingBottom: contentBottom + 24,
        gap: 10,
      }}
    >
      {entries.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 60, gap: 12 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              backgroundColor: isDark
                ? "rgba(59,130,246,0.1)"
                : "rgba(59,130,246,0.08)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Pin size={28} color={ACCENT} style={{ opacity: 0.5 }} />
          </View>
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: fg,
              textAlign: "center",
            }}
          >
            No pinned entries
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: muted,
              textAlign: "center",
              maxWidth: 260,
              lineHeight: 18,
            }}
          >
            Pin an entry from its action menu, or from the pin toggle in the
            editor, to keep it here.
          </Text>
        </View>
      ) : (
        entries.map((entry) => (
          <JournalRow
            key={entry.id}
            entry={entry}
            busy={busyIds.has(entry.id)}
            onPress={() => router.push(`/journal/${entry.id}`)}
            onTogglePin={onTogglePin}
            onTogglePrivate={onTogglePrivate}
            onDelete={onDelete}
          />
        ))
      )}
    </ScrollView>
  );
}
