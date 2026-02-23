import React, { useCallback } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import Animated, { FadeIn } from "react-native-reanimated";
import { COLORS } from "@/theme/colors";
import { CARD_SNAP_INTERVAL } from "@/lib/constants";

const TAB_BAR_HEIGHT = 80;
const CARD_HEIGHT = CARD_SNAP_INTERVAL - TAB_BAR_HEIGHT;
const FADE_IN_DURATION_MS = 400;
const BLURHASH_FALLBACK = "L6PZfSi_.AyE_3t7t7R**0o#DgR4";
const SOURCE_PILL_BORDER_RADIUS = 12;
const CONTENT_PADDING = 20;

interface FeedCardProps {
  id: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  sourceName: string;
  originalUrl: string;
  category: string;
}

function FeedCardInner({
  title,
  summary,
  imageUrl,
  sourceName,
  originalUrl,
  category,
}: FeedCardProps) {
  const handlePress = useCallback(() => {
    WebBrowser.openBrowserAsync(originalUrl);
  }, [originalUrl]);

  const categoryColor = category === "crypto" ? COLORS.crypto : COLORS.ai;

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <Image
        source={{ uri: imageUrl ?? undefined }}
        placeholder={{ blurhash: BLURHASH_FALLBACK }}
        style={styles.backgroundImage}
        contentFit="cover"
        transition={300}
      />

      {/* Dark gradient overlay using stacked views */}
      <View style={styles.gradientTop} />
      <View style={styles.gradientMiddle} />
      <View style={styles.gradientBottom} />

      <Animated.View
        entering={FadeIn.duration(FADE_IN_DURATION_MS)}
        style={styles.content}
      >
        <View style={[styles.sourcePill, { borderColor: categoryColor }]}>
          <Text style={[styles.sourceText, { color: categoryColor }]}>
            {sourceName}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={3}>
          {title}
        </Text>

        <Text style={styles.summary} numberOfLines={4}>
          {summary}
        </Text>

        <Text style={styles.readMore}>Read more</Text>
      </Animated.View>
    </Pressable>
  );
}

export const FeedCard = React.memo(FeedCardInner);

const styles = StyleSheet.create({
  container: {
    height: CARD_HEIGHT,
    backgroundColor: COLORS.surface,
    position: "relative",
    overflow: "hidden",
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  gradientTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "30%",
    backgroundColor: "rgba(10, 10, 15, 0.3)",
  },
  gradientMiddle: {
    position: "absolute",
    top: "30%",
    left: 0,
    right: 0,
    height: "30%",
    backgroundColor: "rgba(10, 10, 15, 0.55)",
  },
  gradientBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(10, 10, 15, 0.92)",
  },
  content: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: CONTENT_PADDING,
    paddingBottom: 32,
  },
  sourcePill: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: SOURCE_PILL_BORDER_RADIUS,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 10,
    lineHeight: 30,
  },
  summary: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginBottom: 14,
  },
  readMore: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },
});
