import { api } from '@/lib/axios';
import type {
  DeviceDetail,
  CreateDevicePayload,
  UpdateDevicePayload,
  PaginatedDeviceResponse,
  SensorType,
} from '../types/device.types';

const DEVICES_BASE_PATH = '/devices';

export const getDevices = async (
  greenhouseId?: string,
  limit = 5,
  offset = 0,
): Promise<PaginatedDeviceResponse> => {
  const { data } = await api.get<PaginatedDeviceResponse>(`${DEVICES_BASE_PATH}/`, {
    params: {
      ...(greenhouseId ? { greenhouse_id: greenhouseId } : {}),
      limit,
      offset,
    },
  });
  return data;
};

export const getDeviceById = async (id: string): Promise<DeviceDetail> => {
  const { data } = await api.get<DeviceDetail>(`${DEVICES_BASE_PATH}/${id}`);
  return data;
};

export const createDevice = async (
  payload: CreateDevicePayload,
): Promise<DeviceDetail> => {
  const { data } = await api.post<DeviceDetail>(`${DEVICES_BASE_PATH}/`, payload);
  return data;
};

export const updateDevice = async (
  id: string,
  payload: UpdateDevicePayload,
): Promise<DeviceDetail> => {
  const { data } = await api.put<DeviceDetail>(
    `${DEVICES_BASE_PATH}/${id}`,
    payload,
  );
  return data;
};

export const toggleDeviceStatus = async (id: string): Promise<DeviceDetail> => {
  const { data } = await api.patch<DeviceDetail>(
    `${DEVICES_BASE_PATH}/${id}/toggle-status`,
  );
  return data;
};

export const getSensorTypes = async (): Promise<SensorType[]> => {
  const { data } = await api.get<SensorType[]>('/sensors/types');
  return data;
};