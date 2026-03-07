import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import {
    RegisterRequest,
    RegisterResponse,
    ValidateOtpRequest,
    ValidateOtpResponse,
    FinalOnboardingRequest,
    FinalOnboardingResponse,
    LoginRequest,
    LoginResponse,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
    VerifyLoginOtpRequest,
    VerifyLoginOtpResponse
} from '../../types/auth.types';

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        register: builder.mutation<RegisterResponse, RegisterRequest>({
            query: (body) => ({
                url: 'Auth/register',
                method: 'POST',
                body,
            }),
        }),
        validateOtp: builder.mutation<ValidateOtpResponse, ValidateOtpRequest>({
            query: (body) => ({
                url: 'Auth/validate-otp',
                method: 'POST',
                body,
            }),
        }),
        finalOnboarding: builder.mutation<FinalOnboardingResponse, FinalOnboardingRequest>({
            query: (body) => ({
                url: 'Auth/final-onboarding',
                method: 'POST',
                body,
            }),
        }),
        login: builder.mutation<LoginResponse, LoginRequest>({
            query: (body) => ({
                url: 'Auth/login',
                method: 'POST',
                body,
            }),
        }),
        forgotPassword: builder.mutation<ForgotPasswordResponse, ForgotPasswordRequest>({
            query: (body) => ({
                url: 'Auth/forgot-password',
                method: 'POST',
                body,
            }),
        }),
        resetPassword: builder.mutation<ResetPasswordResponse, ResetPasswordRequest>({
            query: (body) => ({
                url: 'Auth/reset-password',
                method: 'POST',
                body,
            }),
        }),
        verifyLoginOtp: builder.mutation<VerifyLoginOtpResponse, VerifyLoginOtpRequest>({
            query: (body) => ({
                url: 'Auth/two-factor-auth',
                method: 'POST',
                body,
            }),
        }),
    }),
});

export const {
    useRegisterMutation,
    useValidateOtpMutation,
    useFinalOnboardingMutation,
    useLoginMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
    useVerifyLoginOtpMutation
} = authApi;
