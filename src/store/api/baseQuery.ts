import { fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { showSessionExpired } from '../slices/uiSlice';

const rawBaseQuery = fetchBaseQuery({
    baseUrl: 'https://twallet-md-api.suntrustng.com/trustwallet-admin/api/v1/',
    prepareHeaders: (headers) => {
        const userStr = sessionStorage.getItem("user");
        if (userStr) {
            const userData = JSON.parse(userStr);
            const token = userData.data?.token || userData.token;
            if (token) {
                console.log('Attaching Authorization header...');
                headers.set('Authorization', `Bearer ${token}`);
            } else {
                console.warn('User found in sessionStorage but NO TOKEN found.');
            }
        } else {
            console.log('No user found in sessionStorage.');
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
        console.error('--- API ERROR START ---');
        console.error('URL:', args);
        console.error('Error Object:', result.error);
        console.error('Status:', result.error.status);
        if ('data' in result.error) console.error('Error Data:', result.error.data);
        console.error('--- API ERROR END ---');
    }

    // Exhaustive 401/403 detection: handles status codes and varying payload structures in both error and data
    const errorData: any = result.error?.data;
    const bodyData: any = result.data;

    const isUnauthorized =
        result.error?.status === 401 ||
        result.error?.status === 403 ||
        (result.error as any)?.originalStatus === 401 ||
        (result.error as any)?.originalStatus === 403 ||
        (errorData && (
            errorData.statusCode === "401" ||
            errorData.statusCode === 401 ||
            errorData.statusCode === "403" ||
            errorData.statusCode === 403 ||
            errorData.status === 401 ||
            errorData.status === "401" ||
            errorData.code === "UNAUTHORIZED" ||
            errorData.code === "EXPIRED_TOKEN" ||
            errorData.message?.toLowerCase().includes("unauthorized") ||
            errorData.statusMessage?.toLowerCase().includes("unauthorized") ||
            errorData.statusMessage?.toLowerCase().includes("expired")
        )) ||
        (bodyData && (
            bodyData.statusCode === "401" ||
            bodyData.statusCode === 401 ||
            bodyData.statusCode === "403" ||
            bodyData.statusCode === 403 ||
            bodyData.status === 401 ||
            bodyData.status === "401" ||
            bodyData.code === "UNAUTHORIZED" ||
            bodyData.statusMessage?.toLowerCase().includes("unauthorized") ||
            bodyData.statusMessage?.toLowerCase().includes("expired") ||
            bodyData.sessionExpired === true
        ));

    if (isUnauthorized) {
        console.error('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
        console.error('!!! REAUTH TRIGGERED: 401/403 ERROR CLASSIFIED !!!');
        console.error('!!! IS UNAUTHORIZED: TRUE !!!');
        console.error('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
        console.warn('Detailed Error Info:', {
            errorStatus: result.error?.status,
            errorData,
            bodyData
        });

        // Ensure dispatch happens
        try {
            api.dispatch(showSessionExpired());
            console.log('Dispatch showSessionExpired() SUCCESSFUL');
        } catch (e) {
            console.error('Dispatch showSessionExpired() FAILED:', e);
        }

        // Window level fallback for debugging
        (window as any)._lastUnauthorizedError = result;
    } else if (result.error) {
        console.log('API Error detected but NOT classified as unauthorized/forbidden:', result.error);
    }

    return result;
};
