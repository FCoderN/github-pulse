import { formatNumber, timeAgo, colorForLanguage } from "../utils/format.js";

// Tarjeta de repositorio pensada para el carrusel horizontal.
export function RepoCard({ repo, rank, onSelect }) {
  return (
    <button className="repo-card" onClick={() => onSelect(repo)}>
      <div className="repo-card-top">
        <span className="repo-rank">#{rank}</span>
        <span className="repo-stars-badge">★ {formatNumber(repo.stargazers_count)}</span>
      </div>

      <div className="repo-name">
        <span className="repo-owner">{repo.owner.login}/</span>
        <span className="repo-title-txt">{repo.name}</span>
      </div>

      <p className="repo-desc">{repo.description || "Sin descripción."}</p>

      <div className="repo-meta">
        {repo.language && (
          <span className="repo-lang">
            <span className="lang-dot" style={{ background: colorForLanguage(repo.language) }} />
            {repo.language}
          </span>
        )}
        <span className="repo-age">{timeAgo(repo.created_at)}</span>
      </div>
    </button>
  );
}
