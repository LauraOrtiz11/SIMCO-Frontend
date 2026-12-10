import { api } from '@/lib/axios';
import type {
  SensorTypeOption,
  SensorListItem,
  CreateSensorPayload,
  UpdateSensorPayload,
  PaginatedSensorResponse,
} from '../types/sensor.types';

const SENSORS_BASE_PATH = '/sensors';

export const getSensorTypes = async (): Promise<SensorTypeOption[]> => {
  const { data } = await api.get<SensorTypeOption[]>(`${SENSORS_BASE_PATH}/types`);
  return data;
};

export const getSensorsByDevice = async (
  deviceId?: string,
  limit = 5,
  offset = 0,
): Promise<PaginatedSensorResponse> => {
  const { data } = await api.get<PaginatedSensorResponse>(
    `${SENSORS_BASE_PATH}/`,
    {
      params: {
        ...(deviceId ? { device_id: deviceId } : {}),
        limit,
        offset,
      },
    },
  );
  return data;
};

export const createSensor = async (
  payload: CreateSensorPayload,
): Promise<SensorListItem> => {
  const { data } = await api.post<SensorListItem>(
    `${SENSORS_BASE_PATH}/`,
    payload,
  );
  return data;
};

export const updateSensor = async (
  id: string,
  payload: UpdateSensorPayload,
): Promise<SensorListItem> => {
  const { data } = await api.put<SensorListItem>(
    `${SENSORS_BASE_PATH}/${id}`,
    payload,
  );
  return data;
};

export const toggleSensorStatus = async (
  id: string,
): Promise<SensorListItem> => {
  const { data } = await api.patch<SensorListItem>(
    `${SENSORS_BASE_PATH}/${id}/toggle-status`,
  );
  return data;
};