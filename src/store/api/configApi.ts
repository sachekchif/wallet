import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { OrganizationDetailsResponse, SwitchEnvironmentRequest, SwitchEnvironmentResponse } from '../../types/organization.types';

export const configApi = createApi({
    reducerPath: 'configApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        fetchOrganizationDetails: builder.query<OrganizationDetailsResponse, void>({
            query: () => 'Config/fetch-organization-details',
        }),
        switchEnvironment: builder.mutation<SwitchEnvironmentResponse, SwitchEnvironmentRequest>({
            query: (body) => ({
                url: 'Config/switch-environment',
                method: 'POST',
                body,
            }),
        }),
    }),
});

export const { useFetchOrganizationDetailsQuery, useSwitchEnvironmentMutation } = configApi;
