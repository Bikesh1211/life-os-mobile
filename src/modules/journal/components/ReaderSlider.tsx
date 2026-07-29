import { useState } from "react";
import { View, type GestureResponderEvent } from "react-native";

type Props = {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  color: string;
  trackColor: string;
  accessibilityLabel: string;
};

const TRACK_HEIGHT = 4;
const THUMB_SIZE = 18;

/** A minimal slider — React Native ships no cross-platform one. */
export function ReaderSlider({
  value,
  min,
  max,
  step,
  onChange,
  color,
  trackColor,
  accessibilityLabel,
}: Props) {
  const [width, setWidth] = useState(0);

  function emit(event: GestureResponderEvent) {
    const trackWidth = width - THUMB_SIZE;
    if (trackWidth <= 0) return;
    const x = event.nativeEvent.locationX - THUMB_SIZE / 2;
    const ratio = Math.max(0, Math.min(1, x / trackWidth));
    const stepped = Math.round((min + ratio * (max - min)) / step) * step;
    // Re-round to the step's precision so 1.2 + 0.1 stays 1.3.
    const decimals = step < 1 ? (String(step).split(".")[1]?.length ?? 0) : 0;
    onChange(
      Number(Math.max(min, Math.min(max, stepped)).toFixed(decimals)),
    );
  }

  const fill = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      // Keep the drag here instead of letting the settings sheet scroll away.
      onResponderTerminationRequest={() => false}
      onResponderGrant={emit}
      onResponderMove={emit}
      style={{ height: 32, justifyContent: "center" }}
    >
      <View
        style={{
          height: TRACK_HEIGHT,
          borderRadius: TRACK_HEIGHT / 2,
          backgroundColor: trackColor,
          marginHorizontal: THUMB_SIZE / 2,
        }}
      >
        <View
          style={{
            width: `${fill * 100}%`,
            height: "100%",
            borderRadius: TRACK_HEIGHT / 2,
            backgroundColor: color,
          }}
        />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: fill * Math.max(0, width - THUMB_SIZE),
          width: THUMB_SIZE,
          height: THUMB_SIZE,
          borderRadius: THUMB_SIZE / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
