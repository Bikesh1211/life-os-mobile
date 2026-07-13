import { useRouter } from "expo-router";
import { SafeAreaView, View } from "react-native";

import { FullScreenPlayer } from "@/modules/music/components/FullScreenPlayer";

export default function NowPlayingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <FullScreenPlayer onClose={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
