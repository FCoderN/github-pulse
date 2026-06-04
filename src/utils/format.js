/** Formatea números grandes: 1234 -> "1.2k", 1500000 -> "1.5M". */
export function formatNumber(n) {
  if (n === null || n === undefined) return "—";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

/** Convierte una fecha ISO a algo legible: "hace 3 días". */
export function timeAgo(isoDate) {
  const diff = Date.now() - new Date(isoDate).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "hoy";
  if (days === 1) return "ayer";
  if (days < 30) return `hace ${days} días`;
  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} ${months === 1 ? "mes" : "meses"}`;
  const years = Math.floor(months / 12);
  return `hace ${years} ${years === 1 ? "año" : "años"}`;
}

/** Minutos y segundos hasta una fecha futura (para el reset del rate limit). */
export function timeUntil(timestamp) {
  if (!timestamp) return "";
  const diff = timestamp - Date.now();
  if (diff <= 0) return "ahora";
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${mins}m ${secs}s`;
}

/**
 * Paleta de colores oficial aproximada por lenguaje (la misma que usa GitHub).
 * Se usa para los puntos de color y el gráfico de lenguajes.
 */
export const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Vue: "#41b883",
  Jupyter: "#DA5B0B",
  "Jupyter Notebook": "#DA5B0B",
};

export function colorForLanguage(lang) {
  return LANGUAGE_COLORS[lang] || "#8b949e";
}

/** Lista de lenguajes para el filtro. */
export const LANGUAGE_OPTIONS = [
  "JavaScript", "TypeScript", "Python", "Java", "Go",
  "Rust", "C++", "C#", "Ruby", "PHP", "Swift", "Kotlin",
];
