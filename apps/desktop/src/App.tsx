
import { useState } from "react";
import "./App.css";
import logo from "./assets/logo-png.png";
import AuthScreen from "./AuthScreen";
import { useAuth } from "./lib/auth";
import { useFeed } from "./lib/feed";
import PostCard from "./components/PostCard";
import ExploreSection from "./components/sections/explore";
import EventsSection from "./components/sections/events";
import SavedSection from "./components/sections/saved";
import MessagesSection from "./components/sections/messages";
import ProfileSection from "./components/sections/profile";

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

function profilesSectionIcon(section: Section | string) {
  const profilesIcons: Record<Section, string> = {
    feed: "grid",
    explore: "compass",
    messages: "message",
    events: "calendar",
    saved: "bookmark",
    profile: "user",
  };
  return profilesIcons[section as Section] ?? "grid";
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    bookmark: <><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.8z"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
    car: <><path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><path d="M3 11h18v7H3zM6 18v2m12-2v2M6 14h.01M18 14h.01"/></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="m19 14 1 2.5 2 1-2 1L19 21l-1-2.5-2-1 2-1z"/></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      {paths[name] ?? paths.grid}
    </svg>
  );
}

function Shell() {
  const [active, setActive] = useState<string>("feed");
  const { profile, user, signOut } = useAuth();
  const { posts, isLoading, isError, hasMore, likePost, savePost, loadMore, refresh, busyPostIds } = useFeed(user?.id ?? null);
  const current = titles[active as Section] ?? { title: String(active), subtitle: "" };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
  <img src={logo} alt="RareGister" />
</div>
          <div className="brand-name">Rare<span>Gister</span><small>DRIVEN BY PASSION</small></div>
        </div>

        <div className="sidebar-label">MENU PRINCIPAL</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${active === item.id ? "active" : ""}`}
              onClick={() => setActive(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {active === item.id && <span className="active-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-divider" />
          <button
            className={`nav-item ${active === "profile" ? "active" : ""}`}
            onClick={() => setActive("profile")}
          >
            <Icon name="user" />
            <span className="nav-item-label">{profile?.display_name || profile?.username || "Meu perfil"}</span>
          </button>
          <button className="nav-item signout" onClick={() => void signOut()}>
            <Icon name="arrow" />
            <span>Sair</span>
          </button>
          <div className="sidebar-version">
            <span className="version-dot" />
            <span>RareGister Desktop</span>
            <span className="version-number">0.1.0</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>RAREGISTER</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{current.title.toUpperCase()}</strong>
          </div>
          <div className="topbar-right">
            <span className="desktop-tag">DESKTOP EDITION</span>
            <div className="topbar-avatar"><Icon name="user" size={17} /></div>
          </div>
        </header>

        <div className="content">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span /> THE AUTOMOTIVE COMMUNITY</div>
              <h1>{current.title}<span>.</span></h1>
              <p>{current.subtitle}</p>
            </div>
            <div className="heading-decoration">
              <Icon name="car" size={27} />
              <span>RAREGISTER</span>
            </div>
          </section>

          {active === "feed" ? (
            <section className="feed-layout">
              <div className="feed-main">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">COMMUNITY</span>
                    <h2>Últimas publicações</h2>
                  </div>
                  <span className="section-count">FEED</span>
                </div>

                {isLoading ? (
                  <div className="empty-feed">
                    <div className="empty-graphic">
                      <div className="empty-ring ring-one" />
                      <div className="empty-ring ring-two" />
                      <div className="empty-icon"><Icon name="car" size={32} /></div>
                      <span className="graphic-cross cross-one">+</span>
                      <span className="graphic-cross cross-two">+</span>
                    </div>
                    <span className="empty-label">CARREGANDO</span>
                    <h3>Carregando publicações...</h3>
                  </div>
                ) : isError ? (
                  <div className="empty-feed">
                    <div className="empty-graphic">
                      <div className="empty-icon"><Icon name="car" size={32} /></div>
                    </div>
                    <span className="empty-label">ERRO</span>
                    <h3>Não foi possível carregar o feed</h3>
                    <p>Tente novamente mais tarde.</p>
                    <button className="back-button" onClick={refresh}>Tentar novamente</button>
                  </div>
                ) : posts.length === 0 ? (
                  <div className="empty-feed">
                    <div className="empty-graphic">
                      <div className="empty-ring ring-one" />
                      <div className="empty-ring ring-two" />
                      <div className="empty-icon"><Icon name="car" size={32} /></div>
                      <span className="graphic-cross cross-one">+</span>
                      <span className="graphic-cross cross-two">+</span>
                    </div>
                    <span className="empty-label">SEU PRÓXIMO DESTINO</span>
                    <h3>A estrada começa aqui.</h3>
                    <p>Sem publicações ainda. Publicações novas aparecerão aqui.</p>
                  </div>
                ) : (
                  <div className="posts-feed">
                    {posts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        busy={busyPostIds.includes(post.id)}
                        onLike={() => likePost(post)}
                        onSave={() => savePost(post)}
                      />
                    ))}
                    {hasMore && (
                      <button className="load-more" onClick={loadMore}>
                        Carregar mais
                      </button>
                    )}
                  </div>
                )}
              </div>

              <aside className="feed-side">
                <div className="side-card welcome-card">
                  <div className="side-card-top">
                    <span className="section-kicker">WELCOME TO</span>
                    <Icon name="spark" size={19} />
                  </div>
                  <div className="welcome-logo">
  <img src={logo} alt="RareGister" />
</div>
                  <h3>Mais que carros.<br />Uma comunidade.</h3>
                  <p>Um espaço para quem vive o automobilismo e a cultura automotiva.</p>
                  <div className="welcome-footer">DRIVEN BY PASSION <Icon name="arrow" size={14} /></div>
                </div>

                <div className="side-card status-card">
                  <span className="section-kicker">PLATAFORMA</span>
                  <div className="status-row"><span className="status-light" /> Interface inicial</div>
                  <p>O aplicativo está em fase de construção. As funções serão habilitadas conforme forem implementadas.</p>
                </div>
              </aside>
            </section>
          ) : active === "explore" ? (
            <ExploreSection userId={user?.id ?? null} />
          ) : active === "events" ? (
            <EventsSection />
          ) : active === "saved" ? (
            <SavedSection userId={user?.id ?? null} />
          ) : active === "messages" ? (
            <MessagesSection />
          ) : active === "profile" ? (
            <ProfileSection />
          ) : (
            <section className="empty-section">
              <div className="empty-icon secondary"><Icon name={profilesSectionIcon(active)} size={30} /></div>
              <span className="empty-label">RAREGISTER / {active.toUpperCase()}</span>
              <h2>Esta área está sendo preparada.</h2>
              <p>Esta seção ainda não foi implementada. Nenhum conteúdo fictício será exibido aqui.</p>
              <button className="back-button" onClick={() => setActive("feed")}>Voltar ao feed <Icon name="arrow" size={15} /></button>
            </section>
          )}
        </div>

        <footer className="app-footer">
          <span>RAREGISTER <b>©</b> 2026</span>
          <span>BUILT FOR THE AUTOMOTIVE CULTURE <i>●</i></span>
        </footer>
      </main>
    </div>
  );
}

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="auth-screen">
        <main className="auth-panel">
          <div className="auth-boot">CARREGANDO SESSÃO</div>
        </main>
      </div>
    );
  }

  if (user == null) return <AuthScreen />;

  return <Shell />;
}

export default App;
