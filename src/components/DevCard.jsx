import { formatNumber } from "../utils/format.js";

// Tarjeta de desarrollador para el carrusel horizontal.
export function DevCard({ dev, rank }) {
  return (
    <a className="dev-card" href={dev.html_url} target="_blank" rel="noopener noreferrer">
      <span className="dev-rank">#{rank}</span>
      <img className="dev-avatar" src={dev.avatar_url} alt={dev.login} loading="lazy" />
      <span className="dev-login">{dev.login}</span>
      <span className="dev-type">{dev.type === "Organization" ? "Organización" : "Desarrollador"}</span>
    </a>
  );
}
