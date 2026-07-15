import { useRouter } from "expo-router";
import { Pin } from "lucide-react-native";
import { ScrollView, Text, useColorScheme, View } from "react-native";

import { useChromeInsets } from "@/constants/chrome";

import { JournalRow } from "./JournalRow";
import type { JournalEntry } from "../types";

type Props = {
  entries: JournalEntry[];
  isLoading: boolean;
};

export function PinnedView({ entries, isLoading }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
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
          <View style={{
            width: 56, height: 56, borderRadius: 16,
            backgroundColor: isDark ? "rgba(59,130,246,0.1)" : "rgba(59,130,246,0.08)",
            alignItems: "center", justifyContent: "center",
          }}>
            <Pin size={28} color="#3b82f6" style={{ opacity: 0.5 }} />
          </View>
          <Text style={{ fontSize: 15, fontWeight: "600", color: fg, textAlign: "center", maxWidth: 240 }}>
            No pinned entries
          </Text>
          <Text style={{ fontSize: 13, color: muted, textAlign: "center", maxWidth: 260 }}>
            Pin an entry to see it here. Open an entry and tap the pin icon to pin it.
          </Text>
        </View>
      ) : (
        entries.map((entry) => (
          <JournalRow
            key={entry.id}
            entry={entry}
            onPress={() => router.push(`/journal/${entry.id}`)}
            onDeleted={() => {}}
          />
        ))
      )}
    </ScrollView>
  );
}