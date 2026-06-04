import { colorForLanguage } from "../utils/format.js";

/**
 * Distribución de lenguajes entre los repos en tendencia.
 * Solo barras de proporción (sin gráfico de dona) para una lectura limpia.
 * Nota: algunos repos no tienen lenguaje detectado por GitHub, por lo que el
 * total contado aquí puede ser menor al número de repos solicitados.
 */
export function LanguageChart({ repos }) {
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });

  const data = Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  if (data.length === 0) {
    return <div className="state-box"><p>Sin datos de lenguajes.</p></div>;
  }

  const max = data[0].value;
  const withLang = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="lang-viz">
      <ul className="lang-rows">
        {data.map((d) => (
          <li className="lang-row" key={d.name}>
            <span className="lang-dot" style={{ background: colorForLanguage(d.name) }} />
            <span className="lang-row-name">{d.name}</span>
            <span className="lang-row-track">
              <span
                className="lang-row-bar"
                style={{ width: `${(d.value / max) * 100}%`, background: colorForLanguage(d.name) }}
              />
            </span>
            <span className="lang-row-count">{d.value}</span>
          </li>
        ))}
      </ul>
      <p className="lang-foot">{withLang} de {repos.length} repos con lenguaje detectado</p>
    </div>
  );
}
