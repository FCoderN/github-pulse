import { timeUntil } from "../utils/format.js";

/** Esqueleto de carga animado (skeleton). */
export function Skeleton({ count = 6 }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton-line w60" />
          <div className="skeleton-line w90" />
          <div className="skeleton-line w40" />
        </div>
      ))}
    </div>
  );
}

/** Estado de error, con mensaje específico según el tipo. */
export function ErrorState({ error, onRetry }) {
  let title = "Algo salió mal";
  let detail = "No se pudieron cargar los datos. Inténtalo de nuevo.";

  if (error?.code === "RATE_LIMIT") {
    title = "Límite de peticiones alcanzado";
    const wait = error.resetAt ? timeUntil(error.resetAt.getTime()) : "un momento";
    detail = `GitHub limita las peticiones anónimas. Se restablece en ${wait}. Puedes añadir un token para subir el límite a 5.000/hora.`;
  } else if (error?.code === "NOT_FOUND") {
    title = "No encontrado";
    detail = "No existe ese recurso en GitHub.";
  }

  return (
    <div className="state-box error">
      <div className="state-icon">!</div>
      <h3>{title}</h3>
      <p>{detail}</p>
      {onRetry && (
        <button className="btn-ghost" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}

/** Estado vacío. */
export function EmptyState({ message = "No hay resultados." }) {
  return (
    <div className="state-box">
      <p>{message}</p>
    </div>
  );
}
