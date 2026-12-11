"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import {
  type FeedPost,
  fetchFeed,
  FEED_PAGE_SIZE,
  categoryLabel,
} from "@raregister/supabase/feed";
import { CATEGORIES, type Category } from "@raregister/shared";
import { usePostInteractions } from "@/lib/postInteractions";
import PostCard from "@/components/PostCard";
import { EmptyCard, ErrorCard, LoadingCard, StateIcon } from "@/components/SectionStates";

export default function ExploreSection({ userId }: { userId: string | null }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const pageRef = useRef(0);
  const { busyPostIds, like, save } = usePostInteractions(setPosts, userId);

  const load = useCallback(
    async (nextCategory: Category | null, reset: boolean) => {
      const nextPage = reset ? 0 : pageRef.current + 1;
      setIsLoading(true);
      setIsError(false);
      try {
        const data = await fetchFeed(supabase, {
          page: nextPage,
          highlight: nextCategory ?? undefined,
          viewerId: userId,
        });
        pageRef.current = nextPage;
        setPosts((prev) => (reset ? data : [...prev, ...data]));
        setHasMore(data.length === FEED_PAGE_SIZE);
      } catch {
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    pageRef.current = 0;
    void load(category, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const pick = (c: Category | null) => {
    setCategory(c);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Chip active={category === null} onClick={() => pick(null)}>
          Todos
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} active={category === c} onClick={() => pick(c)}>
            {categoryLabel(c)}
          </Chip>
        ))}
      </div>

      {isError ? (
        <div className="pt-8">
          <ErrorCard
            message="Não foi possível carregar as publicações."
            onRetry={() => void load(category, true)}
          />
        </div>
      ) : isLoading && posts.length === 0 ? (
        <div className="pt-8">
          <LoadingCard
            label="RAREGISTER / EXPLORAR"
            message="Buscando carros na sua região e no mundo…"
            icon={<StateIcon name="compass" />}
          />
        </div>
      ) : posts.length === 0 ? (
        <div className="pt-8">
          <EmptyCard
            title="Nada por aqui ainda"
            message="Nenhuma publicação ativa nessa categoria. Experimente outra ou volte ao feed."
            icon={<StateIcon name="compass" />}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[15px] pt-8">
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
          {hasMore && (
            <div className="flex justify-center py-7">
              <button
                className="flex items-center gap-2.5 px-4 py-[11px] rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[11px] cursor-pointer hover:bg-[#173323] transition-colors"
                onClick={() => void load(category, false)}
                disabled={isLoading}
              >
                {isLoading ? "CARREGANDO…" : "CARREGAR MAIS"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={
        "px-3 py-[8px] rounded-full border text-[11px] cursor-pointer transition-colors " +
        (active
          ? "border-[#39ff88] bg-[#102017] text-[#39ff88]"
          : "border-[#1c2921] bg-[#0d130f] text-[#87948b] hover:text-[#c8d2cb] hover:border-[#294333]")
      }
    >
      {children}
    </button>
  );
}
