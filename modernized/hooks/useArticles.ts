"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";

/**
 * Modern data fetching hook for articles using TanStack Query.
 * Replaces the current manual Context/useEffect fetching logic.
 *
 * Benefits:
 * 1. Automatic caching and stale-while-revalidate.
 * 2. Simplified loading and error states.
 * 3. Automatic background refetching.
 */
export function useArticles(filters?: { categoryId?: string; genreId?: string }) {
  return useQuery({
    queryKey: ["articles", filters],
    queryFn: async () => {
      // Logic for fetching articles with modernized params
      const { data } = await axios.get("/api/articles", {
        params: {
          category: filters?.categoryId,
          genre: filters?.genreId,
        },
      });
      return data;
    },
    // Modernized Cache settings
    staleTime: 1000 * 60 * 5, // 5 minutes before considering data stale
  });
}

/**
 * Hook for a single article by ID.
 * Shows how to leverage modern fetching for deep article pages.
 */
export function useArticle(articleId: string) {
  return useQuery({
    queryKey: ["article", articleId],
    queryFn: async () => {
      const { data } = await axios.get(`/api/articles/${articleId}`);
      return data;
    },
    enabled: !!articleId,
  });
}
