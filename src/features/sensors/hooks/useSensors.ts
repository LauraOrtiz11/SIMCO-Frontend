import { useState, useEffect, useCallback } from 'react';
import {
  getSensorTypes,
  getSensorsByDevice,
  createSensor,
  updateSensor,
  toggleSensorStatus,
} from '../api/sensor.api';
import type {
  SensorTypeOption,
  SensorListItem,
  CreateSensorPayload,
  UpdateSensorPayload,
} from '../types/sensor.types';

export const useSensors = (selectedDeviceId?: string) => {
  const [sensors, setSensors] = useState<SensorListItem[]>([]);
  const [sensorTypes, setSensorTypes] = useState<SensorTypeOption[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [loading, setLoading] = useState(false);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [selectedDeviceId]);

  const fetchSensorTypes = useCallback(async () => {
    try {
      setLoadingTypes(true);
      const types = await getSensorTypes();
      setSensorTypes(types);
    } catch (err) {
      console.error('Error fetching sensor types:', err);
      setSensorTypes([]);
    } finally {
      setLoadingTypes(false);
    }
  }, []);

  useEffect(() => {
    fetchSensorTypes();
  }, [fetchSensorTypes]);

  const fetchSensors = useCallback(async () => {
    if (!selectedDeviceId) {
      setSensors([]);
      setTotal(0);
      setError(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const offset = (page - 1) * limit;
      const data = await getSensorsByDevice(selectedDeviceId, limit, offset);
      setSensors(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Error fetching sensors:', err);
      setSensors([]);
      setTotal(0);
      setError('No fue posible cargar los sensores del dispositivo.');
    } finally {
      setLoading(false);
    }
  }, [selectedDeviceId, page, limit]);

  useEffect(() => {
    fetchSensors();
  }, [fetchSensors]);

  const handleCreate = async (payload: CreateSensorPayload) => {
    try {
      setIsSubmitting(true);
      await createSensor(payload);
      await fetchSensors();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: string, payload: UpdateSensorPayload) => {
    try {
      setIsSubmitting(true);
      await updateSensor(id, payload);
      await fetchSensors();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await toggleSensorStatus(id);
      await fetchSensors();
    } catch (err) {
      console.error('Error toggling sensor status:', err);
      throw err;
    }
  };

  return {
    sensors,
    sensorTypes,
    total,
    page,
    setPage,
    limit,
    loading,
    loadingTypes,
    isSubmitting,
    error,
    createSensor: handleCreate,
    updateSensor: handleUpdate,
    toggleSensorStatus: handleToggleStatus,
    refetch: fetchSensors,
  };
};