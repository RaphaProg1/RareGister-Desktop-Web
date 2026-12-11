"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { type FeedPost, fetchUserPosts } from "@raregister/supabase/feed";
import { usePostInteractions } from "@/lib/postInteractions";
import PostCard from "@/components/PostCard";
import { EmptyCard, ErrorCard, LoadingCard, StateIcon } from "@/components/SectionStates";

export default function ProfileSection() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const { busyPostIds, like, save } = usePostInteractions(setPosts, user?.id ?? null);

  const load = useCallback(async () => {
    if (user?.id == null) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const fetched = await fetchUserPosts(supabase, user.id, user.id);
      setPosts(fetched);
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!profile || !user) {
    return (
      <div className="pt-8">
        <LoadingCard
          label="RAREGISTER / PERFIL"
          message="Carregando o seu perfil…"
          icon={<StateIcon name="user" />}
        />
      </div>
    );
  }

  const level = profile.level ?? 1;
  const xp = profile.xp ?? 0;
  const nextLevel = level + 1;
  const xpPct = Math.min(100, Math.round((xp / Math.max(1, nextLevel * 100)) * 100));

  return (
    <div className="pt-8 space-y-[22px]">
      {/* Profile header */}
      <div className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] p-[22px] flex gap-4 items-start">
        <div className="w-[72px] h-[72px] shrink-0 rounded-full grid place-items-center overflow-hidden border border-[#39ff8850] bg-[#12251a] text-[#39ff88]">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.display_name ?? profile.username}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[22px] font-mono">
              {(profile.display_name ?? profile.username).charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[20px] text-[#f0f5f1]">
              {profile.display_name || profile.username}
            </h2>
            {profile.is_founder && (
              <span className="text-[9px] font-mono tracking-[1.5px] text-[#39ff88] border border-[#39ff8850] rounded px-1.5 py-0.5">
                FOUNDER
              </span>
            )}
            {profile.is_verified && (
              <span className="text-[9px] font-mono tracking-[1.5px] text-[#39ff88] border border-[#39ff8850] rounded px-1.5 py-0.5">
                VERIFIED
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] font-mono text-[#87948b]">@{profile.username}</p>
          {profile.city && (
            <p className="mt-2 text-[11px] text-[#87948b]">
              {profile.city}
              {profile.state ? ` / ${profile.state}` : ""}
            </p>
          )}
          {profile.bio && <p className="mt-2 text-[12px] text-[#c8d2cb] leading-relaxed">{profile.bio}</p>}
          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px] text-[#87948b] font-mono">
              <span>NÍVEL {level}</span>
              <span>
                {xp} / {nextLevel * 100} XP
              </span>
            </div>
            <div className="mt-1 h-[4px] rounded-full bg-[#0a110d] overflow-hidden">
              <div className="h-full bg-[#39ff88]" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-[12px]">
        <Stat value={profile.posts_count ?? 0} label="POSTS" />
        <Stat value={profile.spots_count ?? 0} label="SPOTS" />
        <Stat value={profile.followers_count ?? 0} label="SEGUIDORES" />
        <Stat value={profile.following_count ?? 0} label="SEGUINDO" />
      </div>

      {/* Posts */}
      {isError ? (
        <ErrorCard message="Não foi possível carregar suas publicações." onRetry={() => void load()} />
      ) : isLoading ? (
        <LoadingCard
          label="RAREGISTER / MEUS POSTS"
          message="Carregando suas publicações…"
          icon={<StateIcon name="car" />}
        />
      ) : posts.length === 0 ? (
        <EmptyCard
          title="Você ainda não publicou"
          message="Quando você postar um carro, as publicações aparecem aqui."
          icon={<StateIcon name="car" />}
        />
      ) : (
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
      )}
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] p-3 text-center">
      <div className="text-[22px] text-[#f0f5f1] leading-none">{value}</div>
      <div className="mt-1 text-[9px] font-mono tracking-[1.5px] text-[#87948b]">{label}</div>
    </div>
  );
}