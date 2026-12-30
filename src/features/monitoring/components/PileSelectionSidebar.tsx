import type { PileListItem } from '@/features/piles/types/pile.types';
import type { SensorReadingItem } from '../types/monitoring.types';

interface PileSelectionSidebarProps {
  greenhouseName: string;
  selectedPile: PileListItem | null;
  spotlightMetrics: SensorReadingItem[];
  onClearSelection: () => void;
}

export function PileSelectionSidebar({
  greenhouseName,
  selectedPile,
  spotlightMetrics,
  onClearSelection,
}: PileSelectionSidebarProps) {
  return (
    <aside className="space-y-4 lg:col-span-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              {selectedPile ? 'Pila seleccionada' : 'Resumen del sector'}
            </span>
            <h3 className="mt-0.5 font-mono text-lg font-bold text-slate-900">
              {selectedPile
                ? selectedPile.code
                : greenhouseName || 'Invernadero'}
            </h3>
            <p className="text-xs text-slate-500">
              {selectedPile
                ? `${selectedPile.name || 'Sin alias'} · Estado: ${
                    selectedPile.status || 'Activa'
                  }`
                : 'Haz clic en una tarjeta de pila para aislar sus lecturas.'}
            </p>
          </div>

          {selectedPile && (
            <button
              type="button"
              onClick={onClearSelection}
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Quitar
            </button>
          )}
        </div>

        {selectedPile?.assigned_device_code && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
            <span className="font-medium text-slate-500">
              Dispositivo asignado
            </span>
            <span className="font-mono font-semibold text-blue-700">
              {selectedPile.assigned_device_code}
            </span>
          </div>
        )}

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Canales recientes
          </p>
          {spotlightMetrics.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-400">
              No hay mediciones recientes para mostrar en este detalle.
            </p>
          ) : (
            <div className="space-y-2">
              {spotlightMetrics.map((m) => (
                <div
                  key={m.metric_key}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {m.variable_name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-slate-400">
                      {m.metric_key}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-emerald-700">
                    {m.value} {m.unit ?? ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
