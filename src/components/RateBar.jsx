import { useState } from "react";
import { hasToken, setToken } from "../services/github.js";

/**
 * Indicador de cuota de la API como barra de progreso. El color comunica el
 * estado (verde → ámbar → rojo) sin necesidad de mostrar números. Permite
 * añadir un token opcional, que vive solo en memoria de la sesión (nunca se
 * guarda ni se incluye en el código), por lo que es seguro en un frontend.
 */
export function RateBar({ rateInfo, onTokenChange }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const authed = hasToken();

  const apply = () => {
    setToken(value);
    onTokenChange();
    setOpen(false);
  };

  const clear = () => {
    setToken(null);
    setValue("");
    onTokenChange();
  };

  const { remaining, limit } = rateInfo || {};
  const hasData = typeof remaining === "number" && typeof limit === "number" && limit > 0;
  const ratio = hasData ? remaining / limit : 1;

  // Color y etiqueta según el nivel de cuota restante
  let color = "var(--ok)";
  let label = "cuota disponible";
  if (ratio <= 0.15) {
    color = "var(--danger)";
    label = "cuota casi agotada";
  } else if (ratio <= 0.4) {
    color = "var(--warn)";
    label = "cuota media";
  }

  return (
    <div className="ratebar">
      {hasData && (
        <div className="rate-meter" title={`${remaining} de ${limit} peticiones restantes`}>
          <div className="rate-meter-top">
            <span className="rate-meter-label">{label}</span>
          </div>
          <div className="rate-track">
            <div
              className="rate-fill"
              style={{ width: `${Math.max(ratio * 100, 4)}%`, background: color }}
            />
          </div>
        </div>
      )}

      {authed ? (
        <button className="btn-ghost sm" onClick={clear}>token ✓ · quitar</button>
      ) : (
        <button className="btn-ghost sm" onClick={() => setOpen((o) => !o)}>+ token</button>
      )}

      {open && (
        <div className="token-pop">
          <p>
            Pega un <strong>token personal</strong> de GitHub para subir el límite a
            5.000/hora. Se queda solo en tu navegador.
          </p>
          <input
            type="password"
            placeholder="ghp_..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <div className="token-actions">
            <a
              href="https://github.com/settings/tokens?type=beta"
              target="_blank"
              rel="noopener noreferrer"
              className="token-link"
            >
              ¿Cómo crear uno?
            </a>
            <button className="btn-primary sm" onClick={apply}>Aplicar</button>
          </div>
        </div>
      )}
    </div>
  );
}
