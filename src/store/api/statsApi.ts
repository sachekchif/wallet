import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { StatsResponse } from '../../types/stats.types';

export const statsApi = createApi({
    reducerPath: 'statsApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        getDashboardStats: builder.query<StatsResponse, void>({
            query: () => 'Stats/Fetch-dashboard-stats',
        }),
    }),
});

export const { useGetDashboardStatsQuery } = statsApi;
