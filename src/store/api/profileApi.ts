import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { ProfileDetailsResponse } from '../../types/profile.types';

export const profileApi = createApi({
    reducerPath: 'profileApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        fetchProfileDetails: builder.query<ProfileDetailsResponse, void>({
            query: () => 'Profile/fetch-profile-details',
        }),
        fetchOrganizationKyc: builder.query<any, void>({
            query: () => 'Profile/fetch-organization-kyc',
        }),
        fetchIndustries: builder.query<any, void>({
            query: () => 'Profile/fetch-industries',
        }),
        fetchIndustryCategories: builder.query<any, string>({
            query: (industryId) => `Profile/fetch-industry-categories?IndustryId=${industryId}`,
        }),
        fetchBusinessTypes: builder.query<any, void>({
            query: () => 'Profile/fetch-business-types',
        }),
        fetchDocumentTypes: builder.query<any, void>({
            query: () => 'Profile/fetch-document-types',
        }),
        updateKycInfo: builder.mutation<any, any>({
            query: (body) => ({
                url: 'Profile/update-kyc-info',
                method: 'POST',
                body,
            }),
        }),
        updateDocument: builder.mutation<any, any>({
            query: (body) => ({
                url: 'Profile/update-document',
                method: 'POST',
                body,
            }),
        }),
    }),
});

export const {
    useFetchProfileDetailsQuery,
    useFetchOrganizationKycQuery,
    useFetchIndustriesQuery,
    useFetchIndustryCategoriesQuery,
    useFetchBusinessTypesQuery,
    useFetchDocumentTypesQuery,
    useUpdateKycInfoMutation,
    useUpdateDocumentMutation
} = profileApi;
