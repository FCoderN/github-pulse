import { formatNumber, timeAgo } from "../utils/format.js";

/**
 * Ficha del lenguaje filtrado. Muestra información que NO está en el panel de
 * métricas superior (que ya da el total de repos y estrellas), para evitar
 * redundancia: aquí van promedio de estrellas, forks, el repo líder y el más
 * reciente del lenguaje.
 */
export function LanguageSpotlight({ language, repos }) {
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);
  const avgStars = repos.length ? Math.round(totalStars / repos.length) : 0;

  // Repo con más estrellas (líder) y el creado más recientemente
  const top = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const newest = [...repos].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )[0];

  return (
    <div className="lang-spotlight">
      <div className="ls-stats">
        <div className="ls-stat">
          <span className="ls-stat-num">{formatNumber(avgStars)}</span>
          <span className="ls-stat-label">★ promedio</span>
        </div>
        <div className="ls-stat">
          <span className="ls-stat-num">{formatNumber(totalForks)}</span>
          <span className="ls-stat-label">forks</span>
        </div>
        <div className="ls-stat">
          <span className="ls-stat-num">{repos.length}</span>
          <span className="ls-stat-label">en auge</span>
        </div>
      </div>

      {top && (
        <div className="ls-highlight">
          <span className="ls-highlight-label">Repo líder</span>
          <span className="ls-highlight-name">{top.owner.login}/{top.name}</span>
          <span className="ls-highlight-meta">★ {formatNumber(top.stargazers_count)}</span>
        </div>
      )}

      {newest && (
        <div className="ls-highlight">
          <span className="ls-highlight-label">Más reciente</span>
          <span className="ls-highlight-name">{newest.owner.login}/{newest.name}</span>
          <span className="ls-highlight-meta">creado {timeAgo(newest.created_at)}</span>
        </div>
      )}
    </div>
  );
}
