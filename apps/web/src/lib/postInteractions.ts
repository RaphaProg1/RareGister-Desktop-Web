"use client";

import { useCallback, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { supabase } from "@/lib/supabase";
import { type FeedPost, toggleLike, toggleSave } from "@raregister/supabase/feed";

/**
 * Local like/save toggles for any list of posts (reused by the
 * explore / saved / profile sections). Mirrors the busy-guard
 * behaviour of `useFeed`.
 */
export function usePostInteractions(
  setPosts: Dispatch<SetStateAction<FeedPost[]>>,
  userId: string | null,
) {
  const [busyPostIds, setBusyPostIds] = useState<string[]>([]);
  const inFlight = useRef<Set<string>>(new Set());

  const begin = useCallback((id: string) => {
    if (inFlight.current.has(id)) return false;
    inFlight.current.add(id);
    setBusyPostIds((ids) => [...ids, id]);
    return true;
  }, []);

  const finish = useCallback((id: string) => {
    inFlight.current.delete(id);
    setBusyPostIds((ids) => ids.filter((x) => x !== id));
  }, []);

  const like = useCallback(
    async (post: FeedPost) => {
      if (userId == null || !begin(post.id)) return;
      try {
        const res = await toggleLike(supabase, post, userId);
        setPosts((ps) =>
          ps.map((p) =>
            p.id === post.id
              ? { ...p, is_liked: res.liked ?? !post.is_liked, likes_count: res.likesCount }
              : p,
          ),
        );
      } catch {
        /* ignore transient toggle failures */
      } finally {
        finish(post.id);
      }
    },
    [userId, begin, finish, setPosts],
  );

  const save = useCallback(
    async (post: FeedPost) => {
      if (userId == null || !begin(post.id)) return;
      try {
        const res = await toggleSave(supabase, post, userId);
        setPosts((ps) =>
          ps.map((p) =>
            p.id === post.id
              ? { ...p, is_saved: res.saved ?? !post.is_saved, saves_count: res.savesCount }
              : p,
          ),
        );
      } catch {
        /* ignore transient toggle failures */
      } finally {
        finish(post.id);
      }
    },
    [userId, begin, finish, setPosts],
  );

  return { busyPostIds, like, save };
}
