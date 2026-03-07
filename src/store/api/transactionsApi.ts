import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { TransactionResponse } from '../../types/transactions.types';

export const transactionsApi = createApi({
    reducerPath: 'transactionsApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        getTransactions: builder.query<TransactionResponse, void>({
            query: () => 'Transactions/fetch-transactions',
        }),
    }),
});

export const { useGetTransactionsQuery } = transactionsApi;
