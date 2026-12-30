import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Database,
  Flame,
  Home,
  Layers,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { api } from '@/lib/axios';
import pileBgImg from '@/assets/images/pile.png';
import type { ClientBasic } from '@/features/greenhouses/types/greenhouse.types';
import type { DeviceListItem } from '@/features/devices/types/device.types';
import type { PileListItem } from '@/features/piles/types/pile.types';
import {
  getActivePilesByGreenhouse,
  getBogotaDayUtcRange,
  type ActivePileItem,
} from '../api/monitoring.api';
import {
  MonitoringFiltersBar,
  type GreenhouseOption,
} from '../components/MonitoringFiltersBar';
import { MonitoringReadingsTable } from '../components/MonitoringReadingsTable';
import { PileSensorDiagram } from '../components/PileSensorDiagram';
import { useMonitoringReadings } from '../hooks/useMonitoringReadings';

interface MonitoringPageProps {
  thermalMapBackgroundUrl?: string;
}

export function MonitoringPage({
  thermalMapBackgroundUrl = pileBgImg,
}: MonitoringPageProps) {
  const [clients, setClients] = useState<ClientBasic[]>([]);
  const [greenhouses, setGreenhouses] = useState<GreenhouseOption[]>([]);
  const [greenhousePiles, setGreenhousePiles] = useState<PileListItem[]>([]);
  const [devices, setDevices] = useState<DeviceListItem[]>([]);

  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedGreenhouseId, setSelectedGreenhouseId] = useState<string>('');
  const [selectedPileId, setSelectedPileId] = useState<string>('');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [metricInput, setMetricInput] = useState<string>('');

  const [activePiles, setActivePiles] = useState<ActivePileItem[]>([]);
  const [isLoadingClients, setIsLoadingClients] = useState<boolean>(false);
  const [isLoadingGreenhouses, setIsLoadingGreenhouses] = useState<boolean>(false);
  const [showAllPiles, setShowAllPiles] = useState<boolean>(false);
  const [showFiltersBar, setShowFiltersBar] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(true);
  const [filterError, setFilterError] = useState<string | null>(null);

  const {
    items,
    totalItems,
    currentPage,
    pageSize,
    totalPages,
    filters,
    isLoading,
    errorMessage,
    updateFilters,
    handlePageChange,
    handlePageSizeChange,
    refresh,
  } = useMonitoringReadings(20);

  useEffect(() => {
    let active = true;
    setIsLoadingClients(true);
    api
      .get('/clients', { params: { limit: 100, offset: 0 } })
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.items ?? [];
        setClients(list);
      })
      .catch(() => {
        if (active) setClients([]);
      })
      .finally(() => {
        if (active) setIsLoadingClients(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoadingGreenhouses(true);
    setFilterError(null);
    api
      .get('/greenhouses', {
        params: {
          ...(selectedClientId ? { client_id: selectedClientId } : {}),
          limit: 100,
          offset: 0,
        },
      })
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.items ?? [];
        setGreenhouses(list);
      })
      .catch(() => {
        if (!active) return;
        setGreenhouses([]);
        setFilterError('No se pudieron cargar los invernaderos.');
      })
      .finally(() => {
        if (active) setIsLoadingGreenhouses(false);
      });
    return () => {
      active = false;
    };
  }, [selectedClientId]);

  useEffect(() => {
    let active = true;
    setSelectedPileId('');
    setSelectedDeviceId('');

    if (!selectedGreenhouseId) {
      setActivePiles([]);
      setGreenhousePiles([]);
      setDevices([]);
      return;
    }

    Promise.all([
      getActivePilesByGreenhouse(selectedGreenhouseId),
      api
        .get('/piles/', {
          params: { greenhouse_id: selectedGreenhouseId, limit: 100, offset: 0 },
        })
        .then(({ data }) => (Array.isArray(data) ? data : data?.items ?? [])),
      api
        .get('/devices', {
          params: { greenhouse_id: selectedGreenhouseId, limit: 100, offset: 0 },
        })
        .then(({ data }) => (Array.isArray(data) ? data : data?.items ?? []))
        .catch(() => []),
    ])
      .then(([actives, allPiles, devList]) => {
        if (!active) return;
        setActivePiles(actives);
        setGreenhousePiles(allPiles);
        setDevices(devList);
      })
      .catch(() => {
        if (!active) return;
        setActivePiles([]);
        setGreenhousePiles([]);
        setDevices([]);
      });

    return () => {
      active = false;
    };
  }, [selectedGreenhouseId]);

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      void refresh();
    }, 10000);
    return () => window.clearInterval(id);
  }, [isLive, refresh]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedGreenhouseId('');
    setSelectedPileId('');
    setSelectedDeviceId('');
    updateFilters({
      clientId: clientId || undefined,
      greenhouseId: undefined,
      pileId: undefined,
      deviceId: undefined,
      metricKey: metricInput.trim() || undefined,
      fromDate: filters.fromDate,
      toDate: filters.toDate,
    });
  };

  const handleGreenhouseChange = (greenhouseId: string) => {
    setSelectedGreenhouseId(greenhouseId);
    setSelectedPileId('');
    setSelectedDeviceId('');
    updateFilters({
      clientId: selectedClientId || undefined,
      greenhouseId: greenhouseId || undefined,
      pileId: undefined,
      deviceId: undefined,
      metricKey: metricInput.trim() || undefined,
      fromDate: filters.fromDate,
      toDate: filters.toDate,
    });
  };

  const handlePileChange = (pileId: string) => {
    setSelectedPileId(pileId);
    updateFilters({
      ...filters,
      pileId: pileId || undefined,
    });
  };

  const handleDeviceChange = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    updateFilters({
      ...filters,
      deviceId: deviceId || undefined,
    });
  };

  const handleMetricChange = (value: string) => {
    setMetricInput(value);
    updateFilters({
      ...filters,
      metricKey: value.trim() || undefined,
    });
  };

  const handleDateFilterChange = (dateYYYYMMDD: string) => {
    setSelectedDate(dateYYYYMMDD);
    if (!dateYYYYMMDD) {
      updateFilters({
        ...filters,
        fromDate: undefined,
        toDate: undefined,
      });
      return;
    }
    const { fromDate, toDate } = getBogotaDayUtcRange(dateYYYYMMDD);
    updateFilters({
      ...filters,
      fromDate,
      toDate,
    });
  };

  const handleReset = () => {
    setSelectedClientId('');
    setSelectedGreenhouseId('');
    setSelectedPileId('');
    setSelectedDeviceId('');
    setSelectedDate('');
    setMetricInput('');
    setActivePiles([]);
    setGreenhousePiles([]);
    setDevices([]);
    updateFilters({});
  };

  const readingsByPileId = useMemo(() => {
    const grouped = new Map<string, typeof items>();
    for (const row of items) {
      if (!row.pile_id) continue;
      const current = grouped.get(row.pile_id) ?? [];
      current.push(row);
      grouped.set(row.pile_id, current);
    }
    return grouped;
  }, [items]);

  const selectedPile = useMemo(
    () => activePiles.find((p) => p.id_pile === selectedPileId) ?? null,
    [activePiles, selectedPileId]
  );

  const diagramReadings = useMemo(() => {
    if (selectedPileId) {
      return readingsByPileId.get(selectedPileId) ?? [];
    }
    return items;
  }, [selectedPileId, readingsByPileId, items]);

  const connectedNodesCount = useMemo(() => {
    if (devices.length > 0) return devices.length;
    const codes = new Set<string>();
    for (const pile of activePiles) {
      if (pile.assigned_device_code) codes.add(pile.assigned_device_code);
    }
    return codes.size;
  }, [devices, activePiles]);

  const visiblePiles = showAllPiles ? activePiles : activePiles.slice(0, 6);

  return (
    <main className="min-h-screen w-full bg-[#f7f8f6] text-slate-900">
      <div className="mx-auto w-full max-w-[1440px] space-y-4 p-4 md:p-6">
        {/* Encabezado superior sin navbar lateral */}
        <header className="flex flex-col justify-between gap-3 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Monitoreo Ambiental
            </h1>
            <p className="text-xs text-slate-500">
              Supervisión de pilas, nodos y sensores en tiempo real
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-all duration-200 ${
                isLive
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700'
                  : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLive ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {isLive ? 'En vivo' : 'Pausado'}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-600">
              <Home size={12} className="text-slate-400" />
              {greenhouses.find((g) => g.id_greenhouse === selectedGreenhouseId)
                ?.name || 'Invernadero'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 active:scale-[0.98]"
            >
              <RotateCcw size={13} />
              Reiniciar
            </button>
            <button
              type="button"
              onClick={() => setIsLive((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 active:scale-[0.98]"
            >
              {isLive ? <Pause size={13} /> : <Play size={13} />}
              {isLive ? 'Pausar' : 'Reanudar'}
            </button>
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d432e] px-3.5 py-1.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#153222] active:scale-[0.98]"
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
              Actualizar
            </button>
          </div>
        </header>

        {/* Filtros de búsqueda: siempre montado para conservar el botón "Mostrar filtros" */}
        <MonitoringFiltersBar
          clients={clients}
          greenhouses={greenhouses}
          piles={greenhousePiles}
          devices={devices}
          selectedClientId={selectedClientId}
          selectedGreenhouseId={selectedGreenhouseId}
          selectedPileId={selectedPileId}
          selectedDeviceId={selectedDeviceId}
          metricInput={metricInput}
          isLoadingClients={isLoadingClients}
          isLoadingGreenhouses={isLoadingGreenhouses}
          hasContextSelected={Boolean(selectedGreenhouseId)}
          errorText={filterError}
          isOpen={showFiltersBar}
          onToggleOpen={() => setShowFiltersBar((prev) => !prev)}
          onClientChange={handleClientChange}
          onGreenhouseChange={handleGreenhouseChange}
          onPileChange={handlePileChange}
          onDeviceChange={handleDeviceChange}
          onMetricChange={handleMetricChange}
        />

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {/* 4 Tarjetas de resumen */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-slate-500">Pilas activas</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                {activePiles.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">En operación</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Layers size={16} />
            </span>
          </div>

          <div className="flex items-start justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-slate-500">Nodos ESP32</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                {connectedNodesCount}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Dispositivos IoT</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Cpu size={16} />
            </span>
          </div>

          <div className="flex items-start justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-slate-500">Últimas lecturas</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                {totalItems}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Registros filtrados</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <Database size={16} />
            </span>
          </div>

          <div className="flex items-start justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-slate-500">Etapa actual</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {selectedPile?.current_stage_name || 'Sin etapa'}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {selectedPile ? `Pila ${selectedPile.code}` : 'Sin pila seleccionada'}
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              <Flame size={16} />
            </span>
          </div>
        </div>

        {/* Sección central: Pilas activas + Mapa térmico y de sensores */}
<div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
  <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 md:p-5 lg:col-span-5">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold text-slate-900">
        Pilas activas ({activePiles.length})
      </h2>

      <div className="flex items-center gap-3 text-xs">
        {selectedPileId && (
          <button
            type="button"
            onClick={() => handlePileChange('')}
            className="cursor-pointer font-medium text-emerald-700 hover:underline"
          >
            Quitar filtro
          </button>
        )}

        {activePiles.length > 6 && (
          <button
            type="button"
            onClick={() => setShowAllPiles((prev) => !prev)}
            className="cursor-pointer font-medium text-slate-600 hover:text-slate-900 hover:underline"
          >
            {showAllPiles ? 'Ver menos' : 'Mostrar todo'}
          </button>
        )}
      </div>
    </div>

    {visiblePiles.length === 0 ? (
      <div className="flex flex-1 items-center justify-center py-10 text-center text-xs text-slate-400">
        {selectedGreenhouseId
          ? 'No hay pilas activas en este invernadero.'
          : 'Selecciona un invernadero para listar sus pilas.'}
      </div>
    ) : (
      <div className="flex-1 overflow-x-auto overflow-y-auto pr-1 lg:max-h-[460px]">
        <table className="w-full divide-y divide-slate-100 text-left text-xs">
          <thead className="sticky top-0 z-10 bg-white">
            <tr className="text-[11px] font-medium text-slate-500">
              <th className="py-2 pr-2">Pila</th>
              <th className="px-2 py-2">Descripción</th>
              <th className="px-2 py-2">Estado</th>
              <th className="py-2 pl-2 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visiblePiles.map((pile) => {
              const isSelected = selectedPileId === pile.id_pile;
              return (
                <tr
                  key={pile.id_pile}
                  onClick={() =>
                    handlePileChange(isSelected ? '' : pile.id_pile)
                  }
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-50/70'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-2.5 pr-2 align-top whitespace-nowrap">
                    <div className="font-mono font-semibold text-slate-900">
                      {pile.code}
                    </div>
                    {pile.assigned_device_code && (
                      <div className="text-[11px] text-slate-500">
                        Nodo {pile.assigned_device_code}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-2.5 align-top text-slate-700">
                    {pile.name || 'Pila'}
                  </td>
                  <td className="px-2 py-2.5 align-top whitespace-nowrap">
                    <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/70">
                      {pile.status || 'Activa'}
                    </span>
                  </td>
                  <td className="py-2.5 pl-2 text-right align-top whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                      {isSelected ? 'Viéndose' : 'Ver datos'}
                      <ArrowRight size={12} />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>

  <div className="h-full lg:col-span-7">
    <PileSensorDiagram
      pileCode={selectedPile?.code}
      pileName={selectedPile?.name}
      deviceCode={selectedPile?.assigned_device_code}
      readings={diagramReadings}
      activeMetricKey={metricInput.trim() || undefined}
      onSelectMetric={(key) => handleMetricChange(key)}
      backgroundImageUrl={thermalMapBackgroundUrl}
    />
  </div>
</div>


        {/* Tabla inferior de historial de lecturas */}
        <MonitoringReadingsTable
          items={items}
          filters={filters}
          selectedDate={selectedDate}
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          totalPages={totalPages}
          isLoading={isLoading}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onDateFilterChange={handleDateFilterChange}
          onClearFilters={handleReset}
        />
      </div>
    </main>
  );
}

export default MonitoringPage;
