"use client";

import { useEffect, useRef, useState } from "react";
import {
  FEED_PAGE_SIZE,
  fetchFeed,
  toggleLike,
  toggleSave,
  type FeedPost,
  type ToggleResult,
} from "@raregister/supabase/feed";
import { supabase } from "@/lib/supabase";

export interface UseFeed {
  posts: FeedPost[];
  isLoading: boolean;
  hasMore: boolean;
  isError: boolean;
  busyPostIds: string[];
  refresh: () => void;
  loadMore: () => void;
  likePost: (post: FeedPost) => void;
  savePost: (post: FeedPost) => void;
}

export function useFeed(userId: string | null): UseFeed {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [busyPostIds, setBusyPostIds] = useState<string[]>([]);
  const pageRef = useRef(0);
  const inFlightRef = useRef(false);

  async function load(reset: boolean) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (reset) {
      setIsLoading(true);
      setIsError(false);
      setPosts([]);
    }
    const target = reset ? 0 : pageRef.current + 1;
    try {
      const next = await fetchFeed(supabase, { page: target, viewerId: userId });
      pageRef.current = target;
      setPosts((prev) => (target === 0 ? next : [...prev, ...next]));
      setHasMore(next.length === FEED_PAGE_SIZE);
    } catch (error) {
      console.error("feed load failed", error);
      if (reset) setIsError(true);
    } finally {
      setIsLoading(false);
      inFlightRef.current = false;
    }
  }

  useEffect(() => {
    void load(true);
    // `load` is stable-enough: re-running only when the signed-in user changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  function busyToggle(postId: string, action: () => Promise<void>) {
    setBusyPostIds((prev) => (prev.includes(postId) ? prev : [...prev, postId]));
    void action().finally(() => {
      setBusyPostIds((prev) => prev.filter((id) => id !== postId));
    });
  }

  function applyToggle(postId: string, patch: (p: FeedPost) => FeedPost) {
    setPosts((prev) => prev.map((p) => (p.id === postId ? patch(p) : p)));
  }

  function likePost(post: FeedPost) {
    if (userId == null) return;
    busyToggle(post.id, async () => {
      try {
        const result = await toggleLike(supabase, post, userId!);
        applyToggle(
          post.id,
          (p) => ({
            ...p,
            is_liked: result.liked ?? false,
            likes_count: result.likesCount,
            saves_count: result.savesCount,
          }),
        );
      } catch (error) {
        console.error("like toggle failed", error);
      }
    });
  }

  function savePost(post: FeedPost) {
    if (userId == null) return;
    busyToggle(post.id, async () => {
      try {
        const result = await toggleSave(supabase, post, userId!);
        applyToggle(
          post.id,
          (p) => ({
            ...p,
            is_saved: result.saved ?? false,
            likes_count: result.likesCount,
            saves_count: result.savesCount,
          }),
        );
      } catch (error) {
        console.error("save toggle failed", error);
      }
    });
  }

  return {
    posts,
    isLoading,
    hasMore,
    isError,
    busyPostIds,
    refresh: () => void load(true),
    loadMore: () => void load(false),
    likePost,
    savePost,
  };
}
