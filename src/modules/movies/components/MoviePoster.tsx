import { Film } from "lucide-react-native";
import { Image } from "expo-image";
import { Text, View } from "react-native";
import { P, useThemePaint } from "@/core/theme/runtime";

type MoviePosterProps = {
  posterPath: string | null | undefined;
  title: string;
  size?: "sm" | "md" | "lg" | "xl";
  rounded?: boolean;
};

const SIZE_MAP = {
  sm: { width: 48, height: 72, radius: 6 },
  md: { width: 64, height: 96, radius: 8 },
  lg: { width: 96, height: 144, radius: 10 },
  xl: { width: 140, height: 210, radius: 12 },
};

export function MoviePoster({
  posterPath,
  title,
  size = "md",
  rounded = true,
}: MoviePosterProps) {
  useThemePaint();
  const dims = SIZE_MAP[size];
  const fallbackBg = P.surfaceElevated;
  const fallbackIcon = P.textMuted;
  const url = posterPath
    ? `https://image.tmdb.org/t/p/${size === "xl" ? "w342" : size === "lg" ? "w185" : "w154"}${posterPath}`
    : null;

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
          accessibilityLabel={`${title} poster`}
        />
      ) : (
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            padding: 4,
            gap: 4,
          }}
        >
          <Film size={dims.width * 0.3} color={fallbackIcon} />
          <Text
            numberOfLines={3}
            style={{
              fontSize: 9,
              color: fallbackIcon,
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            {title}
          </Text>
        </View>
      )}
    </View>
  );
}
