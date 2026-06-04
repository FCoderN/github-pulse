import { useEffect } from "react";
import { useAsync } from "../hooks/useAsync.js";
import { getRepoDetail, getRepoLanguages } from "../services/github.js";
import { formatNumber, timeAgo, colorForLanguage } from "../utils/format.js";
import { Skeleton, ErrorState } from "./States.jsx";

/**
 * Modal con el detalle de un repositorio. Hace dos peticiones:
 * el detalle completo y el desglose de lenguajes (por bytes de código).
 */
export function RepoModal({ repo, onClose }) {
  // Cierra con la tecla Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { data: detail, loading: loadingDetail, error } = useAsync(
    () => getRepoDetail(repo.full_name),
    [repo.full_name]
  );

  const { data: languages } = useAsync(
    () => getRepoLanguages(repo.full_name),
    [repo.full_name]
  );

  const totalBytes = languages
    ? Object.values(languages).reduce((a, b) => a + b, 0)
    : 0;
  const langBars = languages
    ? Object.entries(languages)
        .map(([name, bytes]) => ({ name, pct: (bytes / totalBytes) * 100 }))
        .sort((a, b) => b.pct - a.pct)
    : [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>

        {loadingDetail && <Skeleton count={1} />}
        {error && <ErrorState error={error} />}

        {detail && (
          <>
            <div className="modal-head">
              <img className="modal-avatar" src={detail.owner.avatar_url} alt="" />
              <div>
                <div className="modal-name">
                  {detail.owner.login} / <strong>{detail.name}</strong>
                </div>
                <div className="modal-sub">Creado {timeAgo(detail.created_at)} · Actualizado {timeAgo(detail.updated_at)}</div>
              </div>
            </div>

            {detail.description && <p className="modal-desc">{detail.description}</p>}

            <div className="modal-stats">
              <div className="modal-stat">
                <span className="modal-stat-num">{formatNumber(detail.stargazers_count)}</span>
                <span className="modal-stat-label">estrellas</span>
              </div>
              <div className="modal-stat">
                <span className="modal-stat-num">{formatNumber(detail.forks_count)}</span>
                <span className="modal-stat-label">forks</span>
              </div>
              <div className="modal-stat">
                <span className="modal-stat-num">{formatNumber(detail.open_issues_count)}</span>
                <span className="modal-stat-label">issues</span>
              </div>
              <div className="modal-stat">
                <span className="modal-stat-num">{formatNumber(detail.watchers_count)}</span>
                <span className="modal-stat-label">watchers</span>
              </div>
            </div>

            {langBars.length > 0 && (
              <div className="modal-langs">
                <div className="modal-langs-title">Composición por lenguaje</div>
                <div className="lang-bar">
                  {langBars.map((l) => (
                    <div
                      key={l.name}
                      className="lang-bar-seg"
                      style={{ width: `${l.pct}%`, background: colorForLanguage(l.name) }}
                      title={`${l.name} ${l.pct.toFixed(1)}%`}
                    />
                  ))}
                </div>
                <div className="lang-bar-legend">
                  {langBars.slice(0, 6).map((l) => (
                    <span key={l.name} className="lang-bar-item">
                      <span className="lang-dot" style={{ background: colorForLanguage(l.name) }} />
                      {l.name} {l.pct.toFixed(1)}%
                    </span>
                  ))}
                </div>
              </div>
            )}

            {detail.topics && detail.topics.length > 0 && (
              <div className="modal-topics">
                {detail.topics.slice(0, 8).map((t) => (
                  <span className="topic" key={t}>{t}</span>
                ))}
              </div>
            )}

            <a className="btn-primary modal-link" href={detail.html_url} target="_blank" rel="noopener noreferrer">
              Ver en GitHub ↗
            </a>
          </>
        )}
      </div>
    </div>
  );
}
