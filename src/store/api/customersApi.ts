import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { CreateCustomerRequest, FetchCustomerResponse, FetchCustomersResponse } from '../../types/customers.types';

export const customersApi = createApi({
    reducerPath: 'customersApi',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Customer'],
    endpoints: (builder) => ({
        fetchCustomers: builder.query<FetchCustomersResponse, { page?: number; pageSize?: number }>({
            query: (params) => {
                const queryParams = new URLSearchParams();
                if (params.page) queryParams.append('page', params.page.toString());
                if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
                const queryString = queryParams.toString();
                return `Customers/fetch-customers${queryString ? `?${queryString}` : ''}`;
            },
            providesTags: ['Customer'],
        }),
        fetchCustomer: builder.query<FetchCustomerResponse, string>({
            query: (customerId) => `Customers/fetch-customer?customerId=${customerId}`,
            providesTags: (_result, _error, id) => [{ type: 'Customer', id }],
        }),
        createCustomer: builder.mutation<any, CreateCustomerRequest>({
            query: (body) => ({
                url: 'Customers/create-customer',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Customer'],
        }),
    }),
});

export const { useFetchCustomersQuery, useFetchCustomerQuery, useCreateCustomerMutation } = customersApi;
