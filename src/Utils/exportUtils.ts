/**
 * Utility to export data to CSV format and trigger browser download
 */
export const exportToCSV = (data: any[], filename: string) => {
    if (!data || !data.length) {
        return;
    }

    // Extract headers from the first object
    const headers = Object.keys(data[0]);

    // Create CSV rows
    const csvRows = [
        headers.join(','), // header row
        ...data.map(row =>
            headers.map(fieldName => {
                const value = row[fieldName];
                // Handle nested objects or arrays if necessary
                const escaped = ('' + (value !== null && value !== undefined ? value : '')).replace(/"/g, '""');
                return `"${escaped}"`;
            }).join(',')
        )
    ];

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Highly simplified receipt generator (generates a text file formatted as a receipt)
 */
export const downloadReceipt = (transaction: any) => {
    if (!transaction) return;

    const receiptContent = `
========================================
         MERCHANT RECEIPT
========================================
        SUNTRUST BANK WALLET
========================================

Transaction ID: ${transaction.id || transaction.reference}
Reference:      ${transaction.reference || 'N/A'}
Date:           ${transaction.date}
Status:         ${transaction.status.toUpperCase()}

----------------------------------------
CUSTOMER DETAILS:
Name:           ${transaction.customer?.name || 'N/A'}
Email:          ${transaction.customer?.email || 'N/A'}
----------------------------------------

TRANSACTION DETAILS:
Type:           ${transaction.type}
Amount:         ₦${transaction.amount.toLocaleString()}
Processing Fee: ₦${(transaction.fee || 0).toLocaleString()}
TOTAL:          ₦${(transaction.total || transaction.amount).toLocaleString()}

----------------------------------------
        THANK YOU FOR YOUR BUSINESS
========================================
    `;

    const blob = new Blob([receiptContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Receipt_${transaction.reference || transaction.id}.txt`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
