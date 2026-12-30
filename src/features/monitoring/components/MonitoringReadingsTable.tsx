import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { fetchAllReadingsForExport } from '../api/monitoring.api';
import type {
  ExportFormat,
  ExportScope,
  MonitoringFilters,
  SensorReadingItem,
} from '../types/monitoring.types';

interface MonitoringReadingsTableProps {
  items: SensorReadingItem[];
  filters: MonitoringFilters;
  selectedDate: string;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onDateFilterChange: (dateYYYYMMDD: string) => void;
  onClearFilters: () => void;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('es-CO', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function getReadingStatus(item: SensorReadingItem): {
  label: string;
  isAlert: boolean;
} {
  const key = item.metric_key.toLowerCase();
  const val = Number(item.value);
  if (key.includes('temperature') && !Number.isNaN(val) && val > 50) {
    return { label: 'Alto', isAlert: true };
  }
  return { label: 'Normal', isAlert: false };
}

function mapTableColumns(row: SensorReadingItem) {
  return {
    'Fecha y hora': formatTimestamp(row.recorded_at),
    Sensor_Variable: row.sensor_name || row.variable_name,
    Valor: row.value,
    Pila: row.pile_code ?? '—',
    Dispositivo: row.device_code ?? '—',
    Invernadero: row.greenhouse_name ?? '—',
    Unidad: row.unit ?? '—',
    Estado: getReadingStatus(row).label,
  };
}

function mapAllFields(row: SensorReadingItem) {
  return {
    reading_id: row.reading_id ?? '',
    recorded_at_iso: row.recorded_at,
    fecha_hora_bogota: formatTimestamp(row.recorded_at),
    sensor_name: row.sensor_name ?? '',
    sensor_code: row.sensor_code ?? '',
    metric_key: row.metric_key,
    variable_name: row.variable_name,
    value: row.value,
    unit: row.unit ?? '',
    estado: getReadingStatus(row).label,
    pile_id: row.pile_id ?? '',
    pile_code: row.pile_code ?? '',
    device_id: row.device_id ?? '',
    device_code: row.device_code ?? '',
    greenhouse_id: row.greenhouse_id ?? '',
    greenhouse_name: row.greenhouse_name ?? '',
    sensor_id: row.sensor_id ?? '',
  };
}

function downloadCsv(rows: Record<string, unknown>[], filename: string): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet, { FS: ';' });
  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildPaginationTokens(
  currentPage: number,
  totalPages: number
): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: PageToken[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) tokens.push('ellipsis-left');
  for (let p = start; p <= end; p += 1) tokens.push(p);
  if (end < totalPages - 1) tokens.push('ellipsis-right');

  tokens.push(totalPages);
  return tokens;
}

export function MonitoringReadingsTable({
  items,
  filters,
  selectedDate,
  currentPage,
  pageSize,
  totalItems,
  totalPages,
  isLoading,
  onPageChange,
  onPageSizeChange,
  onDateFilterChange,
  onClearFilters,
}: MonitoringReadingsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariable, setSelectedVariable] = useState('');
  const [jumpPageInput, setJumpPageInput] = useState(String(currentPage));
  const [exportScope, setExportScope] = useState<ExportScope>('table_columns');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('xlsx');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const safeTotalPages = Math.max(1, totalPages);

  useEffect(() => {
    setJumpPageInput(String(currentPage));
  }, [currentPage]);

  const variableOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (!map.has(item.metric_key)) {
        map.set(item.metric_key, item.sensor_name || item.variable_name);
      }
    }
    return Array.from(map.entries());
  }, [items]);

  const matchesLocalFilters = (item: SensorReadingItem): boolean => {
    if (selectedVariable && item.metric_key !== selectedVariable) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        (item.sensor_name ?? '').toLowerCase().includes(q) ||
        (item.sensor_code ?? '').toLowerCase().includes(q) ||
        item.variable_name.toLowerCase().includes(q) ||
        item.metric_key.toLowerCase().includes(q) ||
        (item.pile_code ?? '').toLowerCase().includes(q) ||
        (item.device_code ?? '').toLowerCase().includes(q) ||
        (item.greenhouse_name ?? '').toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  };

  const filteredItems = useMemo(
    () => items.filter(matchesLocalFilters),
    [items, searchQuery, selectedVariable]
  );

  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const allRows = await fetchAllReadingsForExport(filters);
      const rowsToExport = allRows.filter(matchesLocalFilters);
      const mapped =
        exportScope === 'all_fields'
          ? rowsToExport.map(mapAllFields)
          : rowsToExport.map(mapTableColumns);

      const safeRows =
        mapped.length > 0
          ? mapped
          : [{ Mensaje: 'Sin registros para los filtros seleccionados' }];

      const baseName = `lecturas-simco-${
        exportScope === 'all_fields' ? 'completo' : 'columnas_tabla'
      }${selectedDate ? `-${selectedDate}` : ''}`;

      if (exportFormat === 'csv') {
        downloadCsv(safeRows, `${baseName}.csv`);
      } else {
        const worksheet = XLSX.utils.json_to_sheet(safeRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Lecturas_SIMCO');
        XLSX.writeFile(workbook, `${baseName}.xlsx`);
      }
    } catch {
      setExportError('No se pudo exportar el archivo. Intenta nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(jumpPageInput);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(Math.max(1, Math.trunc(parsed)), safeTotalPages);
    onPageChange(clamped);
  };

  const startRecord = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalItems);

  const paginationTokens = useMemo(
    () => buildPaginationTokens(currentPage, safeTotalPages),
    [currentPage, safeTotalPages]
  );

  return (
    <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs md:p-5">
      <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <h2 className="text-base font-bold text-slate-900">
          Historial de lecturas en tiempo real
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={13}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar en lecturas..."
              className="w-44 rounded-lg border border-slate-200 bg-white py-1.5 pr-2.5 pl-8 text-xs text-slate-700 outline-none focus:border-emerald-700 sm:w-52"
            />
          </div>

          <select
            value={selectedVariable}
            onChange={(e) => setSelectedVariable(e.target.value)}
            aria-label="Filtrar por variable"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-700"
          >
            <option value="">Todas las variables</option>
            {variableOptions.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateFilterChange(e.target.value)}
            aria-label="Filtrar por fecha"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-700"
          />

          <select
            value={exportScope}
            onChange={(e) => setExportScope(e.target.value as ExportScope)}
            aria-label="Alcance de exportación"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-700"
          >
            <option value="table_columns">Columnas tabla (todos)</option>
            <option value="all_fields">Todos los campos (todos)</option>
          </select>

          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
            aria-label="Formato de exportación"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-700"
          >
            <option value="xlsx">Excel (.xlsx)</option>
            <option value="csv">CSV (.csv)</option>
          </select>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => void handleExport()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={12} />
            {isExporting ? 'Exportando...' : 'Exportar'}
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedVariable('');
              setExportError(null);
              onClearFilters();
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <SlidersHorizontal size={12} />
            Limpiar filtros
          </button>
        </div>
      </div>

      {exportError && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {exportError}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200/80 text-left text-xs">
          <thead>
            <tr className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-3 py-2.5">Fecha y hora</th>
              <th className="px-3 py-2.5">Sensor / Variable</th>
              <th className="px-3 py-2.5">Valor</th>
              <th className="px-3 py-2.5">Pila</th>
              <th className="px-3 py-2.5">Dispositivo</th>
              <th className="px-3 py-2.5">Invernadero</th>
              <th className="px-3 py-2.5">Unidad</th>
              <th className="px-3 py-2.5">Estado</th>
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-slate-100 text-slate-700 transition-opacity duration-150 ${
              isLoading && items.length > 0 ? 'opacity-60' : 'opacity-100'
            }`}
          >
            {isLoading && items.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  Cargando lecturas...
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  No se encontraron lecturas ambientales para los filtros seleccionados.
                </td>
              </tr>
            ) : (
              filteredItems.map((item, idx) => {
                const status = getReadingStatus(item);
                const displayLabel = item.sensor_name || item.variable_name;
                return (
                  <tr
                    key={`${item.reading_id ?? 'row'}-${item.metric_key}-${idx}`}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-3 py-3 text-slate-500 tabular-nums">
                      {formatTimestamp(item.recorded_at)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-slate-800">
                        {displayLabel}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        {item.sensor_code
                          ? `${item.sensor_code} · `
                          : 'Sin sensor en BD · '}
                        {item.metric_key}
                      </div>
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-3 font-mono font-bold tabular-nums ${
                        status.isAlert ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {item.value}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {item.pile_code ? (
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                          {item.pile_code}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] text-slate-500">
                      {item.device_code ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                      {item.greenhouse_name ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-500">
                      {item.unit ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          status.isAlert
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-center justify-between gap-3 pt-2 text-xs text-slate-400 xl:flex-row">
        <div className="flex flex-wrap items-center gap-2 tabular-nums">
          <span>
            Mostrando{' '}
            <span className="font-semibold text-slate-600">{startRecord}</span> a{' '}
            <span className="font-semibold text-slate-600">{endRecord}</span> de{' '}
            <span className="font-semibold text-slate-600">{totalItems}</span>{' '}
            registros (Pág.{' '}
            <span className="font-semibold text-slate-600">{currentPage}</span> de{' '}
            <span className="font-semibold text-slate-600">{safeTotalPages}</span>)
          </span>

          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Registros por página"
            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600 outline-none focus:border-emerald-700"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} / pág
              </option>
            ))}
          </select>

          <form onSubmit={handleJumpPage} className="inline-flex items-center gap-1">
            <label htmlFor="jump-page-input" className="text-[11px] text-slate-500">
              Ir a:
            </label>
            <input
              id="jump-page-input"
              type="number"
              min={1}
              max={safeTotalPages}
              value={jumpPageInput}
              onChange={(e) => setJumpPageInput(e.target.value)}
              className="w-14 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700 outline-none focus:border-emerald-700 tabular-nums"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              Ir
            </button>
          </form>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1 || isLoading}
            onClick={() => onPageChange(1)}
            aria-label="Primera página"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsLeft size={14} />
          </button>

          <button
            type="button"
            disabled={currentPage <= 1 || isLoading}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Página anterior"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={14} />
          </button>

          {paginationTokens.map((token, idx) =>
            typeof token === 'number' ? (
              <button
                key={token}
                type="button"
                disabled={isLoading}
                onClick={() => onPageChange(token)}
                className={`h-7 min-w-[28px] cursor-pointer rounded-md px-2 text-xs font-semibold transition ${
                  currentPage === token
                    ? 'bg-[#1d432e] text-white'
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {token}
              </button>
            ) : (
              <span
                key={`${token}-${idx}`}
                className="px-1.5 text-xs text-slate-400 select-none"
              >
                …
              </span>
            )
          )}

          <button
            type="button"
            disabled={currentPage >= safeTotalPages || isLoading}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Página siguiente"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={14} />
          </button>

          <button
            type="button"
            disabled={currentPage >= safeTotalPages || isLoading}
            onClick={() => onPageChange(safeTotalPages)}
            aria-label="Última página"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
