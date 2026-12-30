import { useMemo } from 'react';
import {
  Activity,
  Droplets,
  FlaskConical,
  Home,
  Sun,
  Thermometer,
} from 'lucide-react';
import pileBgImg from '@/assets/images/pile.png';
import type { SensorReadingItem } from '../types/monitoring.types';

interface PileSensorDiagramProps {
  pileCode?: string | null;
  pileName?: string | null;
  deviceCode?: string | null;
  readings: SensorReadingItem[];
  activeMetricKey?: string;
  onSelectMetric?: (metricKey: string) => void;
  backgroundImageUrl?: string;
}

interface CalloutConfig {
  id: string;
  label: string;
  metricKeys: string[];
  badgePosClass: string;
  anchorLeftPct: number;
  anchorTopPct: number;
  icon: 'sun' | 'home' | 'thermometer' | 'droplets' | 'flask';
  iconColorClass: string;
  defaultUnit: string;
}

const CALLOUTS: CalloutConfig[] = [
  {
    id: 'amb-ext',
    label: 'Amb. Ext.',
    metricKeys: [
      'ambient_temperature_ext',
      'external_temperature',
      'ambient_temperature_1',
    ],
    badgePosClass: 'top-[10%] left-[4%] md:left-[5%]',
    anchorLeftPct: 24,
    anchorTopPct: 33,
    icon: 'sun',
    iconColorClass: 'text-sky-600',
    defaultUnit: '°C',
  },
  {
    id: 'amb-inv',
    label: 'Amb. Inv.',
    metricKeys: [
      'ambient_temperature',
      'ambient_temperature_2',
      'greenhouse_temperature',
    ],
    badgePosClass: 'top-[14%] right-[3%] md:right-[4%]',
    anchorLeftPct: 71,
    anchorTopPct: 44,
    icon: 'home',
    iconColorClass: 'text-emerald-700',
    defaultUnit: '°C',
  },
  {
    id: 'temp-int-1',
    label: 'Temp. Int 1',
    metricKeys: ['internal_temperature_1', 'internal_temperature'],
    badgePosClass: 'top-[44%] left-[4%] md:left-[12%] lg:left-[18%]',
    anchorLeftPct: 40,
    anchorTopPct: 56,
    icon: 'thermometer',
    iconColorClass: 'text-red-600',
    defaultUnit: '°C',
  },
  {
    id: 'temp-int-2',
    label: 'Temp. Int 2',
    metricKeys: ['internal_temperature_2'],
    badgePosClass: 'top-[48%] right-[4%] md:right-[10%] lg:right-[14%]',
    anchorLeftPct: 60,
    anchorTopPct: 59,
    icon: 'thermometer',
    iconColorClass: 'text-red-600',
    defaultUnit: '°C',
  },
  {
    id: 'hum-int-1',
    label: 'Hum. Int 1',
    metricKeys: ['internal_humidity_1', 'internal_humidity', 'humidity'],
    badgePosClass: 'bottom-[12%] left-[4%] md:left-[5%]',
    anchorLeftPct: 35,
    anchorTopPct: 78,
    icon: 'droplets',
    iconColorClass: 'text-sky-600',
    defaultUnit: '%',
  },
  {
    id: 'hum-int-2',
    label: 'Hum. Int 2',
    metricKeys: ['internal_humidity_2'],
    badgePosClass: 'bottom-[12%] right-[3%] md:right-[4%]',
    anchorLeftPct: 68,
    anchorTopPct: 79,
    icon: 'droplets',
    iconColorClass: 'text-sky-600',
    defaultUnit: '%',
  },
  {
    id: 'ph-pila',
    label: 'pH Pila',
    metricKeys: ['ph', 'ph_1'],
    badgePosClass: 'bottom-[10%] left-1/2 -translate-x-1/2',
    anchorLeftPct: 52,
    anchorTopPct: 81,
    icon: 'flask',
    iconColorClass: 'text-slate-700',
    defaultUnit: 'pH',
  },
];

function getHeatColorStop(temp: number | null): {
  core: string;
  mid: string;
  outer: string;
  textClass: string;
} {
  if (temp === null || Number.isNaN(temp)) {
    return {
      core: '#0ea5e9',
      mid: '#22c55e',
      outer: '#0ea5e9',
      textClass: 'text-slate-900',
    };
  }
  if (temp > 60) {
    return {
      core: '#dc2626',
      mid: '#ea580c',
      outer: '#f59e0b',
      textClass: 'text-red-600',
    };
  }
  if (temp >= 50) {
    return {
      core: '#f97316',
      mid: '#eab308',
      outer: '#84cc16',
      textClass: 'text-orange-600',
    };
  }
  if (temp >= 40) {
    return {
      core: '#84cc16',
      mid: '#22c55e',
      outer: '#0ea5e9',
      textClass: 'text-emerald-700',
    };
  }
  return {
    core: '#0ea5e9',
    mid: '#38bdf8',
    outer: '#22c55e',
    textClass: 'text-sky-700',
  };
}

function renderCalloutIcon(icon: CalloutConfig['icon'], className: string) {
  switch (icon) {
    case 'sun':
      return <Sun className={className} size={14} />;
    case 'home':
      return <Home className={className} size={14} />;
    case 'thermometer':
      return <Thermometer className={className} size={14} />;
    case 'droplets':
      return <Droplets className={className} size={14} />;
    case 'flask':
      return <FlaskConical className={className} size={14} />;
  }
}

export function PileSensorDiagram({
  pileCode,
  pileName,
  deviceCode,
  readings,
  activeMetricKey,
  onSelectMetric,
  backgroundImageUrl = pileBgImg,
}: PileSensorDiagramProps) {
  const latestByKey = useMemo(() => {
    const map = new Map<string, SensorReadingItem>();
    for (const item of readings) {
      if (!map.has(item.metric_key)) {
        map.set(item.metric_key, item);
      }
    }
    return map;
  }, [readings]);

  const resolvedCallouts = useMemo(() => {
    return CALLOUTS.map((slot) => {
      const matchedKey = slot.metricKeys.find((k) => latestByKey.has(k));
      const reading = matchedKey ? latestByKey.get(matchedKey) : undefined;
      return {
        ...slot,
        resolvedMetricKey: matchedKey ?? slot.metricKeys[0],
        reading,
      };
    });
  }, [latestByKey]);

  const tempLeft = useMemo(() => {
    const r =
      latestByKey.get('internal_temperature_1') ??
      latestByKey.get('internal_temperature');
    return r && typeof r.value === 'number' && !Number.isNaN(r.value)
      ? r.value
      : null;
  }, [latestByKey]);

  const tempRight = useMemo(() => {
    const r = latestByKey.get('internal_temperature_2') ?? latestByKey.get('internal_temperature_1');
    return r && typeof r.value === 'number' && !Number.isNaN(r.value)
      ? r.value
      : tempLeft;
  }, [latestByKey, tempLeft]);

  const peakTemp = useMemo(() => {
    const vals = [tempLeft, tempRight].filter((v): v is number => v !== null);
    return vals.length > 0 ? Math.max(...vals) : null;
  }, [tempLeft, tempRight]);

  const leftHeat = useMemo(() => getHeatColorStop(tempLeft), [tempLeft]);
  const rightHeat = useMemo(() => getHeatColorStop(tempRight), [tempRight]);
  const coreHeat = useMemo(() => getHeatColorStop(peakTemp), [peakTemp]);

  return (
    <div className="flex h-full w-full flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs md:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-emerald-700" />
          <h3 className="text-sm font-bold text-slate-900 md:text-base">
            Mapa térmico y de sensores
            {pileCode ? ` · ${pileCode}` : ''}
          </h3>
          {pileName && (
            <span className="text-xs text-slate-500">({pileName})</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {deviceCode && (
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
              {deviceCode}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Vista en Tiempo Real
          </span>
          {activeMetricKey && onSelectMetric && (
            <button
              type="button"
              onClick={() => onSelectMetric('')}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Limpiar ({activeMetricKey})
            </button>
          )}
        </div>
      </div>

      {/* Leyenda térmica */}
      <div className="mb-2.5 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[11px] text-slate-600">
        <span className="font-semibold text-slate-700">Temperatura (°C)</span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          &lt;40
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-500" />
          40–50
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          50–60
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
          &gt;60
        </span>
      </div>

      {/* Contenedor del mapa */}
      <div className="relative h-60 w-full flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 sm:h-80 md:min-h-[360px]">
        <img
          src={backgroundImageUrl}
          alt="Invernadero y pila de compostaje"
          className="h-full w-full object-cover object-center select-none"
        />

        {/* Mapa de calor dinámico por temperatura interna */}
        <svg
          viewBox="0 0 1000 500"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
          style={{ opacity: peakTemp === null ? 0.45 : 0.8 }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="heatCore" cx="50%" cy="66%" r="36%">
              <stop offset="0%" stopColor={coreHeat.core} stopOpacity="0.88" />
              <stop offset="50%" stopColor={coreHeat.mid} stopOpacity="0.58" />
              <stop offset="100%" stopColor={coreHeat.outer} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heatLeft" cx="38%" cy="68%" r="28%">
              <stop offset="0%" stopColor={leftHeat.core} stopOpacity="0.72" />
              <stop offset="65%" stopColor={leftHeat.mid} stopOpacity="0.32" />
              <stop offset="100%" stopColor={leftHeat.outer} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heatRight" cx="62%" cy="68%" r="28%">
              <stop offset="0%" stopColor={rightHeat.core} stopOpacity="0.72" />
              <stop offset="65%" stopColor={rightHeat.mid} stopOpacity="0.32" />
              <stop offset="100%" stopColor={rightHeat.outer} stopOpacity="0" />
            </radialGradient>
            <clipPath id="pileClip">
              <path d="M 225 465 Q 375 225 505 220 Q 635 225 785 465 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#pileClip)">
            <rect x="0" y="0" width="1000" height="500" fill="url(#heatCore)" />
            <rect x="0" y="0" width="1000" height="500" fill="url(#heatLeft)" />
            <rect x="0" y="0" width="1000" height="500" fill="url(#heatRight)" />
          </g>
        </svg>

        {/* Líneas conectoras y tarjetas flotantes en tablet/escritorio (sm+) */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
          aria-hidden="true"
        >
          {resolvedCallouts.map((slot) => {
            const startX =
              slot.id === 'amb-ext' || slot.id === 'hum-int-1'
                ? 17
                : slot.id === 'amb-inv' || slot.id === 'hum-int-2'
                  ? 83
                  : slot.id === 'temp-int-1'
                    ? 32
                    : slot.id === 'temp-int-2'
                      ? 69
                      : 50;
            const startY =
              slot.id === 'amb-ext'
                ? 18
                : slot.id === 'amb-inv'
                  ? 22
                  : slot.id === 'temp-int-1'
                    ? 50
                    : slot.id === 'temp-int-2'
                      ? 54
                      : slot.id === 'ph-pila'
                        ? 85
                        : 82;

            return (
              <g key={`line-${slot.id}`}>
                <line
                  x1={startX}
                  y1={startY}
                  x2={slot.anchorLeftPct}
                  y2={slot.anchorTopPct}
                  stroke="#ffffff"
                  strokeWidth="0.45"
                  strokeOpacity="0.9"
                />
                <circle
                  cx={slot.anchorLeftPct}
                  cy={slot.anchorTopPct}
                  r="1"
                  fill="#0f172a"
                  stroke="#ffffff"
                  strokeWidth="0.4"
                />
              </g>
            );
          })}
        </svg>

        <div className="hidden sm:block">
          {resolvedCallouts.map((slot) => {
            const isFiltered = activeMetricKey === slot.resolvedMetricKey;
            const isTemp = slot.id.startsWith('temp-int');
            const numericVal = slot.reading ? Number(slot.reading.value) : null;
            const tempStyle = isTemp ? getHeatColorStop(numericVal) : null;
            const displayValue = slot.reading
              ? `${slot.reading.value} ${slot.reading.unit ?? slot.defaultUnit}`
              : 'Sin lectura';

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => onSelectMetric?.(slot.resolvedMetricKey)}
                className={`absolute flex cursor-pointer items-center gap-2 rounded-xl border bg-white/95 px-2.5 py-1.5 text-left shadow-md backdrop-blur-2xs transition hover:scale-105 ${
                  slot.badgePosClass
                } ${
                  isFiltered
                    ? 'border-emerald-600 ring-2 ring-emerald-300'
                    : 'border-white/90'
                }`}
              >
                {renderCalloutIcon(slot.icon, `shrink-0 ${slot.iconColorClass}`)}
                <div className="leading-tight">
                  <p className="text-[10px] font-medium text-slate-500">
                    {slot.label}
                  </p>
                  <p
                    className={`font-mono text-xs font-bold tabular-nums ${
                      tempStyle ? tempStyle.textClass : 'text-slate-900'
                    }`}
                  >
                    {displayValue}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cuadrícula responsive de sensores para móvil (< sm) */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
        {resolvedCallouts.map((slot) => {
          const isFiltered = activeMetricKey === slot.resolvedMetricKey;
          const isTemp = slot.id.startsWith('temp-int');
          const numericVal = slot.reading ? Number(slot.reading.value) : null;
          const tempStyle = isTemp ? getHeatColorStop(numericVal) : null;
          const displayValue = slot.reading
            ? `${slot.reading.value} ${slot.reading.unit ?? slot.defaultUnit}`
            : 'Sin lectura';

          return (
            <button
              key={`mob-${slot.id}`}
              type="button"
              onClick={() => onSelectMetric?.(slot.resolvedMetricKey)}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                isFiltered
                  ? 'border-emerald-600 bg-emerald-50'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              {renderCalloutIcon(slot.icon, `shrink-0 ${slot.iconColorClass}`)}
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[10px] font-medium text-slate-500">
                  {slot.label}
                </p>
                <p
                  className={`truncate font-mono text-xs font-bold tabular-nums ${
                    tempStyle ? tempStyle.textClass : 'text-slate-900'
                  }`}
                >
                  {displayValue}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
