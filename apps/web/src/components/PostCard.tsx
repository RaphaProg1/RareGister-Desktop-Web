"use client";

import { useState } from "react";
import {
  categoryLabel,
  feedPostDate,
  postImageUrl,
  rarityLabel,
  type FeedPost,
} from "@raregister/supabase/feed";
import { supabase } from "@/lib/supabase";

interface PostCardProps {
  post: FeedPost;
  busy: boolean;
  onLike: () => void;
  onSave: () => void;
}

function CardIcon({
  name,
  size = 18,
  filled = false,
}: {
  name: "heart" | "bookmark" | "play" | "car" | "user";
  size?: number;
  filled?: boolean;
}) {
  const paths: Record<string, React.ReactNode> = {
    heart: (
      <path d="M12 20.5 4.8 13a4.6 4.6 0 0 1 6.5-6.5l.7.7.7-.7a4.6 4.6 0 0 1 6.5 6.5z" />
    ),
    bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z" />,
    play: <path d="M8 5.5v13l10-6.5z" />,
    car: (
      <>
        <path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" />
        <path d="M3 11h18v7H3zM6 18v2m12-2v2M6 14h.01M18 14h.01" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function PostCard({ post, busy, onLike, onSave }: PostCardProps) {
  const [index, setIndex] = useState(0);
  const images = post.images;
  const current = images.length > 0 ? images[index] : null;
  const date = feedPostDate(post);
  const category = categoryLabel(post.category);
  const isVideo = current != null && current.media_type.toLowerCase().includes("video");
  const subtitle = post.description ?? `${category} visto em ${date}`;

  return (
    <article className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4">
        {post.profile?.avatar_url ? (
          <img
            src={post.profile.avatar_url}
            alt={post.profile.username}
            className="w-9 h-9 rounded-full object-cover border border-[#28362e] shrink-0"
          />
        ) : (
          <div className="w-9 h-9 rounded-full grid place-items-center bg-[#101914] border border-[#28362e] text-[#849188] shrink-0">
            <CardIcon name="user" size={17} />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-[#f0f5f1] truncate">
              @{post.profile?.username ?? "raregister"}
            </span>
            {post.profile?.is_founder ? (
              <span className="text-[8px] font-mono tracking-[1px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] rounded px-1.5 py-0.5">
                FUNDADOR
              </span>
            ) : post.profile?.is_collaborator ? (
              <span className="text-[8px] font-mono tracking-[1px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] rounded px-1.5 py-0.5">
                COLABORADOR
              </span>
            ) : null}
          </div>
          <div className="text-[10px] font-mono tracking-[0.5px] text-[#849188] mt-0.5">
            {date}
            {post.location ? <span className="text-[#59675f]"> · {post.location}</span> : null}
          </div>
        </div>
      </div>

      {/* Pills */}
      <div className="flex flex-wrap gap-2 px-4 pt-3">
        {post.rarity ? (
          <span className="text-[9px] font-mono tracking-[1px] text-[#c7d2ca] border border-[#28362e] bg-[#101914] rounded-full px-2.5 py-1">
            {rarityLabel(post.rarity)}
          </span>
        ) : null}
        {post.is_for_sale ? (
          <span className="text-[9px] font-mono tracking-[1px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] rounded-full px-2.5 py-1">
            {post.is_sold ? "VENDIDO" : "À VENDA"}
          </span>
        ) : null}
      </div>

      {/* Media */}
      <div className="relative mx-4 my-3 aspect-square rounded-[9px] overflow-hidden bg-[#0a0e0c] border border-[#18211c]">
        {current ? (
          <>
            {isVideo ? (
              <div className="absolute inset-0 grid place-items-center bg-[#101914]">
                <div className="text-center">
                  <div className="w-[52px] h-[52px] mx-auto grid place-items-center rounded-full border border-[#39ff8850] bg-[#12251a] text-[#39ff88]">
                    <CardIcon name="play" size={22} filled />
                  </div>
                  <span className="block mt-2.5 text-[9px] font-mono tracking-[1px] text-[#59675f]">
                    VÍDEO
                  </span>
                </div>
              </div>
            ) : (
              <img
                src={postImageUrl(supabase, current)}
                alt={post.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            )}
            {images.length > 1 ? (
              <>
                <span className="absolute top-2.5 right-2.5 text-[10px] font-mono text-[#f0f5f1] bg-[#060908b3] rounded px-1.5 py-0.5">
                  {index + 1}/{images.length}
                </span>
                <div className="absolute bottom-2.5 inset-x-0 flex justify-center gap-1.5">
                  {images.map((img, i) => (
                    <button
                      key={img.id || i}
                      aria-label={`Imagem ${i + 1}`}
                      className={`w-1.5 h-1.5 rounded-full border-0 cursor-pointer p-0 ${
                        i === index ? "bg-[#39ff88]" : "bg-[#84918859]"
                      }`}
                      onClick={() => setIndex(i)}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="w-[52px] h-[52px] mx-auto grid place-items-center rounded-[15px] border border-[#39ff8850] bg-[#12251a] text-[#39ff88]">
                <CardIcon name="car" size={24} />
              </div>
              <span className="block mt-2.5 text-[9px] font-mono tracking-[1px] text-[#59675f]">
                SEM FOTOS
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-4">
        <div>
          <button
            aria-label={post.is_liked ? "Remover curtida" : "Curtir"}
            className={`flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 transition-colors ${
              post.is_liked ? "text-[#39ff88]" : "text-[#849188] hover:text-[#c7d2ca]"
            } ${busy ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={busy}
            onClick={onLike}
          >
            <CardIcon name="heart" size={19} filled={post.is_liked} />
            <span className="text-[11px] font-mono">{post.likes_count} curtidas</span>
          </button>
        </div>
        <button
          aria-label={post.is_saved ? "Remover dos salvos" : "Salvar"}
          className={`bg-transparent border-0 cursor-pointer p-0 transition-colors ${
            post.is_saved ? "text-[#39ff88]" : "text-[#849188] hover:text-[#c7d2ca]"
          } ${busy ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={busy}
          onClick={onSave}
        >
          <CardIcon name="bookmark" size={19} filled={post.is_saved} />
        </button>
      </div>

      {/* Text */}
      <div className="px-4 pb-4">
        <h3 className="text-[15px] font-semibold tracking-[-0.3px] text-[#f0f5f1]">
          {post.title}
        </h3>
        <p className="mt-1 text-[12px] leading-relaxed text-[#849188]">{subtitle}</p>
        {post.comments_count > 0 ? (
          <span className="inline-block mt-2 text-[10px] font-mono tracking-[0.5px] text-[#59675f]">
            Ver {post.comments_count} comentário{post.comments_count > 1 ? "s" : ""}
          </span>
        ) : null}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-[#18211c] text-[9px] font-mono tracking-[1px] text-[#59675f]">
        {category} - {date}
      </div>
    </article>
  );
}
