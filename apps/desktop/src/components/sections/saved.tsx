"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  type FeedPost,
  fetchPostsByIds,
} from "@raregister/supabase/feed";
import { usePostInteractions } from "@/lib/postInteractions";
import PostCard from "@/components/PostCard";
import { EmptyCard, ErrorCard, LoadingCard, StateIcon } from "@/components/SectionStates";

export default function SavedSection({ userId }: { userId: string | null }) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const { busyPostIds, like, save } = usePostInteractions(setPosts, userId);

  const load = useCallback(async () => {
    if (userId == null) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const { data, error } = await (supabase.from("saved_posts") as any)
        .select("post_id")
        .eq("user_id", userId);
      if (error) throw new Error(error.message);
      const ids = ((data ?? []) as Array<{ post_id: string }>).map((r) => r.post_id).filter(Boolean);
      const fetched = await fetchPostsByIds(supabase, ids, userId);
      setPosts(fetched);
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (isError)
    return (
      <div className="pt-8">
        <ErrorCard message="Não foi possível carregar seus salvos." onRetry={() => void load()} />
      </div>
    );

  if (isLoading)
    return (
      <div className="pt-8">
        <LoadingCard
          label="RAREGISTER / SALVOS"
          message="Carregando suas publicações salvas…"
          icon={<StateIcon name="bookmark" />}
        />
      </div>
    );

  if (posts.length === 0)
    return (
      <div className="pt-8">
        <EmptyCard
          title="Nada salvo por aqui"
          message="As publicações que você salvar aparecerem nesta lista. Toque no marcador em qualquer post para guardá-lo."
          icon={<StateIcon name="bookmark" />}
        />
      </div>
    );

  return (
    <div className="pt-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-[15px]">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            busy={busyPostIds.includes(post.id)}
            onLike={() => void like(post)}
            onSave={() => void save(post)}
          />
        ))}
      </div>
    </div>
  );
}