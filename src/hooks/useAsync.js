import { useState, useEffect, useCallback } from "react";

/**
 * Hook reutilizable para manejar peticiones asíncronas.
 * Distingue la primera carga (sin datos aún) de las recargas posteriores:
 * en una recarga mantiene los datos anteriores visibles para evitar saltos
 * de layout, y expone `isInitialLoading` para mostrar el skeleton solo cuando
 * todavía no hay nada que mostrar.
 *
 * @param {Function} fetchFn - función async que devuelve los datos
 * @param {Array} deps - dependencias que disparan una recarga al cambiar
 */
export function useAsync(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
  }, [run]);

  // Solo es "carga inicial" si está cargando y aún no hay datos previos.
  const isInitialLoading = loading && data === null;

  return { data, loading, isInitialLoading, error, refetch: run };
}
