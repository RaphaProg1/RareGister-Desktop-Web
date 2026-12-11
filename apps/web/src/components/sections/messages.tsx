"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { BUCKETS, type DirectMessage, type Profile } from "@raregister/shared";
import { EmptyCard, ErrorCard, LoadingCard, StateIcon } from "@/components/SectionStates";

interface Thread {
  peerId: string;
  peer: Profile | null;
  lastMessage: DirectMessage;
  unread: boolean;
}

function displayName(peer: Profile | null, peerId: string): string {
  if (!peer) return peerId.slice(0, 6);
  return peer.display_name || peer.username;
}

export default function MessagesSection() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [peers, setPeers] = useState<Record<string, Profile | null>>({});
  const [activePeer, setActivePeer] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    if (user?.id == null) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const { data, error } = await supabase
        .from("direct_messages")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      const rows = (data ?? []) as DirectMessage[];
      setMessages(rows);
      const peerIds = Array.from(
        new Set(rows.map((m) => (m.sender_id === user.id ? m.receiver_id : m.sender_id))),
      );
      if (peerIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("*")
          .in("id", peerIds);
        const map: Record<string, Profile | null> = {};
        for (const p of (profiles ?? []) as Profile[]) map[p.id] = p;
        setPeers((prev) => ({ ...prev, ...map }));
      }
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const threads = useMemo<Thread[]>(() => {
    if (user?.id == null) return [];
    const byPeer = new Map<string, Thread>();
    for (const m of messages) {
      const peerId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
      const existing = byPeer.get(peerId);
      if (!existing || new Date(m.created_at) > new Date(existing.lastMessage.created_at)) {
        byPeer.set(peerId, {
          peerId,
          peer: peers[peerId] ?? null,
          lastMessage: m,
          unread: !m.is_read && m.sender_id === peerId,
        });
      }
    }
    return Array.from(byPeer.values()).sort(
      (a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime(),
    );
  }, [messages, peers, user?.id]);

  const activeMessages = useMemo(() => {
    if (user?.id == null || activePeer == null) return [];
    return messages
      .filter((m) => m.sender_id === activePeer || m.receiver_id === activePeer)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [messages, activePeer, user?.id]);

  const openThread = (peerId: string) => {
    setActivePeer(peerId);
    setDraft("");
    if (user?.id == null) return;
    void (supabase.from("direct_messages") as any)
      .update({ is_read: true })
      .eq("sender_id", peerId)
      .eq("receiver_id", user.id)
      .then(() => {
        setMessages((prev) =>
          prev.map((m) => (m.sender_id === peerId ? { ...m, is_read: true } : m)),
        );
      });
  };

  const send = async () => {
    const body = draft.trim();
    if (body.length === 0 || activePeer == null || user?.id == null || sending) return;
    setSending(true);
    try {
      const { data, error } = await (supabase.from("direct_messages") as any).insert({
        sender_id: user.id,
        receiver_id: activePeer,
        body,
      });
      if (error) throw new Error(error.message);
      const row = (data?.[0] ?? null) as DirectMessage | null;
      if (row) setMessages((prev) => [row, ...prev]);
      setDraft("");
    } catch {
      /* ignore transient failures */
    } finally {
      setSending(false);
    }
  };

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
          title="Nenhuma conversa"
          message="Suas conversas com a comunidade aparecem aqui. Comece uma mensagem para interagir com outros membros."
          icon={<StateIcon name="message" />}
        />
      </div>
    );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-[15px] pt-8">
      <div className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
        <div className="px-[18px] py-3 border-b border-[#1c2921]">
          <span className="text-[9px] font-mono tracking-[1.5px] text-[#39ff88]">
            CONVERSAS · {threads.length}
          </span>
        </div>
        <div className="divide-y divide-[#141d18]">
          {threads.map((t) => (
            <button
              key={t.peerId}
              onClick={() => openThread(t.peerId)}
              className={
                "w-full text-left px-[18px] py-3 cursor-pointer transition-colors " +
                (activePeer === t.peerId ? "bg-[#102017]" : "hover:bg-[#0f1813]")
              }
            >
              <div className="flex items-center gap-3">
                <div className="w-[38px] h-[38px] shrink-0 rounded-full grid place-items-center overflow-hidden border border-[#39ff8850] bg-[#12251a] text-[#39ff88]">
                  {t.peer?.avatar_url ? (
                    <img src={t.peer.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[14px] font-mono">
                      {displayName(t.peer, t.peerId).charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] text-[#f0f5f1] truncate">
                      {displayName(t.peer, t.peerId)}
                    </span>
                    {t.unread && <span className="w-1.5 h-1.5 rounded-full bg-[#39ff88] shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[#87948b] truncate">
                    {t.lastMessage.body || (t.lastMessage.attachment_name ?? "Anexo")}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] flex flex-col min-h-[440px]">
        {activePeer == null ? (
          <div className="flex-1 grid place-items-center text-center p-8">
            <div>
              <StateIcon name="message" />
              <p className="mt-3 text-[12px] text-[#87948b]">Selecione uma conversa para ver as mensagens.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="px-[18px] py-3 border-b border-[#1c2921] flex items-center gap-3">
              <div className="w-[38px] h-[38px] shrink-0 rounded-full grid place-items-center overflow-hidden border border-[#39ff8850] bg-[#12251a] text-[#39ff88]">
                {peers[activePeer]?.avatar_url ? (
                  <img src={peers[activePeer]!.avatar_url!} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[14px] font-mono">
                    {displayName(peers[activePeer] ?? null, activePeer).charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-[14px] text-[#f0f5f1]">
                {displayName(peers[activePeer] ?? null, activePeer)}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-[18px] space-y-2.5 max-h-[360px]">
              {activeMessages.map((m) => {
                const mine = m.sender_id === user?.id;
                return (
                  <div key={m.id} className={"flex " + (mine ? "justify-end" : "justify-start")}>
                    <div
                      className={
                        "max-w-[70%] rounded-[10px] px-3 py-2 text-[13px] " +
                        (mine
                          ? "bg-[#102017] border border-[#294333] text-[#dfe9e2]"
                          : "bg-[#0a110d] border border-[#1c2921] text-[#c8d2cb]")
                      }
                    >
                      {m.body && <p>{m.body}</p>}
                      {m.attachment_path &&
                        (() => {
                          const url = supabase.storage
                            .from(BUCKETS.messageFiles)
                            .getPublicUrl(m.attachment_path)
                            .data.publicUrl;
                          return (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1.5 block text-[10px] font-mono text-[#39ff88] underline"
                            >
                              {m.attachment_name ?? "Anexo"}
                            </a>
                          );
                        })()}
                      <div className="mt-1 text-[9px] text-[#59675f] font-mono">
                        {new Date(m.created_at).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-[#1c2921] p-[14px] flex gap-2 items-center">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void send();
                }}
                placeholder="Escreva uma mensagem…"
                className="flex-1 bg-[#0a110d] border border-[#1c2921] rounded-[7px] px-3 py-2 text-[13px] text-[#f0f5f1] outline-none focus:border-[#39ff8850] placeholder:text-[#59675f]"
              />
              <button
                onClick={() => void send()}
                disabled={sending || draft.trim().length === 0}
                className="px-4 py-2 rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[11px] cursor-pointer hover:bg-[#173323] transition-colors disabled:opacity-40"
              >
                {sending ? "ENVIANDO…" : "ENVIAR"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
