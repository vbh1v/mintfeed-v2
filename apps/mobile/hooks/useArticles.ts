import { useCallback } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { ArticlesResponse } from "@mintfeed/shared";
import { fetchArticles } from "@/lib/api";

/**
 * Infinite-scroll hook that fetches paged articles for a given category.
 */
export function useArticles(category: string) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useInfiniteQuery<ArticlesResponse>({
    queryKey: ["articles", category],
    queryFn: ({ pageParam }) =>
      fetchArticles(category, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  });

  const articles = data?.pages.flatMap((page) => page.articles) ?? [];

  const isRefreshing = isRefetching && !isFetchingNextPage;

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    articles,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefreshing,
    handleRefresh,
  };
}
