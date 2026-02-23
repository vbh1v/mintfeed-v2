import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { COLORS } from "@/theme/colors";

const PULSE_DURATION_MS = 1200;
const OPACITY_LOW = 0.3;
const OPACITY_HIGH = 0.7;

function PulsingBar({ style }: { style: object }) {
  const opacity = useSharedValue(OPACITY_LOW);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(OPACITY_HIGH, {
        duration: PULSE_DURATION_MS,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[style, animatedStyle]} />;
}

export function FeedSkeleton() {
  return (
    <View style={styles.container}>
      {/* Source pill placeholder */}
      <PulsingBar style={styles.pillBar} />

      {/* Title placeholder lines */}
      <PulsingBar style={styles.titleBarLong} />
      <PulsingBar style={styles.titleBarMedium} />

      {/* Summary placeholder lines */}
      <PulsingBar style={styles.summaryBarFull} />
      <PulsingBar style={styles.summaryBarFull} />
      <PulsingBar style={styles.summaryBarShort} />

      {/* Read more placeholder */}
      <PulsingBar style={styles.readMoreBar} />
    </View>
  );
}

const BAR_BORDER_RADIUS = 6;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    justifyContent: "flex-end",
    padding: 20,
    paddingBottom: 80,
  },
  pillBar: {
    width: 80,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
    marginBottom: 16,
  },
  titleBarLong: {
    width: "90%",
    height: 22,
    borderRadius: BAR_BORDER_RADIUS,
    backgroundColor: COLORS.surfaceLight,
    marginBottom: 8,
  },
  titleBarMedium: {
    width: "60%",
    height: 22,
    borderRadius: BAR_BORDER_RADIUS,
    backgroundColor: COLORS.surfaceLight,
    marginBottom: 20,
  },
  summaryBarFull: {
    width: "100%",
    height: 14,
    borderRadius: BAR_BORDER_RADIUS,
    backgroundColor: COLORS.surfaceLight,
    marginBottom: 8,
  },
  summaryBarShort: {
    width: "45%",
    height: 14,
    borderRadius: BAR_BORDER_RADIUS,
    backgroundColor: COLORS.surfaceLight,
    marginBottom: 20,
  },
  readMoreBar: {
    width: 70,
    height: 14,
    borderRadius: BAR_BORDER_RADIUS,
    backgroundColor: COLORS.surfaceLight,
  },
});
