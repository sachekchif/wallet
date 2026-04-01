export interface CreateCustomerRequest {
    phoneNumber: string;
    firstName: string;
    lastName: string;
    middleName?: string;
    dateOfBirth?: string;
    lga?: string;
    street?: string;
    state?: string;
    email: string;
    bvn?: string;
    businessName?: string;
}

export interface Customer {
    id: string;
    customer_Name?: string;
    first_Name?: string;
    last_Name?: string;
    business_Name: string;
    account_number?: string;
    date_time_created: string;
    email: string;
    phone_number: string;
    tier: number;
    date_of_birth: string;
    status: string;
    current_balance?: number;

    // Remaining UI-mapped fields that default safely when missing
    name?: string;
    phone?: string;
    dateJoined?: string;
    balance?: number;
    totalVolume?: number;
    totalTransactions?: number;
    successfulTransactions?: number;
    failedTransactions?: number;
    address?: string;
    rating?: number;
}

export interface FetchCustomersResponse {
    statusCode: string;
    statusMessage: string;
    data: {
        page: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
        items: Customer[];
    };
}

export interface FetchCustomerResponse {
    statusCode: string;
    statusMessage: string;
    data: {
        customerDetails: Customer;
        customerTransactions: any[] | null;
    };
}
