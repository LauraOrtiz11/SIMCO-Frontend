import { useState, useEffect } from 'react';
import { getPileTelemetrySeries } from '../api/pile.api';
import type { PileListItem, TelemetryReading } from '../types/pile.types';
import { extractApiErrorMessage } from '../hooks/usePiles';

interface TelemetryModalProps {
  isOpen: boolean;
  pile: PileListItem | null;
  onClose: () => void;
}

function formatTelemetryTimestamp(isoString: string): string {
  const hasTz = /[zZ]|[+-]\d{2}:?\d{2}$/.test(isoString);
  const normalized = hasTz ? isoString : `${isoString}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

export const TelemetryModal = ({
  isOpen,
  pile,
  onClose,
}: TelemetryModalProps) => {
  const [readings, setReadings] = useState<TelemetryReading[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && pile) {
      setLoading(true);
      setError(null);
      getPileTelemetrySeries(pile.id_pile, 50)
        .then((data) => {
          setReadings([...data].reverse());
        })
        .catch((err) => {
          console.error('Error cargando telemetría:', err);
          setError(
            extractApiErrorMessage(
              err,
              'No se pudieron obtener las lecturas de telemetría.',
            ),
          );
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, pile]);

  if (!isOpen || !pile) return null;

  const latest = readings.length > 0 ? readings[readings.length - 1] : null;
  const latestIntTemp =
    latest?.readings.internal_temperature_1 ??
    latest?.readings.internal_temperature ??
    '--';
  const latestAmbTemp =
    latest?.readings.ambient_temperature_1 ??
    latest?.readings.ambient_temperature ??
    '--';
  const latestIntHum =
    latest?.readings.internal_humidity_1 ??
    latest?.readings.internal_humidity ??
    latest?.readings.humidity ??
    '--';
  const latestPh = latest?.readings.ph ?? '--';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden bg-white rounded-2xl shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Telemetría en Vivo:{' '}
              <span className="text-green-600 font-mono">{pile.code}</span>
            </h2>
            <p className="text-xs text-gray-400">
              {pile.name ? `Alias: ${pile.name} | ` : ''}Nodo IoT:{' '}
              {pile.assigned_device_code || 'Sin asignar'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin inline-block" />
              <p className="mt-3 text-xs text-gray-500">
                Cargando serie de tiempo desde MongoDB Atlas...
              </p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm"
            >
              {error}
            </div>
          ) : readings.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No hay lecturas registradas para esta pila en MongoDB Atlas.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-green-50/50 border border-green-100 rounded-xl">
                  <p className="text-xs text-green-700 font-semibold uppercase">
                    Temp. Interna
                  </p>
                  <p className="text-2xl font-bold text-green-900 mt-1">
                    {latestIntTemp} °C
                  </p>
                </div>
                <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                  <p className="text-xs text-blue-700 font-semibold uppercase">
                    Temp. Ambiente
                  </p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">
                    {latestAmbTemp} °C
                  </p>
                </div>
                <div className="p-4 bg-cyan-50/50 border border-cyan-100 rounded-xl">
                  <p className="text-xs text-cyan-700 font-semibold uppercase">
                    Humedad Interna
                  </p>
                  <p className="text-2xl font-bold text-cyan-900 mt-1">
                    {latestIntHum} %
                  </p>
                </div>
                <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-xl">
                  <p className="text-xs text-purple-700 font-semibold uppercase">
                    pH Pila
                  </p>
                  <p className="text-2xl font-bold text-purple-900 mt-1">
                    {latestPh}
                  </p>
                </div>
              </div>

              <div className="border border-gray-100 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs min-w-170">
                  <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Fecha y Hora</th>
                      <th className="px-4 py-3">Temp. Int. (1 / 2)</th>
                      <th className="px-4 py-3">Temp. Amb. (1 / 2)</th>
                      <th className="px-4 py-3">Hum. Int. (1 / 2)</th>
                      <th className="px-4 py-3">Hum. Amb. (1 / 2)</th>
                      <th className="px-4 py-3">pH</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {readings.map((r, i) => (
                      <tr key={i} className="hover:bg-gray-50/60">
                        <td className="px-4 py-2.5 font-mono text-gray-700 whitespace-nowrap">
                          {formatTelemetryTimestamp(r.timestamp)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-green-700 whitespace-nowrap">
                          {r.readings.internal_temperature_1 ??
                            r.readings.internal_temperature ??
                            '--'}{' '}
                          °C /{' '}
                          {r.readings.internal_temperature_2 ?? '--'} °C
                        </td>
                        <td className="px-4 py-2.5 text-blue-700 whitespace-nowrap">
                          {r.readings.ambient_temperature_1 ??
                            r.readings.ambient_temperature ??
                            '--'}{' '}
                          °C /{' '}
                          {r.readings.ambient_temperature_2 ?? '--'} °C
                        </td>
                        <td className="px-4 py-2.5 text-cyan-700 whitespace-nowrap">
                          {r.readings.internal_humidity_1 ??
                            r.readings.internal_humidity ??
                            r.readings.humidity ??
                            '--'}{' '}
                          % / {r.readings.internal_humidity_2 ?? '--'} %
                        </td>
                        <td className="px-4 py-2.5 text-teal-700 whitespace-nowrap">
                          {r.readings.ambient_humidity_1 ??
                            r.readings.ambient_humidity ??
                            '--'}{' '}
                          % / {r.readings.ambient_humidity_2 ?? '--'} %
                        </td>
                        <td className="px-4 py-2.5 text-purple-700 font-semibold whitespace-nowrap">
                          {r.readings.ph ?? '--'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};