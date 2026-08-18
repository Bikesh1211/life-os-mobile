import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

import {
  useCreateTimelineEvent,
  useDeleteTimelineEvent,
  useUpdateTimelineEvent,
} from "../queries";
import type { TimelineEventWithDuration } from "../types";
import { EventForm } from "./EventForm";
import { TimelineSheet } from "./TimelineSheet";
import { useColorScheme } from "@/core/theme/runtime";

type EventCreateSheetProps = {
  visible: boolean;
  onClose: () => void;
};

export function EventCreateSheet({ visible, onClose }: EventCreateSheetProps) {
  const create = useCreateTimelineEvent();
  const [error, setError] = useState<string | null>(null);

  if (!visible) return null;

  return (
    <TimelineSheet
      visible={visible}
      onClose={onClose}
      title="New Timeline Event"
    >
      <EventForm
        initial={null}
        submitting={create.isPending}
        submitLabel="Create Event"
        onCancel={onClose}
        onSubmit={async (input) => {
          try {
            await create.mutateAsync(input);
            onClose();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to create event");
          }
        }}
      />
      {error ? <ErrorBanner message={error} /> : null}
    </TimelineSheet>
  );
}

type EventEditSheetProps = {
  visible: boolean;
  onClose: () => void;
  event: TimelineEventWithDuration | null;
};

export function EventEditSheet({
  visible,
  onClose,
  event,
}: EventEditSheetProps) {
  const update = useUpdateTimelineEvent();
  const remove = useDeleteTimelineEvent();
  const [error, setError] = useState<string | null>(null);

  if (!visible || !event) return null;

  const handleDelete = () => {
    Alert.alert("Delete this event?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await remove.mutateAsync(event.id);
            onClose();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to delete");
          }
        },
      },
    ]);
  };

  return (
    <TimelineSheet visible={visible} onClose={onClose} title="Edit Event">
      <EventForm
        initial={event}
        submitting={update.isPending}
        submitLabel="Save Changes"
        onCancel={onClose}
        onSubmit={async (input) => {
          try {
            await update.mutateAsync({ id: event.id, data: input });
            onClose();
          } catch (e) {
            setError(
              e instanceof Error ? e.message : "Failed to update event",
            );
          }
        }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete event"
        onPress={handleDelete}
        disabled={remove.isPending}
        style={{
          marginTop: 4,
          paddingVertical: 12,
          borderRadius: 10,
          alignItems: "center",
          backgroundColor: "rgba(239,68,68,0.12)",
          opacity: remove.isPending ? 0.6 : 1,
        }}
      >
        <Text style={{ color: "#ef4444", fontSize: 14, fontWeight: "700" }}>
          {remove.isPending ? "Deleting…" : "Delete"}
        </Text>
      </Pressable>
      {error ? <ErrorBanner message={error} /> : null}
    </TimelineSheet>
  );
}

function ErrorBanner({ message }: { message: string }) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: isDark ? "rgba(239,68,68,0.18)" : "rgba(239,68,68,0.10)",
      }}
    >
      <Text style={{ color: "#ef4444", fontSize: 12 }}>{message}</Text>
    </View>
  );
}
