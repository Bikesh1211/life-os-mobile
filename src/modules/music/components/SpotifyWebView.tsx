import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

const SPOTIFY_URL = "https://open.spotify.com/";

function ProgressBar({
  progress,
  visible,
}: {
  progress: number;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <View style={progressBarStyles.track}>
      <View style={[progressBarStyles.fill, { width: `${progress * 100}%` }]} />
    </View>
  );
}

function ErrorState({
  isDark,
  onRetry,
}: {
  isDark: boolean;
  onRetry: () => void;
}) {
  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View style={[errorStyles.container, { backgroundColor: bg }]}>
      <View style={[errorStyles.card, { backgroundColor: cardBg }]}>
        <Text style={[errorStyles.title, { color: fg }]}>Couldn&apos;t load Spotify</Text>
        <Text style={[errorStyles.subtitle, { color: muted }]}>
          Check your connection and try again.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry"
          onPress={onRetry}
          style={[errorStyles.button, { backgroundColor: "#1db954" }]}
        >
          <Text style={errorStyles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function SpotifyWebView() {
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setHasError(false);
    webViewRef.current?.reload();
  }, []);

  const handleRetry = useCallback(() => {
    setHasError(false);
    setIsLoading(true);
    setProgress(0);
    webViewRef.current?.reload();
  }, []);

  const handleNavigationStateChange = useCallback(
    (navState: { canGoBack: boolean }) => {
      setCanGoBack(navState.canGoBack);
    },
    [],
  );

  const handleScroll = useCallback(
    (e: { nativeEvent: { contentOffset: { y: number } } }) => {
      setScrollY(e.nativeEvent.contentOffset.y);
    },
    [],
  );

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  if (hasError) {
    return <ErrorState isDark={isDark} onRetry={handleRetry} />;
  }

  const showProgress = isLoading && !refreshing && progress < 1;
  const showLoadingOverlay = isLoading && !hasError && !refreshing;
  const showAndroidRefreshHint = Platform.OS === "android" && scrollY <= 0 && !refreshing;

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#0a0a15" : "#ffffff" }]}>
      <ProgressBar progress={progress} visible={showProgress} />

      <View style={styles.webviewWrapper}>
        <WebView
          ref={webViewRef}
          source={{ uri: SPOTIFY_URL }}
          style={[styles.webview, { backgroundColor: isDark ? "#0a0a15" : "#ffffff" }]}
          onLoadStart={() => {
            if (!refreshing) setIsLoading(true);
            setHasError(false);
            setProgress(0);
          }}
          onLoadEnd={() => {
            setIsLoading(false);
            setRefreshing(false);
          }}
          onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress)}
          onError={() => setHasError(true)}
          onNavigationStateChange={handleNavigationStateChange}
          onScroll={handleScroll}
          {...(Platform.OS === "ios" ? { pullToRefreshEnabled: true } : {})}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          androidLayerType="hardware"
          mixedContentMode="compatibility"
          applicationNameForUserAgent="LifeOS"
          startInLoadingState={false}
        />

        {showLoadingOverlay && (
          <View style={[styles.loadingOverlay, { backgroundColor: isDark ? "rgba(10,10,21,0.8)" : "rgba(255,255,255,0.8)" }]}>
            <ActivityIndicator size="large" color="#1db954" />
          </View>
        )}

        {showAndroidRefreshHint && (
          <Pressable
            style={styles.refreshHint}
            onPress={handleRefresh}
            accessibilityRole="button"
            accessibilityLabel="Refresh Spotify"
          >
            <View style={[styles.refreshHintInner, { backgroundColor: isDark ? "#14141f" : "#f0f0f0" }]}>
              <ActivityIndicator size="small" color="#1db954" animating={false} />
              <Text style={{ color: isDark ? "#9ca3af" : "#6b7280", fontSize: 12, marginLeft: 6 }}>
                Refresh
              </Text>
            </View>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webviewWrapper: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },
  refreshHint: {
    position: "absolute",
    top: 8,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },
  refreshHintInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

const progressBarStyles = StyleSheet.create({
  track: {
    height: 3,
    backgroundColor: "rgba(128,128,128,0.2)",
  },
  fill: {
    height: "100%",
    backgroundColor: "#1db954",
  },
});

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    gap: 12,
    width: "100%",
    maxWidth: 320,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});
