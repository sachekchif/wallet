export interface OrganizationDetails {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    taxId: string;
    status: string;
    // Add other fields as per API response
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
