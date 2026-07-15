import { useLocalSearchParams } from "expo-router";
import { JournalEditor } from "@/modules/journal/components/JournalEditor";

export default function EditJournalEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <JournalEditor entryId={id} />;
}