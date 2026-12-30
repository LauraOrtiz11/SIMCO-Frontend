import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import type { ClientBasic } from '@/features/greenhouses/types/greenhouse.types';
import type { PileListItem } from '@/features/piles/types/pile.types';
import type { DeviceListItem } from '@/features/devices/types/device.types';

export interface GreenhouseOption {
  id_greenhouse: string;
  name: string;
}

interface MonitoringFiltersBarProps {
  clients: ClientBasic[];
  greenhouses: GreenhouseOption[];
  piles: PileListItem[];
  devices: DeviceListItem[];
  selectedClientId: string;
  selectedGreenhouseId: string;
  selectedPileId: string;
  selectedDeviceId: string;
  metricInput: string;
  isLoadingClients: boolean;
  isLoadingGreenhouses: boolean;
  hasContextSelected: boolean;
  errorText: string | null;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClientChange: (clientId: string) => void;
  onGreenhouseChange: (greenhouseId: string) => void;
  onPileChange: (pileId: string) => void;
  onDeviceChange: (deviceId: string) => void;
  onMetricChange: (metric: string) => void;
}

export function MonitoringFiltersBar({
  clients,
  greenhouses,
  piles,
  devices,
  selectedClientId,
  selectedGreenhouseId,
  selectedPileId,
  selectedDeviceId,
  metricInput,
  isLoadingClients,
  isLoadingGreenhouses,
  hasContextSelected,
  errorText,
  isOpen,
  onToggleOpen,
  onClientChange,
  onGreenhouseChange,
  onPileChange,
  onDeviceChange,
  onMetricChange,
}: MonitoringFiltersBarProps) {
  const inputBaseClass =
    'w-full rounded-xl border border-slate-200/80 bg-white/85 px-3 py-2 text-xs font-medium text-slate-800 outline-none transition-all duration-200 focus:border-[#1d432e] focus:bg-white disabled:bg-slate-100/70 disabled:text-slate-400';

  return (
    <section className="w-full rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-2xs transition-all duration-300 md:px-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-[#1d432e]" />
          <h2 className="text-xs font-bold text-slate-900">
            Filtros de búsqueda
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={isOpen}
          aria-controls="monitoring-filters-panel"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 active:scale-[0.98]"
        >
          <span>{isOpen ? 'Ocultar filtros' : 'Mostrar filtros'}</span>
          {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      <div
        id="monitoring-filters-panel"
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? 'mt-3 grid-rows-[1fr] opacity-100'
            : 'mt-0 grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="grid grid-cols-1 gap-3 pb-0.5 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label
                htmlFor="monitoring-client-select"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                Cliente
              </label>
              <select
                id="monitoring-client-select"
                value={selectedClientId}
                disabled={isLoadingClients}
                onChange={(e) => onClientChange(e.target.value)}
                className={inputBaseClass}
              >
                <option value="">
                  {isLoadingClients ? 'Cargando...' : 'Todos los clientes'}
                </option>
                {clients.map((client: any) => {
                  const id = client.id_client || client.id;
                  return (
                    <option key={id} value={id}>
                      {client.name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label
                htmlFor="monitoring-greenhouse-select"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                Invernadero
              </label>
              <select
                id="monitoring-greenhouse-select"
                value={selectedGreenhouseId}
                disabled={isLoadingGreenhouses}
                onChange={(e) => onGreenhouseChange(e.target.value)}
                className={inputBaseClass}
              >
                <option value="">
                  {isLoadingGreenhouses ? 'Cargando...' : 'Todos los invernaderos'}
                </option>
                {greenhouses.map((gh) => (
                  <option key={gh.id_greenhouse} value={gh.id_greenhouse}>
                    {gh.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="monitoring-pile-select"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                Pila
              </label>
              <select
                id="monitoring-pile-select"
                value={selectedPileId}
                disabled={!hasContextSelected && piles.length === 0}
                onChange={(e) => onPileChange(e.target.value)}
                className={inputBaseClass}
              >
                <option value="">Todas las pilas</option>
                {piles.map((pile) => (
                  <option key={pile.id_pile} value={pile.id_pile}>
                    {pile.code} {pile.name ? `· ${pile.name}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="monitoring-device-select"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                Dispositivo / Nodo
              </label>
              <select
                id="monitoring-device-select"
                value={selectedDeviceId}
                disabled={!hasContextSelected && devices.length === 0}
                onChange={(e) => onDeviceChange(e.target.value)}
                className={`${inputBaseClass} font-mono`}
              >
                <option value="">Todos los nodos</option>
                {devices.map((dev) => (
                  <option key={dev.id_device} value={dev.id_device}>
                    {dev.code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="monitoring-metric-input"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                Variable / Sensor
              </label>
              <input
                id="monitoring-metric-input"
                type="text"
                value={metricInput}
                onChange={(e) => onMetricChange(e.target.value)}
                placeholder="Ej. internal_temperature, ph"
                className={inputBaseClass}
              />
            </div>
          </div>

          {errorText && (
            <p role="alert" className="mt-2.5 text-xs font-medium text-red-600">
              {errorText}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
