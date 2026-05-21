export interface UserInfo {
    fullName: string;
    email: string;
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

export interface ProfileData {
    userInfo: UserInfo;
    userRoleInfo: UserRoleInfo;
    organization: string;
    currentEnvironment: string;
    kycVerified: boolean;
    collections_account?: string;
}

export interface ProfileDetailsResponse {
    statusCode: string;
    statusMessage: string;
    data: ProfileData;
}
