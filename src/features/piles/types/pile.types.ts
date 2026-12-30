export interface PileListItem {
  id_pile: string;
  id_greenhouse: string;
  code: string;
  name?: string | null;
  process_start_date: string;
  estimated_end_date?: string | null;
  status: string;
  created_at: string;
  assigned_device_code?: string | null;
}

export interface PileDetail extends PileListItem {
  base_material?: string | null;
  notes?: string | null;
}

export interface CreatePilePayload {
  id_greenhouse: string;
  code: string;
  name?: string;
  process_start_date: string;
  estimated_end_date?: string;
  base_material?: string;
  notes?: string;
}

export interface UpdatePilePayload {
  name?: string;
  process_start_date?: string;
  estimated_end_date?: string;
  status?: string;
  base_material?: string;
  notes?: string;
}

export interface PaginatedPileResponse {
  items: PileListItem[];
  total: number;
}

export interface TelemetryReadingsMap {
  internal_humidity_1?: number;
  internal_humidity_2?: number;
  ambient_temperature_1?: number;
  ambient_humidity_1?: number;
  ambient_temperature_2?: number;
  ambient_humidity_2?: number;
  internal_temperature_1?: number;
  internal_temperature_2?: number;
  internal_temperature?: number;
  ambient_temperature?: number;
  internal_humidity?: number;
  ambient_humidity?: number;
  humidity?: number;
  ph?: number;
  [key: string]: number | undefined;
}

export interface TelemetryReading {
  timestamp: string;
  metadata?: {
    device_id?: string;
    pile_id?: string;
  };
  readings: TelemetryReadingsMap;
}