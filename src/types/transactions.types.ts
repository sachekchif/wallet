export interface Transaction {
    id: string;
    customer_id: string;
    originator_account_number: string;
    originator_account_name: string;
    beneficiary_account_number: string;
    beneficiary_account_name: string;
    narration: string;
    amount: number;
    response_message: string;
    date_created_time: string;
    status: string;
    transaction_type: string;
    raw_xml_request: string;
    raw_xml_response: string;
    session_id: string;
}

export interface TransactionResponse {
    statusCode: string;
    statusMessage: string;
    data: {
        page: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
        items: Transaction[];
    };
}
