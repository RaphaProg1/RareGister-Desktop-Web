"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { EmptyCard, ErrorCard, LoadingCard, StateIcon } from "@/components/SectionStates";

interface Thread {
  id: string;
  user_id: string;
  other_user_id: string;
  created_at: string;
  other_user?: {
    id: string;
    display_name?: string;
    username: string;
    avatar_url?: string;
  };
  messages_count: number;
  last_message?: {
    content: string;
    created_at: string;
  };
}

export default function MessagesSection() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const load = useCallback(async () => {
    if (user?.id == null) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const { data, error } = await supabase
        .from("threads")
        .select(`
          id,
          user_id,
          other_user_id,
          created_at,
          messages_count,
          other_user:other_user_id (display_name, username, avatar_url),
          last_message:last_message_id (content, created_at)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);
      setThreads((data ?? []) as Thread[]);
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (isError)
    return (
      <div className="pt-8">
        <ErrorCard message="Não foi possível carregar suas mensagens." onRetry={() => void load()} />
      </div>
    );

  if (isLoading)
    return (
      <div className="pt-8">
        <LoadingCard
          label="RAREGISTER / MENSAGENS"
          message="Carregando suas conversas…"
          icon={<StateIcon name="message" />}
        />
      </div>
    );

  if (threads.length === 0)
    return (
      <div className="pt-8">
        <EmptyCard
          title="Nenhuma mensagem ainda"
          message="Quando você começar a conversar com outros membros, os chats aparecerão aqui."
          icon={<StateIcon name="message" />}
        />
      </div>
    );

  return (
    <div className="pt-8 space-y-[14px]">
      {threads.map((thread) => {
        const other = thread.other_user;
        const displayName = other?.display_name || other?.username || "Usuário";
        return (
          <article key={thread.id} className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] p-[20px] flex gap-4">
            <div className="w-[63px] h-[63px] shrink-0 rounded-full grid place-items-center overflow-hidden border border-[#39ff8850] bg-[#12251a] text-[#39ff88]">
              {other?.avatar_url ? (
                <img src={other.avatar_url} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[22px] font-mono">{displayName.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] text-[#f0f5f1]">{displayName}</h3>
                {thread.messages_count > 0 && (
                  <span className="text-[11px] font-mono text-[#87948b]">{thread.messages_count} mensagens</span>
                )}
              </div>
              <p className="mt-1.5 text-[12px] text-[#87948b] leading-relaxed">
                {thread.last_message?.content ?? "Sem mensagens"}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}