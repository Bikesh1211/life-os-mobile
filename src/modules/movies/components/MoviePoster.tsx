import { Film } from "lucide-react-native";
import { Image } from "expo-image";
import { Text, useColorScheme, View } from "react-native";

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
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const dims = SIZE_MAP[size];
  const fallbackBg = isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6";
  const fallbackIcon = isDark ? "#9ca3af" : "#6b7280";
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
          // expo-image defaults to disk-only, which re-decodes on every
          // scroll-back. Posters are small and heavily revisited, so keeping
          // the decoded bitmap in memory too is the cheaper trade.
          cachePolicy="memory-disk"
          // Posters render inside recycled list rows; without this a reused
          // row briefly shows the previous film's artwork.
          recyclingKey={url}
          transition={150}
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
