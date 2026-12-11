"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { CarEvent } from "@raregister/shared";
import { EmptyCard, ErrorCard, LoadingCard, StateIcon } from "@/components/SectionStates";

function eventDateLabel(e: CarEvent): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const d = new Date(e.starts_at);
  const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (e.schedule_type === "weekly") return `Toda semana · ${time}`;
  if (e.schedule_type === "range") {
    const end = e.ends_at ? new Date(e.ends_at) : null;
    if (end) return `${date} a ${end.toLocaleDateString("pt-BR")}`;
    return date;
  }
  return `${date} · ${time}`;
}

export default function EventsSection() {
  const [events, setEvents] = useState<CarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const { data, error } = await supabase
        .from("car_events")
        .select("*")
        .eq("status", "active")
        .order("starts_at", { ascending: true });
      if (error) throw new Error(error.message);
      setEvents((data ?? []) as CarEvent[]);
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (isError)
    return (
      <div className="pt-8">
        <ErrorCard message="Não foi possível carregar os eventos." onRetry={() => void load()} />
      </div>
    );

  if (isLoading)
    return (
      <div className="pt-8">
        <LoadingCard
          label="RAREGISTER / EVENTOS"
          message="Buscando eventos e encontros da comunidade…"
          icon={<StateIcon name="calendar" />}
        />
      </div>
    );

  if (events.length === 0)
    return (
      <div className="pt-8">
        <EmptyCard
          title="Sem eventos ativos"
          message="Nenhum evento programado no momento. Volte mais tarde para conferir encontros e ações da comunidade."
          icon={<StateIcon name="calendar" />}
        />
      </div>
    );

  return (
    <div className="pt-8 space-y-[14px]">
      {events.map((e) => (
        <article
          key={e.id}
          className="rounded-[12px] border border-[#1c2921] bg-[#0d130f] p-[20px] flex gap-4"
        >
          <div className="w-[63px] h-[63px] shrink-0 grid place-items-center rounded-[19px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] shadow-[0_0_35px_#39ff8817]">
            <StateIcon name="calendar" size={26} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-[16px] text-[#f0f5f1]">{e.title}</h3>
              <span className="text-[9px] font-mono tracking-[1.5px] text-[#39ff88] border border-[#39ff8850] rounded px-1.5 py-0.5">
                {e.city}
                {e.state ? ` / ${e.state}` : ""}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] text-[#87948b] leading-relaxed">
              {eventDateLabel(e)}
              {e.description ? ` — ${e.description}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {e.whatsapp_url && (
                <a
                  href={e.whatsapp_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[10px] cursor-pointer hover:bg-[#173323] transition-colors"
                >
                  WhatsApp
                </a>
              )}
              {e.signup_url && (
                <a
                  href={e.signup_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[10px] cursor-pointer hover:bg-[#173323] transition-colors"
                >
                  Inscrever
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
