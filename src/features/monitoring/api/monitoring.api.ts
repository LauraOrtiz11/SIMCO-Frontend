import { api } from '@/lib/axios';
import type {
  ExportReadingsParams,
  MonitoringFilters,
  PaginatedSensorReadingsResponse,
  SensorReadingItem,
} from '../types/monitoring.types';

export interface FetchReadingsParams extends MonitoringFilters {
  limit: number;
  offset: number;
}

export interface ActivePileItem {
  id_pile: string;
  code: string;
  name?: string | null;
  status: string;
  id_greenhouse: string;
  assigned_device_code?: string | null;
  current_stage_name?: string | null;
}

function buildMonitoringQueryParams(
  filters: MonitoringFilters
): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (filters.clientId) params.client_id = filters.clientId;
  if (filters.greenhouseId) params.greenhouse_id = filters.greenhouseId;
  if (filters.pileId) params.pile_id = filters.pileId;
  if (filters.deviceId) params.device_id = filters.deviceId;
  if (filters.sensorId) params.sensor_id = filters.sensorId;
  if (filters.metricKey) params.metric_key = filters.metricKey;
  if (filters.fromDate) params.from_date = filters.fromDate;
  if (filters.toDate) params.to_date = filters.toDate;

  return params;
}

export async function getMonitoringReadings(
  params: FetchReadingsParams,
  signal?: AbortSignal
): Promise<PaginatedSensorReadingsResponse> {
  const queryParams: Record<string, string | number> = {
    limit: params.limit,
    offset: params.offset,
    ...buildMonitoringQueryParams(params),
  };

  const response = await api.get<PaginatedSensorReadingsResponse>(
    '/monitoring/readings',
    {
      params: queryParams,
      signal,
    }
  );

  return response.data;
}

export async function getActivePilesByGreenhouse(
  greenhouseId: string,
  signal?: AbortSignal
): Promise<ActivePileItem[]> {
  const { data } = await api.get('/piles', {
    params: { id_greenhouse: greenhouseId, limit: 100, offset: 0 },
    signal,
  });

  const list: ActivePileItem[] = Array.isArray(data) ? data : data.items || [];
  return list.filter((pile) => {
    const status = String(pile.status ?? '').trim().toLowerCase();
    return status === 'activa' || status === 'active' || status === '';
  });
}

export async function fetchAllReadingsForExport(
  filters: MonitoringFilters,
  options?: {
    batchSize?: number;
    maxRecords?: number;
    signal?: AbortSignal;
  }
): Promise<SensorReadingItem[]> {
  // Respetar el límite máximo (le=100) del endpoint GET /monitoring/readings
  const batchSize = Math.min(options?.batchSize ?? 100, 100);
  const maxRecords = options?.maxRecords ?? 10000;
  const allRows: SensorReadingItem[] = [];
  let offset = 0;
  let total = Infinity;

  while (allRows.length < total && allRows.length < maxRecords) {
    if (options?.signal?.aborted) {
      throw new DOMException('Exportación cancelada', 'AbortError');
    }

    const limit = Math.min(batchSize, maxRecords - allRows.length);
    const page = await getMonitoringReadings(
      {
        ...filters,
        limit,
        offset,
      },
      options?.signal
    );

    total = page.total;
    if (!page.items || page.items.length === 0) {
      break;
    }

    allRows.push(...page.items);
    offset += page.items.length;

    if (page.items.length < limit) {
      break;
    }
  }

  return allRows;
}
export function getBogotaDayUtcRange(dateStr: string): {
  fromDate: string;
  toDate: string;
} {
  // America/Bogota es UTC-5 (sin horario de verano)
  const startLocal = new Date(`${dateStr}T00:00:00.000-05:00`);
  const endLocal = new Date(`${dateStr}T23:59:59.999-05:00`);

  return {
    fromDate: startLocal.toISOString(),
    toDate: endLocal.toISOString(),
  };
}


export async function downloadReadingsExcel(
  params: ExportReadingsParams,
  signal?: AbortSignal
): Promise<void> {
  const queryParams: Record<string, string | number> = {
    scope: params.scope,
    ...buildMonitoringQueryParams(params),
  };

  if (params.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params.dateFilter?.trim()) {
    queryParams.date_filter = params.dateFilter.trim();
  }

  const response = await api.get<Blob>('/monitoring/readings/export', {
    params: queryParams,
    responseType: 'blob',
    signal,
  });

  const disposition = response.headers['content-disposition'] as
    | string
    | undefined;
  const filenameMatch = disposition?.match(/filename="?([^"]+)"?/i);
  const fallbackName =
    params.scope === 'all_fields'
      ? 'lecturas-simco-completo.xlsx'
      : 'lecturas-simco-columnas-tabla.xlsx';
  const filename = filenameMatch?.[1] || fallbackName;

  const blobUrl = window.URL.createObjectURL(
    new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
  );

  try {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.URL.revokeObjectURL(blobUrl);
  }
}