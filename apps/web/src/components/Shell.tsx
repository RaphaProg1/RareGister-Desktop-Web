"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useFeed } from "@/lib/feed";
import PostCard from "@/components/PostCard";
import ExploreSection from "@/components/sections/explore";
import MessagesSection from "@/components/sections/messages";
import EventsSection from "@/components/sections/events";
import SavedSection from "@/components/sections/saved";
import ProfileSection from "@/components/sections/profile";

type Section = "feed" | "explore" | "messages" | "events" | "saved" | "profile";

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "feed", label: "Feed", icon: "grid" },
  { id: "explore", label: "Explorar", icon: "compass" },
  { id: "messages", label: "Mensagens", icon: "message" },
  { id: "events", label: "Eventos", icon: "calendar" },
  { id: "saved", label: "Salvos", icon: "bookmark" },
];

const titles: Record<Section, { title: string; subtitle: string }> = {
  feed: { title: "Seu feed", subtitle: "O universo automotivo em um só lugar." },
  explore: { title: "Explorar", subtitle: "Descubra o que acontece na comunidade." },
  messages: { title: "Mensagens", subtitle: "Suas conversas em um só lugar." },
  events: { title: "Eventos", subtitle: "Encontros e experiências automotivas." },
  saved: { title: "Salvos", subtitle: "O que você decidiu guardar." },
  profile: { title: "Meu perfil", subtitle: "Sua identidade na comunidade." },
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z" />
      </>
    ),
    message: (
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.8z" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M7 17 17 7M7 7h10v10" />,
    car: (
      <>
        <path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" />
        <path d="M3 11h18v7H3zM6 18v2m12-2v2M6 14h.01M18 14h.01" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
        <path d="m19 14 1 2.5 2 1-2 1L19 21l-1-2.5-2-1 2-1z" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.grid}
    </svg>
  );
}

export default function Shell() {
  const [active, setActive] = useState<Section>("feed");
  const { user, profile, signOut } = useAuth();
  const feed = useFeed(user?.id ?? null);
  const current = titles[active];

  return (
    <div className="min-h-screen bg-[#060908] flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-[248px] min-w-[248px] h-screen sticky top-0 flex-col p-[30px_19px_20px] bg-[#0a0e0c] border-r border-[#1b2420]">
        <div className="flex items-center gap-3 p-[2px_8px_47px]">
          <div className="w-[39px] h-[39px] grid place-items-center rounded-[11px] border border-[#39ff88] text-[#39ff88] shrink-0">
            <img src="/logo.png" alt="RareGister" className="w-[125%] h-[125%] object-contain" />
          </div>
          <div className="text-[17px] font-extrabold tracking-[-0.7px] text-[#f0f5f1]">
            Rare<span className="text-[#39ff88]">Gister</span>
            <small className="block mt-0.5 text-[9px] font-mono tracking-[1.5px] text-[#65736b]">
              DRIVEN BY PASSION
            </small>
          </div>
        </div>

        <div className="text-[10px] font-mono tracking-[1.5px] text-[#59675f] px-3 mb-3.5">
          MENU PRINCIPAL
        </div>

        <nav className="flex flex-col gap-[5px]">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`relative h-[47px] w-full flex items-center gap-3.5 px-3.5 rounded-lg bg-transparent border-0 cursor-pointer text-[13px] text-left transition-colors ${
                active === item.id
                  ? "bg-[#12231a] text-[#39ff88] font-bold"
                  : "text-[#85918a] hover:bg-[#121a16] hover:text-[#e8f4ec]"
              }`}
              onClick={() => setActive(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {active === item.id && (
                <span className="absolute right-0 w-[3px] h-5 rounded-l bg-[#39ff88] shadow-[0_0_12px_#39ff8870]" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="h-px bg-[#1b2420] mb-[15px]" />
          <button
            className={`relative h-[47px] w-full flex items-center gap-3.5 px-3.5 rounded-lg bg-transparent border-0 cursor-pointer text-[13px] text-left transition-colors ${
              active === "profile"
                ? "bg-[#12231a] text-[#39ff88] font-bold"
                : "text-[#85918a] hover:bg-[#121a16] hover:text-[#e8f4ec]"
            }`}
            onClick={() => setActive("profile")}
          >
            <Icon name="user" />
            <span className="overflow-hidden text-ellipsis whitespace-nowrap">
              {profile?.display_name || profile?.username || "Meu perfil"}
            </span>
            {active === "profile" && (
              <span className="absolute right-0 w-[3px] h-5 rounded-l bg-[#39ff88] shadow-[0_0_12px_#39ff8870]" />
            )}
          </button>
          <button
            className="h-[47px] w-full flex items-center gap-3.5 px-3.5 rounded-lg bg-transparent border-0 cursor-pointer text-[13px] text-left text-[#85918a] hover:text-[#ff7a7a] transition-colors"
            onClick={() => void signOut()}
          >
            <Icon name="arrow" />
            <span>Sair</span>
          </button>
          <div className="flex items-center gap-2 mt-[22px] mx-[9px] text-[10px] font-mono text-[#68756d]">
            <span className="w-[7px] h-[7px] rounded-full bg-[#39ff88] shadow-[0_0_10px_#39ff8870]" />
            <span>RareGister Web</span>
            <span className="ml-auto text-[#46534b]">0.1.0</span>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <main className="flex-1 min-w-0 min-h-screen flex flex-col">
        <header className="h-[75px] min-h-[75px] px-12 flex items-center justify-between border-b border-[#18211c]">
          <div className="flex gap-3 items-center text-[10px] font-mono tracking-[1.3px] text-[#647169]">
            <span>RAREGISTER</span>
            <span className="text-[#39443d]">/</span>
            <strong className="text-[#c7d2ca] font-medium">{current.title.toUpperCase()}</strong>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-[9px] font-mono tracking-[1.2px] text-[#67746c]">
              WEB EDITION
            </span>
            <div className="w-[35px] h-[35px] grid place-items-center rounded-full border border-[#28362e] text-[#a4b5aa] bg-[#101914]">
              <Icon name="user" size={17} />
            </div>
          </div>
        </header>

        <div className="w-full max-w-[1500px] flex-1 mx-auto p-12">
          <section className="flex items-end justify-between pb-[35px] border-b border-[#1a241e]">
            <div>
              <div className="flex items-center gap-2.5 text-[10px] font-mono tracking-[1.5px] text-[#849188]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#39ff88]" />
                THE AUTOMOTIVE COMMUNITY
              </div>
              <h1 className="mt-3.5 mb-1 text-[clamp(36px,4vw,48px)] leading-tight tracking-[-2.5px] font-bold text-[#f0f5f1]">
                {current.title}
                <span className="text-[#39ff88]">.</span>
              </h1>
              <p className="mt-2.5 text-[13px] text-[#87948b]">{current.subtitle}</p>
            </div>
            <div className="hidden md:flex items-center gap-2.5 text-[#39ff88] pb-[5px]">
              <Icon name="car" size={27} />
              <span className="text-[10px] font-mono tracking-[1px] text-[#65736a]">
                RAREGISTER
              </span>
            </div>
          </section>

          {active === "feed" ? (
            <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_270px] gap-[25px] pt-8">
              <div className="min-w-0">
                <div className="flex justify-between items-end mb-[17px]">
                  <div>
                    <span className="text-[9px] font-mono tracking-[1.5px] text-[#738178]">
                      COMMUNITY
                    </span>
                    <h2 className="mt-1.5 text-[16px] font-semibold tracking-[-0.3px] text-[#f0f5f1]">
                      Últimas publicações
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono tracking-[1px] text-[#65736a]">
                    FEED
                  </span>
                </div>

                {feed.isLoading ? (
                  <div className="min-h-[440px] p-[44px_35px] flex flex-col items-center justify-center text-center rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
                    <div className="w-[63px] h-[63px] grid place-items-center rounded-[19px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] shadow-[0_0_35px_#39ff8817] mb-[23px]">
                      <Icon name="car" size={32} />
                    </div>
                    <span className="text-[9px] font-mono tracking-[1.5px] text-[#39ff88]">
                      CARREGANDO FEED
                    </span>
                    <p className="mt-2.5 text-[12px] text-[#87948b]">
                      Buscando as publicações da comunidade.
                    </p>
                  </div>
                ) : feed.isError ? (
                  <div className="min-h-[440px] p-[44px_35px] flex flex-col items-center justify-center text-center rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
                    <span className="text-[9px] font-mono tracking-[1.5px] text-[#ff7a7a]">
                      ERRO DE CONEXÃO
                    </span>
                    <h3 className="mt-3 mb-2 text-[23px] tracking-[-0.7px] text-[#f0f5f1]">
                      Não foi possível carregar o feed.
                    </h3>
                    <button
                      className="flex items-center gap-2.5 mt-4 px-4 py-[11px] rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[11px] cursor-pointer hover:bg-[#173323] transition-colors"
                      onClick={() => feed.refresh()}
                    >
                      Tentar novamente
                      <Icon name="arrow" size={15} />
                    </button>
                  </div>
                ) : feed.posts.length === 0 ? (
                  <div className="min-h-[440px] p-[44px_35px] flex flex-col items-center justify-center text-center rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
                    <div className="relative w-[130px] h-[130px] grid place-items-center mb-[27px]">
                      <div className="absolute inset-1 rounded-full border border-[#39ff8824]" />
                      <div className="absolute inset-[18px] rounded-full border border-dashed border-[#39ff8830]" />
                      <div className="w-[63px] h-[63px] grid place-items-center rounded-[19px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] shadow-[0_0_35px_#39ff8817]">
                        <Icon name="car" size={32} />
                      </div>
                    </div>
                    <h3 className="text-[23px] tracking-[-0.7px] text-[#f0f5f1]">
                      Nada por aqui ainda
                    </h3>
                    <p className="mt-2 max-w-[350px] text-[12px] leading-relaxed text-[#87948b]">
                      Quando usuários publicarem carros, eles aparecerão aqui.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-[17px]">
                      {feed.posts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          busy={feed.busyPostIds.includes(post.id)}
                          onLike={() => feed.likePost(post)}
                          onSave={() => feed.savePost(post)}
                        />
                      ))}
                    </div>
                    {feed.hasMore ? (
                      <div className="flex justify-center mt-[22px]">
                        <button
                          className="flex items-center gap-2.5 px-4 py-[11px] rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[11px] cursor-pointer hover:bg-[#173323] transition-colors"
                          onClick={() => feed.loadMore()}
                        >
                          CARREGAR MAIS
                          <Icon name="arrow" size={15} />
                        </button>
                      </div>
                    ) : null}
                  </>
                )}
              </div>

              <aside className="flex flex-col gap-[17px] xl:grid xl:grid-cols-2">
                <div className="p-[21px] rounded-[10px] border border-[#1c2921] bg-[#0d130f]">
                  <div className="flex justify-between items-center text-[#39ff88]">
                    <span className="text-[9px] font-mono tracking-[1.5px] text-[#738178]">
                      WELCOME TO
                    </span>
                    <Icon name="spark" size={19} />
                  </div>
                  <div className="mt-[31px]">
                    <img src="/logo.png" alt="RareGister" className="w-[130px] h-[38px] object-contain object-left" />
                  </div>
                  <h3 className="mt-4 mb-2.5 text-[17px] leading-[1.45] tracking-[-0.5px] text-[#f0f5f1]">
                    Mais que carros.
                    <br />
                    <span className="text-[#39ff88]">Uma comunidade.</span>
                  </h3>
                  <p className="text-[11px] leading-relaxed text-[#849188]">
                    Um espaço para quem vive o automobilismo e a cultura automotiva.
                  </p>
                  <div className="flex justify-between items-center mt-7 pt-[15px] border-t border-[#243128] text-[9px] font-mono tracking-[1px] text-[#39ff88]">
                    DRIVEN BY PASSION
                    <Icon name="arrow" size={14} />
                  </div>
                </div>
              </aside>
            </section>
          ) : active === "explore" ? (
            <ExploreSection userId={user?.id ?? null} />
          ) : active === "messages" ? (
            <MessagesSection />
          ) : active === "events" ? (
            <EventsSection />
          ) : active === "saved" ? (
            <SavedSection userId={user?.id ?? null} />
          ) : (
            <ProfileSection />
          )}
        </div>

        <footer className="min-h-[49px] px-12 flex justify-between items-center border-t border-[#18211c] text-[9px] font-mono tracking-[1px] text-[#59665d]">
          <span>
            RAREGISTER <b className="text-[#39ff88] font-normal">©</b> 2026
          </span>
          <span>
            BUILT FOR THE AUTOMOTIVE CULTURE
            <i className="text-[#39ff88] text-[7px] font-normal not-italic ml-1.5">●</i>
          </span>
        </footer>
      </main>
    </div>
  );
}
