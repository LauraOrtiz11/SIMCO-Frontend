import { useState, useEffect } from 'react';
import { getDevices } from '@/features/devices/api/device.api';
import type { PileListItem } from '../types/pile.types';
import type { DeviceListItem } from '@/features/devices/types/device.types';
import { extractApiErrorMessage } from '../hooks/usePiles';

interface Props {
  isOpen: boolean;
  pile: PileListItem | null;
  onClose: () => void;
  onAssign: (pileId: string, deviceCode: string | null) => Promise<void>;
}

export const AssignDeviceModal = ({
  isOpen,
  pile,
  onClose,
  onAssign,
}: Props) => {
  const [availableDevices, setAvailableDevices] = useState<DeviceListItem[]>([]);
  const [selectedDeviceCode, setSelectedDeviceCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmStep, setShowConfirmStep] = useState(false);

  useEffect(() => {
    if (isOpen && pile) {
      setError(null);
      setShowConfirmStep(false);
      setLoading(true);
      getDevices(pile.id_greenhouse, 100, 0)
        .then((res) => {
          setAvailableDevices(res.items || []);
          setSelectedDeviceCode(pile.assigned_device_code || '');
        })
        .catch((err) => {
          setError(
            extractApiErrorMessage(
              err,
              'No se pudieron cargar los dispositivos de este invernadero.',
            ),
          );
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, pile]);

  if (!isOpen || !pile) return null;

  const normalizedSelection = selectedDeviceCode.trim() || null;
  const chosenDevice = availableDevices.find(
    (d) => d.code === normalizedSelection,
  );
  const isAlreadyAssignedElsewhere = Boolean(
    chosenDevice?.assigned_pile_code &&
      chosenDevice.assigned_pile_code !== pile.code,
  );
  const isUnlinking =
    !normalizedSelection && Boolean(pile.assigned_device_code);

  const handleRequestConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowConfirmStep(true);
  };

  const handleConfirmAssign = async () => {
    try {
      setIsSubmitting(true);
      setError(null);
      await onAssign(pile.id_pile, normalizedSelection);
      setShowConfirmStep(false);
      onClose();
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo actualizar la asignación del dispositivo.',
        ),
      );
      setShowConfirmStep(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-gray-100">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-800">
            Dispositivo IoT en Pila:{' '}
            <span className="text-lime-600 font-mono">{pile.code}</span>
          </h3>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none cursor-pointer disabled:opacity-50"
          >
            &times;
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3.5 py-2.5 rounded-xl"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-8 text-center text-xs text-gray-500">
            Cargando dispositivos disponibles...
          </div>
        ) : showConfirmStep ? (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                isAlreadyAssignedElsewhere
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-lime-50/70 border-lime-200 text-gray-800'
              }`}
            >
              <p className="font-bold text-sm">
                {isAlreadyAssignedElsewhere
                  ? '¡Atención! Este dispositivo ya pertenece a otra pila'
                  : isUnlinking
                    ? '¿Confirmas desvincular el dispositivo actual?'
                    : '¿Confirmas esta asignación de dispositivo?'}
              </p>

              {isAlreadyAssignedElsewhere && chosenDevice ? (
                <p>
                  El nodo{' '}
                  <span className="font-mono font-semibold">
                    {chosenDevice.code}
                  </span>{' '}
                  actualmente está asignado a la pila{' '}
                  <span className="font-mono font-semibold">
                    {chosenDevice.assigned_pile_code}
                  </span>
                  . Si continúas, se moverá automáticamente a la pila{' '}
                  <span className="font-mono font-semibold">{pile.code}</span> y
                  las nuevas lecturas quedarán asociadas a esta pila.
                </p>
              ) : isUnlinking ? (
                <p>
                  Se desvinculará el dispositivo{' '}
                  <span className="font-mono font-semibold">
                    {pile.assigned_device_code}
                  </span>{' '}
                  de la pila{' '}
                  <span className="font-mono font-semibold">{pile.code}</span>.
                </p>
              ) : normalizedSelection ? (
                <p>
                  Se asignará el dispositivo{' '}
                  <span className="font-mono font-semibold">
                    {normalizedSelection}
                  </span>{' '}
                  a la pila{' '}
                  <span className="font-mono font-semibold">{pile.code}</span>.
                </p>
              ) : (
                <p>
                  La pila{' '}
                  <span className="font-mono font-semibold">{pile.code}</span>{' '}
                  quedará sin dispositivo asignado.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmStep(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
              >
                Volver a elegir
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmAssign}
                className={`px-4 py-2 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                  isAlreadyAssignedElsewhere
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-lime-600 hover:bg-lime-700'
                }`}
              >
                {isSubmitting
                  ? 'Guardando...'
                  : isAlreadyAssignedElsewhere
                    ? 'Sí, mover y asignar'
                    : 'Sí, confirmar'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRequestConfirm} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                Selecciona un dispositivo ESP32
              </label>
              <select
                value={selectedDeviceCode}
                onChange={(e) => setSelectedDeviceCode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-lime-500/20 font-mono"
              >
                <option value="">Sin dispositivo (Desvincular)</option>
                {availableDevices.map((dev) => {
                  const assignedOther =
                    dev.assigned_pile_code &&
                    dev.assigned_pile_code !== pile.code;
                  return (
                    <option key={dev.id_device} value={dev.code}>
                      {dev.code} {dev.description ? `(${dev.description})` : ''}{' '}
                      {assignedOther
                        ? `[Ya asignado a ${dev.assigned_pile_code}]`
                        : ''}
                    </option>
                  );
                })}
              </select>

              {isAlreadyAssignedElsewhere && chosenDevice ? (
                <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  Este dispositivo ya está en uso por la pila{' '}
                  <span className="font-mono font-semibold">
                    {chosenDevice.assigned_pile_code}
                  </span>
                  . Al continuar se te pedirá confirmación para reasignarlo.
                </div>
              ) : (
                <p className="mt-1 text-[12px] text-gray-400">
                  Deberás confirmar la acción antes de guardar; si el dispositivo
                  pertenece a otra pila, se moverá a esta pila.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-lime-600 text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-lime-700 disabled:opacity-50"
              >
                Continuar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};