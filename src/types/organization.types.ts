export interface OrganizationDetails {
    id: string;
    name: string;
    business_Name?: string;
    email: string;
    phone: string;
    phone_number?: string;
    address: string;
    taxId: string;
    tin_Number?: string;
    rc_Number?: string;
    status: string;
    date_time_created?: string;
    tier?: number;
}

export interface OrganizationDetailsResponse {
    statusCode: string;
    statusMessage: string;
    data: OrganizationDetails;
}
export interface SwitchEnvironmentRequest {
    envType: string;
}

export interface SwitchEnvironmentResponse {
    statusCode: string;
    statusMessage: string;
    data: any;
}
