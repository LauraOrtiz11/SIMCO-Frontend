export interface SensorReadingItem {
  reading_id: string | null;
  recorded_at: string;
  metric_key: string;
  variable_name: string;
  value: number;
  unit: string | null;
  sensor_id: string | null;
  sensor_code: string | null;
  sensor_name?: string | null;
  device_id: string | null;
  device_code: string | null;
  pile_id: string | null;
  pile_code: string | null;
  greenhouse_id: string | null;
  greenhouse_name: string | null;
  client_id?: string | null;
  client_name?: string | null;
}

export interface PaginatedSensorReadingsResponse {
  items: SensorReadingItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface MonitoringFilters {
  clientId?: string;
  greenhouseId?: string;
  pileId?: string;
  deviceId?: string;
  sensorId?: string;
  metricKey?: string;
  fromDate?: string;
  toDate?: string;
}

export type ExportScope = 'table_columns' | 'all_fields';
export type ExportFormat = 'xlsx' | 'csv';

export interface ExportReadingsParams extends MonitoringFilters {
  scope: ExportScope;
  format?: ExportFormat;
  search?: string;
  dateFilter?: string;
}

export interface ActivePileSummary {
  id_pile: string;
  code: string;
  name?: string | null;
  status?: string | null;
  greenhouse_id?: string | null;
  greenhouse_name?: string | null;
  assigned_device_code?: string | null;
  current_stage_name?: string | null;
}
