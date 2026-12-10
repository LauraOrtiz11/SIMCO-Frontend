export interface SensorTypeOption {
  id_sensor_type: number;
  name: string;
  unit: string;
}

export interface SensorListItem {
  id_sensor: string;
  id_device: string;
  device_code: string;
  id_sensor_type: number;
  sensor_type_name: string;
  code: string;
  location?: string | null;
  is_active: boolean;
}

export interface PaginatedSensorResponse {
  items: SensorListItem[];
  total: number;
}

export interface CreateSensorPayload {
  id_device: string;
  id_sensor_type: number;
  code: string;
  location?: string | null;
}

export interface UpdateSensorPayload {
  location?: string | null;
  is_active?: boolean;
}