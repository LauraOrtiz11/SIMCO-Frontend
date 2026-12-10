export interface SensorType {
  id_sensor_type: number;
  name: string;
  unit: string;
}

export interface DeviceSensor {
  id_sensor?: string;
  id_device?: string;
  id_sensor_type: number;
  code: string;
  location?: string | null;
  is_active?: boolean;
  sensor_type?: SensorType;
}

export interface DeviceSensorDraft {
  id_sensor_type: number;
  code: string;
  location: string;
}

export interface DeviceListItem {
  id_device: string;
  id_greenhouse: string;
  id_pile?: string | null;
  code: string;
  description?: string | null;
  assigned_pile_code?: string | null;
  sensors_count: number;
  is_active: boolean;
  registered_at: string;
}

export interface DeviceDetail extends DeviceListItem {
  sensors: DeviceSensor[];
}

export interface CreateDevicePayload {
  id_greenhouse: string;
  id_pile?: string | null;
  code: string;
  description?: string;
  sensors?: {
    id_sensor_type: number;
    code: string;
    location?: string | null;
  }[];
}

export interface UpdateDevicePayload {
  id_pile?: string | null;
  description?: string;
  is_active?: boolean;
  sensors?: {
    id_sensor_type: number;
    code: string;
    location?: string | null;
  }[];
}

export interface PaginatedDeviceResponse {
  items: DeviceListItem[];
  total: number;
}