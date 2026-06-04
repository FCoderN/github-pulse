import { useState, useCallback, useMemo } from "react";
import { getTrendingRepos, getTopDevelopers, getRateInfo } from "./services/github.js";
import { useAsync } from "./hooks/useAsync.js";
import { LANGUAGE_OPTIONS, formatNumber } from "./utils/format.js";
import { RepoCard } from "./components/RepoCard.jsx";
import { DevCard } from "./components/DevCard.jsx";
import { LanguageChart } from "./components/LanguageChart.jsx";
import { LanguageSpotlight } from "./components/LanguageSpotlight.jsx";
import { RepoModal } from "./components/RepoModal.jsx";
import { RateBar } from "./components/RateBar.jsx";
import { ErrorState, EmptyState } from "./components/States.jsx";

const PERIODS = [
  { label: "7d", value: 7 },
  { label: "30d", value: 30 },
  { label: "90d", value: 90 },
];
const COUNTS = [12, 25, 50];

// Lenguaje más frecuente entre los repos, excluyendo uno (el filtro activo).
function leadingLanguage(repos, exclude) {
  const counts = {};
  repos.forEach((r) => {
    if (r.language && r.language !== exclude) {
      counts[r.language] = (counts[r.language] || 0) + 1;
    }
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : "—";
}

// Skeleton de tarjetas reutilizable para repos y desarrolladores.
function CarouselSkeleton({ variant }) {
  return (
    <div className="repo-carousel">
      {Array.from({ length: 4 }).map((_, i) => (
        <div className={variant === "dev" ? "skeleton-card dev-skel" : "skeleton-card"} key={i}>
          <div className="skeleton-line w40" />
          <div className="skeleton-line w90" />
          {variant !== "dev" && <div className="skeleton-line w60" />}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState("");
  const [days, setDays] = useState(30);
  const [count, setCount] = useState(25);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [tokenVersion, setTokenVersion] = useState(0);

  const onTokenChange = useCallback(() => setTokenVersion((v) => v + 1), []);

  const { data: repos, isInitialLoading: reposFirstLoad, loading: reposLoading, error: errorRepos, refetch } = useAsync(
    () => getTrendingRepos({ language, days, perPage: count }),
    [language, days, count, tokenVersion]
  );

  const { data: devs, isInitialLoading: devsFirstLoad, error: errorDevs } = useAsync(
    () => getTopDevelopers({ perPage: 30 }),
    [tokenVersion]
  );

  const rateInfo = getRateInfo();

  const metrics = useMemo(() => {
    if (!repos || repos.length === 0) return null;
    return {
      count: repos.length,
      totalStars: repos.reduce((s, r) => s + r.stargazers_count, 0),
      lead: leadingLanguage(repos, language),
    };
  }, [repos, language]);

  const periodLabel = { 7: "última semana", 30: "último mes", 90: "último trimestre" }[days];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <svg className="brand-mark" viewBox="0 0 32 32" width="24" height="24">
            <rect width="32" height="32" rx="7" fill="#4338ca" />
            <path d="M4 16 H10 L13 9 L18 23 L21 16 H28" fill="none" stroke="#fff"
              strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="brand-name">GitHub Pulse</span>
        </div>
        <RateBar rateInfo={rateInfo} onTokenChange={onTokenChange} />
      </header>

      {/* HERO: solo título y párrafo, centrado */}
      <section className="hero">
        <span className="hero-eyebrow"><span className="pulse-dot" /> Datos en vivo</span>
        <h1>El estado de GitHub, <em>ahora.</em></h1>
        <p>
          Repositorios en auge, desarrolladores destacados y los lenguajes
          que marcan tendencia, directo desde la API pública.
        </p>
      </section>

      <main className="dashboard">
        {/* COLUMNA IZQUIERDA: repos (carrusel) arriba + desarrolladores abajo */}
        <section className="col-main">
          <div className="section-bar">
            <div className="section-title">
              Repositorios en auge
              <span className="section-note">/ {periodLabel}</span>
            </div>
            <div className="filters">
              <div className="seg">
                {PERIODS.map((p) => (
                  <button key={p.value} className={days === p.value ? "active" : ""}
                    onClick={() => setDays(p.value)}>
                    {p.label}
                  </button>
                ))}
              </div>
              <select className="count-select" value={count}
                onChange={(e) => setCount(Number(e.target.value))}>
                {COUNTS.map((c) => <option key={c} value={c}>{c} repos</option>)}
              </select>
              <select className="lang-select" value={language}
                onChange={(e) => setLanguage(e.target.value)}>
                <option value="">Todos</option>
                {LANGUAGE_OPTIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Skeleton solo en la primera carga; en recargas se mantienen las
              tarjetas anteriores (atenuadas) para no romper el layout. */}
          {reposFirstLoad && <CarouselSkeleton />}
          {errorRepos && !repos && <ErrorState error={errorRepos} onRetry={refetch} />}
          {repos && repos.length === 0 && <EmptyState message="No hay repos para este filtro." />}
          {repos && repos.length > 0 && (
            <div className={`repo-carousel ${reposLoading ? "is-reloading" : ""}`}>
              {repos.map((repo, i) => (
                <RepoCard key={repo.id} repo={repo} rank={i + 1} onSelect={setSelectedRepo} />
              ))}
            </div>
          )}

          {/* Desarrolladores destacados */}
          <div className="section-bar devs-bar">
            <div className="section-title">Desarrolladores destacados</div>
          </div>
          {devsFirstLoad && <CarouselSkeleton variant="dev" />}
          {errorDevs && !devs && <ErrorState error={errorDevs} />}
          {devs && (
            <div className="dev-carousel">
              {devs.map((dev, i) => <DevCard key={dev.id} dev={dev} rank={i + 1} />)}
            </div>
          )}
        </section>

        {/* COLUMNA DERECHA: métricas + lenguajes (se estira a igual altura) */}
        <aside className="col-side">
          <div className="panel metrics-panel">
            <div className="hm">
              <span className="hm-num">{metrics ? metrics.count : "—"}</span>
              <span className="hm-label">repos</span>
            </div>
            <div className="hm">
              <span className="hm-num">{metrics ? formatNumber(metrics.totalStars) : "—"}</span>
              <span className="hm-label">estrellas</span>
            </div>
            <div className="hm">
              <span className="hm-num">{language ? language : (metrics ? metrics.lead : "—")}</span>
              <span className="hm-label">{language ? "filtrado" : "líder"}</span>
            </div>
          </div>

          <div className="panel panel-grow">
            <div className="section-title">
              {language ? `${language} en foco` : "Lenguajes del momento"}
            </div>
            {reposFirstLoad && <div className="skeleton-grid"><div className="skeleton-line w90" /><div className="skeleton-line w60" /></div>}
            {repos && repos.length > 0 && (
              language
                ? <LanguageSpotlight language={language} repos={repos} />
                : <LanguageChart repos={repos} />
            )}
          </div>
        </aside>
      </main>

      <footer className="footer">
        <span>Datos de la API pública de GitHub · sin afiliación</span>
        <span>
          Por <strong>Fernando Aguilera Simpson</strong> ·{" "}
          <a href="https://github.com/FCoderN" target="_blank" rel="noopener noreferrer">GitHub</a> ·{" "}
          <a href="https://www.linkedin.com/in/fernando-aguilera-simpson/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </span>
      </footer>

      {selectedRepo && <RepoModal repo={selectedRepo} onClose={() => setSelectedRepo(null)} />}
    </div>
  );
}
