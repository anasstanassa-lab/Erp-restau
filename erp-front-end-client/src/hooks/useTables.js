import { useQuery } from '@tanstack/react-query';
import { getPersistedAuthToken } from '@/api/axiosInstance';
import { tableService } from '@/api/tableService';
export const useTablesQuery = (options) => {
    const tokenOk = Boolean(getPersistedAuthToken());
    const extra = options?.enabled;
    const enabled = tokenOk && (extra === undefined ? true : extra);
    return useQuery({
        queryKey: ['tables'],
        queryFn: () => tableService.getTables(),
        enabled,
    });
};
