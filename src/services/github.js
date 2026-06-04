/**
 * Cliente de la API de GitHub.
 *
 * Centraliza todas las llamadas a la API en un solo lugar. Incluye:
 *  - Caché en memoria para no repetir peticiones.
 *  - Soporte para un token opcional que aporta el propio usuario. El token
 *    vive solo en memoria durante la sesión; nunca se hardcodea en el código.
 *  - Seguimiento del rate limit por separado para los dos "cubos" de GitHub:
 *    el general (core, 60/h anónimo) y el de búsqueda (search, 10/min anónimo).
 *    En la UI mostramos el cubo general, que es el límite global representativo.
 */

const BASE_URL = "https://api.github.com";

// Caché simple en memoria: clave -> { data, expira }
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

// Token opcional en memoria (lo setea el usuario desde la UI)
let userToken = null;

export function setToken(token) {
  userToken = token ? token.trim() : null;
}

export function hasToken() {
  return Boolean(userToken);
}

/**
 * Rate limit por cubo. GitHub maneja "core" y "search" por separado, con
 * límites distintos. Guardamos ambos pero la UI lee solo "core" para mostrar
 * un contador coherente (y no uno que salte entre 10 y 60).
 */
const buckets = {
  core: { remaining: null, limit: null, reset: null },
  search: { remaining: null, limit: null, reset: null },
};

export function getRateInfo() {
  // La UI muestra el cubo general (core). Si aún no se ha hecho ninguna
  // petición core, caemos al de search para no mostrar vacío.
  const b = buckets.core.remaining !== null ? buckets.core : buckets.search;
  return b;
}

function bucketFor(path) {
  return path.startsWith("/search/") ? "search" : "core";
}

/**
 * Realiza una petición a la API de GitHub con caché y manejo de errores.
 * @param {string} path - ruta relativa, ej: "/search/repositories?q=..."
 * @returns {Promise<object>} datos en JSON
 */
async function request(path) {
  const cacheKey = `${path}::${userToken ? "auth" : "anon"}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expira > Date.now()) {
    return cached.data;
  }

  const headers = { Accept: "application/vnd.github+json" };
  if (userToken) headers.Authorization = `Bearer ${userToken}`;

  const res = await fetch(`${BASE_URL}${path}`, { headers });

  // Guardar info de rate limit en el cubo correspondiente
  const remaining = res.headers.get("X-RateLimit-Remaining");
  const limit = res.headers.get("X-RateLimit-Limit");
  const reset = res.headers.get("X-RateLimit-Reset");
  if (remaining !== null) {
    buckets[bucketFor(path)] = {
      remaining: Number(remaining),
      limit: Number(limit),
      reset: reset ? Number(reset) * 1000 : null,
    };
  }

  if (res.status === 403 && remaining === "0") {
    const resetDate = reset ? new Date(Number(reset) * 1000) : null;
    const err = new Error("RATE_LIMIT");
    err.code = "RATE_LIMIT";
    err.resetAt = resetDate;
    throw err;
  }

  if (res.status === 404) {
    const err = new Error("NOT_FOUND");
    err.code = "NOT_FOUND";
    throw err;
  }

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.code = "HTTP_ERROR";
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  cache.set(cacheKey, { data, expira: Date.now() + CACHE_TTL });
  return data;
}

/**
 * Repositorios "trending": los más estrellados creados en los últimos N días.
 * Usamos la fecha de creación como proxy de tendencia (la API oficial no
 * tiene un endpoint de trending real).
 */
export async function getTrendingRepos({ language = "", days = 30, perPage = 12 } = {}) {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const dateStr = since.toISOString().split("T")[0];

  let q = `created:>${dateStr}`;
  if (language) q += ` language:${language}`;

  const params = new URLSearchParams({
    q,
    sort: "stars",
    order: "desc",
    per_page: String(perPage),
  });

  const data = await request(`/search/repositories?${params}`);
  return data.items || [];
}

/**
 * Desarrolladores destacados: usuarios con más seguidores.
 */
export async function getTopDevelopers({ perPage = 10 } = {}) {
  const params = new URLSearchParams({
    q: "followers:>1000",
    sort: "followers",
    order: "desc",
    per_page: String(perPage),
  });

  const data = await request(`/search/users?${params}`);
  return data.items || [];
}

/** Detalle completo de un repositorio (owner/name). */
export async function getRepoDetail(fullName) {
  return request(`/repos/${fullName}`);
}

/** Lenguajes usados en un repositorio (bytes por lenguaje). */
export async function getRepoLanguages(fullName) {
  return request(`/repos/${fullName}/languages`);
}
