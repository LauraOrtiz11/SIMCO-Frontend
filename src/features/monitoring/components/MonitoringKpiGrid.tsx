import { Layers, Cpu, Activity, Gauge } from 'lucide-react';
import type { SensorReadingItem } from '../types/monitoring.types';

interface MonitoringKpiGridProps {
  activePilesCount: number;
  totalPilesCount: number;
  devicesCount: number;
  totalReadingsCount: number;
  greenhouseName: string;
  latestReading: SensorReadingItem | null;
}

export function MonitoringKpiGrid({
  activePilesCount,
  totalPilesCount,
  devicesCount,
  totalReadingsCount,
  greenhouseName,
  latestReading,
}: MonitoringKpiGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pilas Activas
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Layers className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {activePilesCount}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {totalPilesCount} en {greenhouseName || 'invernadero'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Nodos ESP32
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
            <Cpu className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {devicesCount}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Dispositivos en el invernadero
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Lecturas Filtradas
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {totalReadingsCount}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Registros disponibles
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Última Medición
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Gauge className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 truncate text-xl font-bold text-emerald-700">
          {latestReading
            ? `${latestReading.value} ${latestReading.unit ?? ''}`
            : 'Sin datos'}
        </p>
        <p className="mt-1 truncate text-xs text-slate-400">
          {latestReading
            ? `${latestReading.variable_name} · ${latestReading.pile_code ?? '—'}`
            : 'Esperando lecturas'}
        </p>
      </div>
    </div>
  );
}
