// features/piles/components/PileHeaderFilters.tsx
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { getGreenhousesByClient } from '@/features/greenhouses/api/greenhouse.api';
import type { ClientBasic } from '@/features/greenhouses/types/greenhouse.types';
import { extractApiErrorMessage } from '../hooks/usePiles';

interface Props {
  selectedGreenhouseId: string;
  onSelectGreenhouse: (greenhouseId: string) => void;
}

export const PileHeaderFilters = ({
  selectedGreenhouseId,
  onSelectGreenhouse,
}: Props) => {
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [availableGreenhouses, setAvailableGreenhouses] = useState<any[]>([]);
  const [isLoadingGh, setIsLoadingGh] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);

  const {
    data: clients = [],
    isLoading: isLoadingClients,
    isError: isClientsError,
    error: clientsErrorObj,
  } = useQuery<ClientBasic[]>({
    queryKey: ['clients-basic'],
    queryFn: async () => {
      const { data } = await api.get('/clients/selector');
      return Array.isArray(data) ? data : data.items || [];
    },
  });

  useEffect(() => {
    setGhError(null);
    if (selectedClientId) {
      setIsLoadingGh(true);
      onSelectGreenhouse('');
      getGreenhousesByClient(selectedClientId)
        .then((items) => setAvailableGreenhouses(items || []))
        .catch((err) => {
          setAvailableGreenhouses([]);
          setGhError(
            extractApiErrorMessage(
              err,
              'No se pudieron cargar los invernaderos del cliente.',
            ),
          );
        })
        .finally(() => setIsLoadingGh(false));
    } else {
      setAvailableGreenhouses([]);
      onSelectGreenhouse('');
    }
  }, [selectedClientId]);

  return (
    <div className="space-y-2 w-full">
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
        <div className="w-full sm:w-64">
          <label
            htmlFor="client-header-filter"
            className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5"
          >
            Cliente
          </label>
          <div className="relative">
            <select
              id="client-header-filter"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              disabled={isLoadingClients}
              className="w-full appearance-none pl-4 pr-10 py-2.5 text-sm font-medium text-gray-800 bg-white border border-lime-200 rounded-xl shadow-sm outline-none transition-all duration-200 cursor-pointer focus:ring-2 focus:ring-lime-100"
            >
              <option value="" className="text-gray-400">
                {isLoadingClients
                  ? 'Cargando clientes...'
                  : 'Selecciona un cliente...'}
              </option>
              {clients.map((c: any) => {
                const id = c.id_client || c.id;
                return (
                  <option key={id} value={id} className="text-gray-800 py-1">
                    {c.name}
                  </option>
                );
              })}
            </select>

            <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-gray-400">
              <svg
                className="w-4 h-4 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="w-full sm:w-64">
          <label
            htmlFor="greenhouse-header-filter"
            className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5"
          >
            Invernadero
          </label>
          <div className="relative">
            <select
              id="greenhouse-header-filter"
              value={selectedGreenhouseId}
              onChange={(e) => onSelectGreenhouse(e.target.value)}
              disabled={!selectedClientId || isLoadingGh}
              className="w-full appearance-none pl-4 pr-10 py-2.5 text-sm font-medium text-gray-800 bg-white border border-lime-200 rounded-xl shadow-sm outline-none transition-all duration-200 cursor-pointer focus:ring-2 focus:ring-lime-100"
            >
              <option value="" className="text-gray-400">
                {!selectedClientId
                  ? 'Primero elige un cliente...'
                  : isLoadingGh
                    ? 'Cargando invernaderos...'
                    : availableGreenhouses.length === 0
                      ? 'Sin invernaderos'
                      : 'Selecciona un invernadero...'}
              </option>
              {availableGreenhouses.map((gh) => (
                <option
                  key={gh.id_greenhouse}
                  value={gh.id_greenhouse}
                  className="text-gray-800 py-1"
                >
                  {gh.name}
                </option>
              ))}
            </select>

            <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-gray-400">
              {isLoadingGh ? (
                <span className="w-3.5 h-3.5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg
                  className="w-4 h-4 transition-transform duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>
      </div>

      {(isClientsError || ghError) && (
        <p className="text-xs font-medium text-red-600">
          {ghError ||
            extractApiErrorMessage(
              clientsErrorObj,
              'No fue posible cargar la lista de clientes.',
            )}
        </p>
      )}
    </div>
  );
};