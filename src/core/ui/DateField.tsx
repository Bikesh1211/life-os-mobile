import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { CalendarDays, X } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { useTheme } from "./theme";

type Props = {
  /** ISO string, or null for "not set". */
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  accessibilityLabel: string;
  clearable?: boolean;
  mode?: "date" | "time" | "datetime";
};

export function DateField({
  value,
  onChange,
  placeholder = "Pick a date",
  accessibilityLabel,
  clearable = true,
  mode = "date",
}: Props) {
  const t = useTheme();
  const [open, setOpen] = useState(false);

  const format = mode === "time" ? "HH:mm" : "ddd, MMM D, YYYY";

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={() => setOpen(true)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: t.fieldBg,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      >
        <CalendarDays size={16} color={t.muted} />
        <Text
          style={{
            flex: 1,
            fontSize: 14,
            fontWeight: value ? "600" : "400",
            color: value ? t.fg : t.muted,
          }}
        >
          {value ? dayjs(value).format(format) : placeholder}
        </Text>
        {clearable && value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Clear ${accessibilityLabel}`}
            onPress={() => onChange(null)}
            hitSlop={8}
          >
            <X size={14} color={t.muted} />
          </Pressable>
        ) : null}
      </Pressable>

      {open ? (
        <DateTimePicker
          value={value ? dayjs(value).toDate() : new Date()}
          mode={mode === "datetime" ? "date" : mode}
          display={
            Platform.OS === "ios"
              ? mode === "time"
                ? "spinner"
                : "inline"
              : "default"
          }
          onChange={(_event: unknown, date?: Date) => {
            setOpen(Platform.OS === "ios");
            if (date) onChange(date.toISOString());
          }}
        />
      ) : null}
    </View>
  );
}
