export interface DashboardStats {
    collectionsAccountBalance: {
        current_balance: number;
        available_balance: number;
    };
    totalInflowToday: {
        total_inflow_today: number;
    };
    totalOutflowToday: {
        total_outflow_today: number;
    };
    newCustomersToday: {
        total_new_customers_today: number;
        total_customers: number;
    };
    accountNumber?: string;
    statusCode?: string;
    statusMessage?: string;
}

export interface StatsResponse {
    statusCode: string;
    statusMessage: string;
    data: DashboardStats;
}
