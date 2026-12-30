import { useState, useEffect, useCallback } from 'react';
import {
  getPiles,
  createPile,
  updatePile,
  assignDeviceToPile,
} from '../api/pile.api';
import type {
  PileListItem,
  CreatePilePayload,
  UpdatePilePayload,
} from '../types/pile.types';

export function extractApiErrorMessage(err: unknown, fallback: string): string {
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

  if (Array.isArray(detail) && detail.length > 0) {
    const firstMsg = (detail[0] as { msg?: string })?.msg;
    if (firstMsg) return firstMsg;
  }

  if (anyErr?.response?.data?.message) {
    return anyErr.response.data.message;
  }

  if (anyErr?.message && !anyErr.message.startsWith('Request failed')) {
    return anyErr.message;
  }

  return fallback;
}

export const usePiles = (selectedGreenhouseId?: string) => {
  const [piles, setPiles] = useState<PileListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(4);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPiles = useCallback(async () => {
    if (!selectedGreenhouseId) {
      setPiles([]);
      setTotal(0);
      setError(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const offset = (page - 1) * limit;
      const data = await getPiles(selectedGreenhouseId, limit, offset);
      setPiles(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Error cargando pilas de compostaje:', err);
      setPiles([]);
      setTotal(0);
      setError(
        extractApiErrorMessage(
          err,
          'No fue posible cargar las pilas del invernadero seleccionado.',
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedGreenhouseId, page, limit]);

  useEffect(() => {
    fetchPiles();
  }, [fetchPiles]);

  const handleCreate = async (payload: CreatePilePayload) => {
    try {
      setIsSubmitting(true);
      await createPile(payload);
      setPage(1);
      await fetchPiles();
    } catch (err) {
      throw new Error(
        extractApiErrorMessage(
          err,
          'No se pudo crear la pila. Verifica los datos e intenta nuevamente.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: string, payload: UpdatePilePayload) => {
    try {
      setIsSubmitting(true);
      await updatePile(id, payload);
      await fetchPiles();
    } catch (err) {
      throw new Error(
        extractApiErrorMessage(
          err,
          'No se pudo actualizar la pila. Verifica los datos e intenta nuevamente.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignDevice = async (
    pileId: string,
    deviceCode: string | null,
  ) => {
    try {
      setIsSubmitting(true);
      await assignDeviceToPile(pileId, deviceCode);
      await fetchPiles();
    } catch (err) {
      throw new Error(
        extractApiErrorMessage(
          err,
          'No se pudo actualizar la asignación del dispositivo.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    piles,
    total,
    page,
    setPage,
    limit,
    loading,
    isSubmitting,
    error,
    createPile: handleCreate,
    updatePile: handleUpdate,
    assignDevice: handleAssignDevice,
    refetch: fetchPiles,
  };
};