"use client";

import { useCallback, useState } from "react";
import type { FeedPost } from "@raregister/supabase/feed";
import { toggleLike, toggleSave } from "@raregister/supabase/feed";
import { supabase } from "./supabase";

export function usePostInteractions(
  setPosts: React.Dispatch<React.SetStateAction<FeedPost[]>>,
  userId: string | null,
) {
  const [busyPostIds, setBusyPostIds] = useState<string[]>([]);

  const like = useCallback(
    async (post: FeedPost) => {
      if (userId == null) return;
      setBusyPostIds((prev) => [...prev, post.id]);
      const updated = await toggleLike(supabase, post, userId);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, ...updated } : p)));
      setBusyPostIds((prev) => prev.filter((id) => id !== post.id));
    },
    [setPosts, userId],
  );

  const save = useCallback(
    async (post: FeedPost) => {
      if (userId == null) return;
      setBusyPostIds((prev) => [...prev, post.id]);
      const updated = await toggleSave(supabase, post, userId);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, ...updated } : p)));
      setBusyPostIds((prev) => prev.filter((id) => id !== post.id));
    },
    [setPosts, userId],
  );

  return { busyPostIds, like, save };
}