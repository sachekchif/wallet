// src/types/auth.types.ts

export interface RegisterRequest {
    organizationName: string;
    email: string;
}

export interface RegisterResponse {
    statusCode: string;
    statusMessage: string;
}

export interface ValidateOtpRequest {
    email: string;
    otp: string;
}

export interface ValidateOtpResponse {
    statusCode: string;
    statusMessage: string;
    data: {
        continuationId: string;
    };
}

export interface FinalOnboardingRequest {
    continuationId: string;
    fullName: string;
    password: string;
}

export interface FinalOnboardingResponse {
    id: string;
    email: string;
    token?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface Permissions {
    canEditProfile: boolean;
    canToggleEnv: boolean;
    canSeeBalance: boolean;
    canTransferFunds: boolean;
    canEditCustomerInfo: boolean;
}

export interface UserRoleInfo {
    roleName: string;
    permissions: Permissions[];
}

export interface LoginResponse {
    statusCode: string;
    statusMessage: string;
    data?: {
        continuationId?: string;
        userInfo?: {
            fullName: string;
            email: string;
        };
        userRoleInfo?: UserRoleInfo;
        token?: string;
        organization?: string;
        currentEnvironment?: string;
    };
}

export interface VerifyLoginOtpRequest {
    email: string;
    continuationId: string;
    otp: string;
}

export interface VerifyLoginOtpResponse {
    statusCode: string;
    statusMessage: string;
    data: {
        userInfo: {
            fullName: string;
            email: string;
        };
        userRoleInfo: UserRoleInfo;
        token: string;
        organization: string;
        currentEnvironment: string;
    };
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ForgotPasswordResponse {
    statusCode: string;
    statusMessage: string;
}

export interface ResetPasswordRequest {
    email: string;
    otp: string;
    newPassword: string;
}

export interface ResetPasswordResponse {
    statusCode: string;
    statusMessage: string;
}
