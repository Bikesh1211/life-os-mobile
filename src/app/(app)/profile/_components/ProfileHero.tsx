import { Image } from "expo-image";
import { Calendar, Mail, Trophy } from "lucide-react-native";
import { Text, View } from "react-native";

import type { LevelInfo } from "../_types";

const RING_YELLOW = "#f59e0b";
const PROGRESS_YELLOW = "#d97706";

type ProfileHeroProps = {
  fullName: string | null;
  email: string | null;
  imageUrl: string | null;
  level: number;
  totalXp: number;
  progress: number;
  createdAt: Date | null;
};

export function ProfileHero({
  fullName,
  email,
  imageUrl,
  level,
  totalXp,
  progress,
  createdAt,
}: ProfileHeroProps) {
  const joinYear = createdAt?.getFullYear() ?? "—";

  return (
    <View
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
        padding: 16,
        backgroundColor: "#14141f",
      }}
    >
      <View
        style={{
          position: "absolute",
          right: -64,
          top: -64,
          width: 192,
          height: 192,
          borderRadius: 96,
          backgroundColor: "rgba(245,158,11,0.10)",
          opacity: 0.4,
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: -48,
          left: -48,
          width: 144,
          height: 144,
          borderRadius: 72,
          backgroundColor: "rgba(59,130,246,0.10)",
          opacity: 0.4,
        }}
      />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              borderWidth: 2,
              borderColor: "rgba(245,158,11,0.30)",
            }}
            contentFit="cover"
            accessibilityLabel="Profile photo"
          />
        ) : (
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "rgba(245,158,11,0.18)",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 2,
              borderColor: "rgba(245,158,11,0.30)",
            }}
          >
            <Text style={{ fontSize: 24, fontWeight: "800", color: RING_YELLOW }}>
              {(fullName ?? email ?? "U").charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={{ flex: 1, minWidth: 140, gap: 2 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#ffffff" }}>
            {fullName ?? "User"}
          </Text>
          {email ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Mail size={12} color="#9ca3af" />
              <Text style={{ fontSize: 13, color: "#9ca3af" }}>{email}</Text>
            </View>
          ) : null}
          {createdAt ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Calendar size={12} color="#9ca3af" />
              <Text style={{ fontSize: 13, color: "#9ca3af" }}>Joined {joinYear}</Text>
            </View>
          ) : null}
        </View>

        <LevelChip level={level} totalXp={totalXp} progress={progress} />
      </View>
    </View>
  );
}

function LevelChip({
  level,
  totalXp,
  progress,
}: Pick<LevelInfo, "level"> & { totalXp: number; progress: number }) {
  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "rgba(245,158,11,0.15)",
        borderWidth: 1,
        borderColor: "rgba(245,158,11,0.25)",
      }}
    >
      <Trophy size={14} color={RING_YELLOW} />
      <Text style={{ fontSize: 11, fontWeight: "600", color: RING_YELLOW }}>
        Lvl {level}
      </Text>
      <View
        style={{
          width: 60,
          height: 4,
          borderRadius: 2,
          overflow: "hidden",
          backgroundColor: "rgba(255,255,255,0.10)",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${progress}%`,
            backgroundColor: PROGRESS_YELLOW,
            borderRadius: 2,
          }}
        />
      </View>
      <Text style={{ fontSize: 10, color: "#9ca3af" }}>
        {totalXp.toLocaleString()} XP
      </Text>
    </View>
  );
}
