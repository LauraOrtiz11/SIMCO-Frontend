import { useState, useEffect } from 'react';
import { getSensorTypes } from '../api/device.api';
import type {
  CreateDevicePayload,
  DeviceDetail,
  DeviceSensorDraft,
  SensorType,
  UpdateDevicePayload,
} from '../types/device.types';

interface DeviceFormModalProps {
  isOpen: boolean;
  selectedGreenhouseId: string;
  device?: DeviceDetail | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: CreateDevicePayload | UpdateDevicePayload,
  ) => Promise<void> | void;
}

type SensorDraftField = keyof DeviceSensorDraft;

export const DeviceFormModal = ({
  isOpen,
  selectedGreenhouseId,
  device,
  isSubmitting,
  onClose,
  onSubmit,
}: DeviceFormModalProps) => {
  const isEditing = Boolean(device);

  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [sensorTypesCatalog, setSensorTypesCatalog] = useState<SensorType[]>(
    [],
  );
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [sensors, setSensors] = useState<DeviceSensorDraft[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    setLoadingTypes(true);

    getSensorTypes()
      .then((types) => {
        setSensorTypesCatalog(types);
      })
      .catch((err) => {
        console.error('Error fetching sensor types:', err);
        setSensorTypesCatalog([]);
        setError('No fue posible cargar el catálogo de tipos de sensor.');
      })
      .finally(() => {
        setLoadingTypes(false);
      });

    if (device) {
      setCode(device.code);
      setDescription(device.description || '');
      setSensors(
        device.sensors.map((s) => ({
          id_sensor_type: s.id_sensor_type,
          code: s.code,
          location: s.location || '',
        })),
      );
    } else {
      setCode('');
      setDescription('');
      setSensors([]);
    }
  }, [isOpen, device]);

  if (!isOpen) return null;

  const handleAddSensor = () => {
    const defaultTypeId = sensorTypesCatalog[0]?.id_sensor_type ?? 1;
    setSensors((prev) => [
      ...prev,
      {
        id_sensor_type: defaultTypeId,
        code: '',
        location: '',
      },
    ]);
  };

  const handleRemoveSensor = (index: number) => {
    setSensors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSensorChange = <K extends SensorDraftField>(
    index: number,
    field: K,
    value: DeviceSensorDraft[K],
  ) => {
    setSensors((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedCode = code.trim().toUpperCase();
    if (!isEditing && !normalizedCode) {
      setError('El código del dispositivo es obligatorio.');
      return;
    }

    const sanitizedSensors = sensors
      .filter((s) => s.code.trim() && s.id_sensor_type)
      .map((s) => ({
        id_sensor_type: Number(s.id_sensor_type),
        code: s.code.trim().toUpperCase(),
        location: s.location.trim() ? s.location.trim() : null,
      }));

    try {
      setError(null);
      if (isEditing && device) {
        const updatePayload: UpdateDevicePayload = {
          description: description.trim() || undefined,
          sensors: sanitizedSensors,
        };
        await onSubmit(updatePayload);
      } else {
        const createPayload: CreateDevicePayload = {
          id_greenhouse: selectedGreenhouseId,
          code: normalizedCode,
          description: description.trim() || undefined,
          sensors: sanitizedSensors,
        };
        await onSubmit(createPayload);
      }
      onClose();
    } catch (err: unknown) {
      const apiMessage =
        (err as { response?: { data?: { detail?: string } }; message?: string })
          ?.response?.data?.detail ||
        (err as { message?: string })?.message ||
        'No fue posible guardar el dispositivo IoT.';
      setError(apiMessage);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-xl space-y-4 max-h-[88dvh] overflow-y-auto border border-gray-100">
        <div className="flex justify-between items-start gap-3 pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-800">
              {device
                ? `Editar Nodo: ${device.code}`
                : 'Registrar Nuevo Nodo IoT'}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {device
                ? 'Actualiza la descripción o sensores asociados al nodo'
                : 'Registra un dispositivo ESP32 y asocia sensores si lo requieres'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar modal"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 cursor-pointer text-xl leading-none disabled:opacity-50"
          >
            &times;
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Código Único de Dispositivo *
            </label>
            <input
              type="text"
              required={!isEditing}
              disabled={isEditing || isSubmitting}
              placeholder="Ej. ESP32-NODE-01"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl font-mono uppercase disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Descripción / Notas
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              placeholder="Ej. Nodo de monitoreo para cama 1"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 disabled:bg-gray-50"
            />
          </div>

          <div className="pt-2 border-t border-gray-100">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-gray-700 uppercase">
                Sensores Asociados
              </label>
              <button
                type="button"
                disabled={isSubmitting || loadingTypes}
                onClick={handleAddSensor}
                className="text-xs font-semibold text-green-600 hover:text-green-700 cursor-pointer disabled:opacity-50"
              >
                + Asociar Sensor
              </button>
            </div>

            {sensors.map((s, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center mb-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100"
              >
                <select
                  disabled={isSubmitting || loadingTypes}
                  value={s.id_sensor_type}
                  onChange={(e) =>
                    handleSensorChange(
                      idx,
                      'id_sensor_type',
                      Number(e.target.value),
                    )
                  }
                  className="w-full sm:w-2/5 px-2 py-1.5 text-xs bg-white border border-gray-200 rounded-lg"
                >
                  {sensorTypesCatalog.length === 0 ? (
                    <option value={s.id_sensor_type}>
                      {loadingTypes ? 'Cargando tipos...' : 'Sin tipos'}
                    </option>
                  ) : (
                    sensorTypesCatalog.map((st) => (
                      <option key={st.id_sensor_type} value={st.id_sensor_type}>
                        {st.name} ({st.unit})
                      </option>
                    ))
                  )}
                </select>

                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  placeholder="Código (SENS-TEMP-01)"
                  value={s.code}
                  onChange={(e) =>
                    handleSensorChange(idx, 'code', e.target.value.toUpperCase())
                  }
                  className="w-full sm:w-1/4 px-2 py-1.5 text-xs bg-white border border-gray-200 rounded-lg font-mono uppercase"
                />

                <input
                  type="text"
                  disabled={isSubmitting}
                  placeholder="Ubicación"
                  value={s.location}
                  onChange={(e) =>
                    handleSensorChange(idx, 'location', e.target.value)
                  }
                  className="w-full sm:w-1/4 px-2 py-1.5 text-xs bg-white border border-gray-200 rounded-lg"
                />

                <button
                  type="button"
                  aria-label="Quitar sensor"
                  disabled={isSubmitting}
                  onClick={() => handleRemoveSensor(idx)}
                  className="text-red-500 hover:text-red-700 text-xs px-2 py-1 cursor-pointer self-end sm:self-center disabled:opacity-50"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2 border border-gray-200 rounded-xl text-xs font-medium text-gray-600 cursor-pointer hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2 bg-lime-600 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 hover:bg-green-700"
            >
              {isSubmitting
                ? 'Guardando...'
                : device
                  ? 'Guardar Cambios'
                  : 'Guardar Dispositivo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};