import { Cpu, Layers } from 'lucide-react';
import type { ActivePileSummary, SensorReadingItem } from '../types/monitoring.types';

interface ActivePileCardProps {
  pile: ActivePileSummary;
  latestReadings: SensorReadingItem[];
  isSelected: boolean;
  onToggleSelect: (pileId: string) => void;
}

export function ActivePileCard({
  pile,
  latestReadings,
  isSelected,
  onToggleSelect,
}: ActivePileCardProps) {
  // Conserva únicamente la lectura más reciente por metric_key para el resumen
  const latestByMetric = new Map<string, SensorReadingItem>();
  for (const reading of latestReadings) {
    if (!latestByMetric.has(reading.metric_key)) {
      latestByMetric.set(reading.metric_key, reading);
    }
  }
  const summaryMetrics = Array.from(latestByMetric.values()).slice(0, 4);

  const isActive =
    !pile.status ||
    ['activa', 'active'].includes(pile.status.trim().toLowerCase());

  return (
    <div
      onClick={() => onToggleSelect(pile.id_pile)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleSelect(pile.id_pile);
        }
      }}
      className={`group cursor-pointer rounded-2xl border bg-white/90 p-5 shadow-2xs transition-all duration-200 ${
        isSelected
          ? 'border-[#1d432e] ring-2 ring-[#1d432e]/20 shadow-md'
          : 'border-slate-200/90 hover:border-[#1d432e]/50 hover:bg-white hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isActive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            {pile.status || 'Activa'}
          </span>

          <h3 className="mt-2 truncate font-mono text-lg font-bold text-slate-900">
            {pile.code}
          </h3>

          <p className="truncate text-xs text-slate-500">
            {pile.name || 'Sin alias'}
            {pile.greenhouse_name ? ` · ${pile.greenhouse_name}` : ''}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            {pile.assigned_device_code && (
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 font-mono text-sky-700">
                <Cpu size={11} />
                {pile.assigned_device_code}
              </span>
            )}
            {pile.current_stage_name && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                <Layers size={11} />
                {pile.current_stage_name}
              </span>
            )}
          </div>
        </div>

        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            isSelected
              ? 'bg-[#1d432e] text-white'
              : 'bg-emerald-50 text-[#1d432e] group-hover:bg-[#1d432e] group-hover:text-white'
          }`}
        >
          {isSelected ? 'Seleccionada' : 'Ver pila'}
        </span>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        {summaryMetrics.length === 0 ? (
          <p className="text-xs text-slate-400">
            Sin lecturas recientes registradas para esta pila.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {summaryMetrics.map((m) => (
              <div
                key={m.metric_key}
                className="rounded-xl border border-slate-100 bg-slate-50/90 px-3 py-2"
              >
                <p className="truncate text-[11px] font-medium text-slate-500">
                  {m.variable_name}
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#1d432e]">
                  {m.value} {m.unit ?? ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}