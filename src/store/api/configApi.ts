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
        updateOrganizationDetails: builder.mutation<any, { webhook: string; inflowEvent: boolean; outflowEvent: boolean }>({
            query: (body) => ({
                url: 'Config/update-organization-details',
                method: 'POST',
                body,
            }),
        }),
    }),
});

export const { useFetchOrganizationDetailsQuery, useSwitchEnvironmentMutation, useUpdateOrganizationDetailsMutation } = configApi;
