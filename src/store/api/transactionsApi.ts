import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { TransactionResponse } from '../../types/transactions.types';

export const transactionsApi = createApi({
    reducerPath: 'transactionsApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        getTransactions: builder.query<TransactionResponse, { customerId?: string; startDate?: string; endDate?: string } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params) {
                    if (params.customerId) searchParams.append('customerId', params.customerId);
                    if (params.startDate) searchParams.append('startDate', params.startDate);
                    if (params.endDate) searchParams.append('endDate', params.endDate);
                }
                const queryString = searchParams.toString();
                return `Transactions/fetch-transactions${queryString ? `?${queryString}` : ''}`;
            },
        }),
    }),
});

export const { useGetTransactionsQuery } = transactionsApi;
