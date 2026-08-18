import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { P } from "@/core/theme/runtime";

/** One bordered section of the settings screen. Title, blurb, contents. */
export function SettingsCard({
  title,
  blurb,
  children,
}: {
  title: string;
  blurb?: string;
  children: ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: P.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: P.border,
        padding: 16,
        gap: 12,
      }}
    >
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: P.textPrimary }}>{title}</Text>
        {blurb ? (
          <Text style={{ fontSize: 13, lineHeight: 18, color: P.textMuted }}>{blurb}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** A labelled control with its explanation underneath. */
export function SettingsRow({
  label,
  note,
  control,
  first = false,
}: {
  label: string;
  note: string;
  control: ReactNode;
  first?: boolean;
}) {
  return (
    <View
      style={{
        gap: 8,
        paddingTop: first ? 0 : 14,
        marginTop: first ? 0 : 2,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: P.border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: "600", color: P.textPrimary, flexShrink: 1 }}>
          {label}
        </Text>
        {control}
      </View>
      <Text style={{ fontSize: 12, lineHeight: 17, color: P.textMuted }}>{note}</Text>
    </View>
  );
}
