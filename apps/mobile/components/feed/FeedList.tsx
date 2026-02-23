import React, { useCallback } from "react";
import { RefreshControl, StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import type { Article } from "@mintfeed/shared";
import { useArticles } from "@/hooks/useArticles";
import { FeedCard } from "./FeedCard";
import { FeedSkeleton } from "./FeedSkeleton";
import { ErrorState } from "./ErrorState";
import { COLORS } from "@/theme/colors";
import { CARD_SNAP_INTERVAL } from "@/lib/constants";

const TAB_BAR_HEIGHT = 80;
const ESTIMATED_ITEM_SIZE = CARD_SNAP_INTERVAL - TAB_BAR_HEIGHT;
const END_REACHED_THRESHOLD = 0.5;

interface FeedListProps {
  category: string;
}

export function FeedList({ category }: FeedListProps) {
  const {
    articles,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isRefreshing,
    handleRefresh,
  } = useArticles(category);

  const handleEndReached = useCallback(() => {
    if (hasNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, fetchNextPage]);

  const keyExtractor = useCallback(
    (item: Article) => item.id,
    [],
  );

  const renderItem = useCallback(
    ({ item }: { item: Article }) => (
      <FeedCard
        id={item.id}
        title={item.title}
        summary={item.summary}
        imageUrl={item.image_url}
        sourceName={item.source_name}
        originalUrl={item.original_url}
        category={item.category}
      />
    ),
    [],
  );

  if (isLoading) {
    return <FeedSkeleton />;
  }

  if (isError) {
    return (
      <ErrorState
        message={error?.message ?? "Something went wrong"}
        onRetry={handleRefresh}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlashList
        data={articles}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={ESTIMATED_ITEM_SIZE}
        pagingEnabled
        snapToInterval={ESTIMATED_ITEM_SIZE}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onEndReached={handleEndReached}
        onEndReachedThreshold={END_REACHED_THRESHOLD}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
