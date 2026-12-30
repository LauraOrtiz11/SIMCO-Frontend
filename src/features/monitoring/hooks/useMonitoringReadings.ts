import { useCallback, useEffect, useState } from 'react';
import { getMonitoringReadings } from '../api/monitoring.api';
import type {
  MonitoringFilters,
  SensorReadingItem,
} from '../types/monitoring.types';

function resolveMonitoringErrorMessage(err: unknown): string {
  const anyErr = err as {
    response?: {
      status?: number;
      data?: { detail?: unknown; message?: string };
    };
    message?: string;
  };

  const detail = anyErr?.response?.data?.detail;
  if (typeof detail === 'string' && detail.trim()) {
    return detail;
  }

  if (anyErr?.response?.data?.message) {
    return anyErr.response.data.message;
  }

  if (anyErr?.response?.status === 404) {
    return 'No se encontró el recurso solicitado para los filtros elegidos.';
  }

  if (anyErr?.response?.status && anyErr.response.status >= 500) {
    return 'Error interno del servidor al consultar las lecturas ambientales. Intenta nuevamente en unos momentos.';
  }

  return 'No fue posible cargar las lecturas ambientales. Verifica la conexión e intenta nuevamente.';
}

export function useMonitoringReadings(
  initialPageSize = 20,
  initialFilters: MonitoringFilters = {},
  enabled = true,
) {
  const [items, setItems] = useState<SensorReadingItem[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);
  const [filters, setFilters] = useState<MonitoringFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadReadings = useCallback(async () => {
    if (!enabled) {
      setItems([]);
      setTotalItems(0);
      setErrorMessage(null);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const offset = (currentPage - 1) * pageSize;
      const data = await getMonitoringReadings({
        ...filters,
        limit: pageSize,
        offset,
      });
      setItems(data.items || []);
      setTotalItems(data.total || 0);
    } catch (err) {
      setErrorMessage(resolveMonitoringErrorMessage(err));
      setItems([]);
      setTotalItems(0);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, filters, enabled]);

  useEffect(() => {
    void loadReadings();
  }, [loadReadings]);

  const updateFilters = useCallback((nextFilters: MonitoringFilters) => {
    setFilters(nextFilters);
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(Math.max(1, page));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  }, []);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return {
    items,
    totalItems,
    currentPage,
    pageSize,
    totalPages,
    filters,
    isLoading,
    errorMessage,
    updateFilters,
    handlePageChange,
    handlePageSizeChange,
    refresh: loadReadings,
  };
}
