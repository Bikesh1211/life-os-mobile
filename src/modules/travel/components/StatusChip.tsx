import { Text, View } from "react-native";

import { STATUS_COLORS, STATUS_NAMES } from "../constants";
import type { TripStatus, TripVisibleStatus } from "../types";
import { useColorScheme } from "@/core/theme/runtime";

type StatusChipProps = {
  status: TripStatus;
};

function labelFor(status: TripStatus): string {
  if (status === "cancelled") return "Cancelled";
  return STATUS_NAMES[status as TripVisibleStatus];
}

export function StatusChip({ status }: StatusChipProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const accent = STATUS_COLORS[status];
  return (
    <View
      style={{
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 4,
        backgroundColor: isDark ? `${accent}33` : `${accent}22`,
        alignSelf: "flex-start",
        justifyContent: "center",
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          fontSize: 10,
          lineHeight: 14,
          fontWeight: "700",
          color: accent,
          letterSpacing: 0.4,
          textTransform: "uppercase",
          includeFontPadding: false,
        }}
      >
        {labelFor(status)}
      </Text>
    </View>
  );
}
