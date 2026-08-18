import { Music } from "lucide-react-native";
import { Image } from "expo-image";
import { Text, View } from "react-native";
import { P, useThemePaint } from "@/core/theme/runtime";

type AlbumArtProps = {
  url: string | null | undefined;
  title: string;
  size?: "sm" | "md" | "lg" | "xl";
  rounded?: boolean;
};

const SIZE_MAP = {
  sm: { width: 40, height: 40, radius: 4 },
  md: { width: 56, height: 56, radius: 6 },
  lg: { width: 96, height: 96, radius: 8 },
  xl: { width: 140, height: 140, radius: 10 },
};

export function AlbumArt({
  url,
  title,
  size = "md",
  rounded = true,
}: AlbumArtProps) {
  useThemePaint();
  const dims = SIZE_MAP[size];
  const fallbackBg = P.surfaceElevated;
  const fallbackIcon = P.textMuted;

  return (
    <View
      style={{
        width: dims.width,
        height: dims.height,
        borderRadius: rounded ? dims.radius : 0,
        backgroundColor: fallbackBg,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {url ? (
        <Image
          source={{ uri: url }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          accessibilityLabel={`${title} album art`}
        />
      ) : (
        <Music size={dims.width * 0.4} color={fallbackIcon} />
      )}
    </View>
  );
}
