import { fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { showSessionExpired } from '../slices/uiSlice';

const rawBaseQuery = fetchBaseQuery({
    baseUrl: 'https://openapi.suntrustng.com/trustwallet-admin/api/v1/',
    prepareHeaders: (headers) => {
        const userStr = sessionStorage.getItem("user");
        if (userStr) {
            const userData = JSON.parse(userStr);
            const token = userData.data?.token || userData.token;
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
        }
        return headers;
    },
});

export const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);

    if (result.error) {
        console.error('API Error Detected:', {
            status: result.error.status,
            error: (result.error as any).error,
            originalStatus: (result.error as any).originalStatus,
            data: result.error.data
        });
    }

    // Robust 401 detection: handles standard RTK Query errors, 
    // parsing errors with original status, and potentially CORS-blocked 401s
    const isUnauthorized =
        result.error?.status === 401 ||
        (result.error as any)?.originalStatus === 401 ||
        String((result.error as any)?.status).includes('401') ||
        String((result.error as any)?.error).includes('401') ||
        ((result.error as any)?.data && (
            (result.error as any).data.statusCode === "401" ||
            String((result.error as any).data.statusMessage).toLowerCase().includes('unauthorized') ||
            String((result.error as any).data.message).toLowerCase().includes('unauthorized')
        )) ||
        // AGGRESSIVE FALLBACK: If it's a FETCH_ERROR, it might be a 401 blocked by CORS.
        result.error?.status === 'FETCH_ERROR';

    if (isUnauthorized) {
        console.warn('CLASSIFIED AS UNAUTHORIZED: Triggering session expired modal...');
        api.dispatch(showSessionExpired());
    } else if (result.error) {
        console.log('Error detected but NOT classified as unauthorized.');
    }

    return result;
};
