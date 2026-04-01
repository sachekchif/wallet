import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ----------------------------------------------------------------------
// Type definitions (adjust according to your actual data)
// ----------------------------------------------------------------------
interface Transaction {
    id?: string;
    reference?: string;
    status: string;
    amount?: number;
    fee?: number;
    total?: number;
    customer?: {
        name?: string;
        email?: string;
    };
    sender?: {
        name: string;
        account: string;
    };
    receiver?: {
        name: string;
        account: string;
    };
    originator_account_name?: string;
    type?: string;
    transaction_type?: string;
    date?: string;
    date_created_time?: string;
    narration?: string;
    description?: string;
}

interface Customer {
    name?: string;
    account_number?: string;
    email?: string;
    balance?: number;
    tier?: string;
}

// ----------------------------------------------------------------------
// Utility functions
// ----------------------------------------------------------------------
const formatCurrency = (amount: number = 0, sign: string = ''): string => {
    return `${sign}N${Math.abs(Number(amount)).toLocaleString()}`;
};

const formatDate = (dateInput?: string): string => {
    if (!dateInput) return 'N/A';
    const date = new Date(dateInput);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
};

const getStatusDisplay = (status: string): { text: string; isSuccess: boolean } => {
    const successStates = ['successful', 'wallettreated', 'walletcompleted'];
    const normalizedStatus = (status || '').trim().toLowerCase();
    const isSuccess = successStates.includes(normalizedStatus);

    return {
        text: isSuccess ? 'COMPLETED' : normalizedStatus.toUpperCase(),
        isSuccess,
    };
};

/**
 * Converts an image URL (local or remote) to a data URL that jsPDF can use.
 */
const loadImageAsDataURL = async (url: string): Promise<string | null> => {
    try {
        // If it's already a data URL, return as is
        if (url.startsWith('data:image')) return url;

        // Otherwise fetch and convert
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch image: ${response.status}`);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.warn('Could not load image:', error);
        return null;
    }
};

// ----------------------------------------------------------------------
// CSV export
// ----------------------------------------------------------------------
export const exportToCSV = (data: any[], filename: string) => {
    if (!data?.length) {
        console.warn('No data to export');
        return;
    }

    // Extract headers (first object keys)
    const headers = Object.keys(data[0]);

    // Create CSV rows
    const csvRows = [
        headers.join(','), // header row
        ...data.map(row =>
            headers
                .map(fieldName => {
                    const value = row[fieldName];
                    // Handle nested objects/arrays by stringifying them
                    const cell =
                        value !== null && value !== undefined
                            ? typeof value === 'object'
                                ? JSON.stringify(value)
                                : String(value)
                            : '';
                    return `"${cell.replace(/"/g, '""')}"`;
                })
                .join(',')
        ),
    ];

    const csvString = '\uFEFF' + csvRows.join('\n'); // Add UTF-8 BOM for Excel
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

// ----------------------------------------------------------------------
// PDF statement (with autoTable)
// ----------------------------------------------------------------------
export const exportStatementToPDF = async (
    customer: Customer,
    transactions: Transaction[],
    logoUrl?: string
) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const rightX = pageWidth - margin;
    const companyColor: [number, number, number] = [1, 73, 29]; // Suntrust Green

    // Track vertical position
    let currentY = margin;

    // Load logo asynchronously if provided
    let logoDataURL: string | null = null;
    if (logoUrl) {
        logoDataURL = await loadImageAsDataURL(logoUrl);
        if (logoDataURL) {
            doc.addImage(logoDataURL, 'PNG', margin, currentY, 40, 15);
            currentY += 20; // logo height + spacing
        }
    }

    // If no logo, show text header
    if (!logoDataURL) {
        doc.setFontSize(20);
        doc.setTextColor(companyColor[0], companyColor[1], companyColor[2]);
        doc.text('SUNTRUST BANK', margin, currentY + 5);
        currentY += 15;
    }

    // Title and divider
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('ACCOUNT STATEMENT', rightX, margin + 8, { align: 'right' });
    doc.line(margin, currentY + 5, rightX, currentY + 5);
    currentY += 10;

    // Customer info
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text('Customer Details', margin, currentY);
    currentY += 7;

    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.text(`Name: ${customer.name || 'N/A'}`, margin, currentY);
    currentY += 6;
    doc.text(`Account No: ${customer.account_number || 'N/A'}`, margin, currentY);
    currentY += 6;
    doc.text(`Email: ${customer.email || 'N/A'}`, margin, currentY);
    currentY += 6;
    doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, margin, currentY);
    currentY += 12;

    // Wallet summary box (positioned on the right)
    const summaryBoxWidth = 65;
    const summaryBoxX = rightX - summaryBoxWidth;
    doc.setFillColor(245, 245, 245);
    doc.rect(summaryBoxX, margin + 30, summaryBoxWidth, 35, 'F');
    doc.setFontSize(11);
    doc.setTextColor(companyColor[0], companyColor[1], companyColor[2]);
    doc.text('Wallet Summary', summaryBoxX + 5, margin + 38);
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.text(`Current Balance:`, summaryBoxX + 5, margin + 45);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(customer.balance), summaryBoxX + 5, margin + 52);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tier: ${customer.tier || 'N/A'}`, summaryBoxX + 5, margin + 58);

    // Transactions table
    const tableData = transactions.map(t => {
        const isCredit =
            t.transaction_type?.toLowerCase().includes('credit') ||
            t.transaction_type?.toLowerCase().includes('deposit') ||
            t.transaction_type?.toLowerCase().includes('inward') ||
            t.type?.toLowerCase().includes('credit');

        return [
            formatDate(t.date_created_time),
            t.narration || 'No Narration',
            t.transaction_type || 'N/A',
            t.status || 'N/A',
            formatCurrency(t.amount, isCredit ? '+ ' : '- '),
        ];
    });

    autoTable(doc, {
        startY: currentY,
        head: [['Date', 'Description', 'Type', 'Status', 'Amount']],
        body: tableData,
        headStyles: { fillColor: companyColor, textColor: 255 },
        alternateRowStyles: { fillColor: [250, 250, 250] },
        margin: { top: currentY, left: margin, right: margin },
        styles: { fontSize: 8, cellPadding: 1.2 },
        columnStyles: {
            0: { cellWidth: 22 }, // Date
            1: { cellWidth: 'auto' }, // Description (Max space)
            2: { cellWidth: 25 }, // Type
            3: { cellWidth: 20 }, // Status
            4: { cellWidth: 28, halign: 'right' }, // Amount
        },
    });

    // Add footer on each page after the table is finished
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
            'This is a computer generated document. No signature is required.',
            margin,
            doc.internal.pageSize.getHeight() - 10
        );
        doc.text(
            `Page ${i} of ${totalPages}`,
            rightX,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'right' }
        );
    }

    doc.save(`Statement_${customer.name || 'customer'}_${Date.now()}.pdf`);
};

// ----------------------------------------------------------------------
// Improved receipt download
// ----------------------------------------------------------------------
export const downloadReceipt = async (
    transaction: Transaction,
    logoUrl?: string,
    fileName?: string
): Promise<void> => {
    if (!transaction) {
        console.warn('No transaction provided');
        return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const rightX = pageWidth - margin;
    let currentY = margin;

    // Helper functions
    const drawDivider = (y: number) => {
        doc.line(margin, y, rightX, y);
    };

    const drawRow = (label: string, value: string, y: number): number => {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(100);
        doc.text(label, margin, y);
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0);
        
        // Wrap text to fit in the available width
        // labelWidth (approx 30) + valueWidth (approx 130) = 160. Margin is 15.
        // pageWidth is 210. 210 - 2*15 = 180.
        const labelWidth = 40;
        const maxWidth = pageWidth - (margin * 2) - labelWidth;
        const lines = doc.splitTextToSize(String(value || 'N/A'), maxWidth);
        
        // Draw each line aligned to the right
        lines.forEach((line: string, index: number) => {
            doc.text(line, rightX, y + (index * 6), { align: 'right' });
        });
        
        // Return height taken (at least 7, or more if multiline)
        return Math.max(7, lines.length * 6);
    };

    // Load logo asynchronously
    let logoLoaded = false;
    if (logoUrl) {
        const logoDataURL = await loadImageAsDataURL(logoUrl);
        if (logoDataURL) {
            doc.addImage(logoDataURL, 'PNG', margin, currentY, 40, 15);
            logoLoaded = true;
            currentY += 20; // logo height + spacing
        }
    }
    if (!logoLoaded) currentY += 5;

    // Title
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text('Transaction Details', pageWidth / 2, currentY, { align: 'center' });
    currentY += 5;
    drawDivider(currentY);
    currentY += 8;

    // Status icon
    const { isSuccess, text: statusText } = getStatusDisplay(transaction.status);
    const iconY = currentY + 10;
    const centerX = pageWidth / 2;

    if (isSuccess) {
        doc.setDrawColor(0, 128, 0);
        doc.setFillColor(0, 200, 0);
        doc.circle(centerX, iconY, 10, 'F');

        // Draw Tick with lines
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(1.2);
        doc.line(centerX - 4, iconY, centerX - 1, iconY + 3);
        doc.line(centerX - 1, iconY + 3, centerX + 5, iconY - 3);
    } else {
        doc.setDrawColor(255, 0, 0);
        doc.setFillColor(255, 0, 0);
        doc.circle(centerX, iconY, 10, 'F');

        // Draw Cross with lines
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(1.2);
        doc.line(centerX - 3, iconY - 3, centerX + 3, iconY + 3);
        doc.line(centerX + 3, iconY - 3, centerX - 3, iconY + 3);
    }
    currentY = iconY + 20;

    // Amount
    const isCredit =
        transaction.transaction_type?.toLowerCase().includes('credit') ||
        transaction.transaction_type?.toLowerCase().includes('deposit') ||
        transaction.transaction_type?.toLowerCase().includes('inward') ||
        transaction.type?.toLowerCase().includes('credit');

    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0);
    doc.text(formatCurrency(transaction.amount, isCredit ? '+ ' : '- '), pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    // Status badge
    const badgeWidth = 30;
    const badgeX = pageWidth / 2 - badgeWidth / 2;
    doc.setFontSize(9);
    doc.setDrawColor(230);
    doc.setFillColor(isSuccess ? 240 : 255, isSuccess ? 255 : 240, isSuccess ? 240 : 255);
    doc.roundedRect(badgeX, currentY, badgeWidth, 6, 2, 2, 'F');
    doc.setTextColor(isSuccess ? 0 : 255, isSuccess ? 128 : 0, 0);
    doc.text(statusText, pageWidth / 2, currentY + 4.5, { align: 'center' });
    currentY += 12;

    drawDivider(currentY);
    currentY += 8;

    // Sender Information
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100);
    doc.text('Sender Details', margin, currentY);
    currentY += 8;

    const senderName = transaction.sender?.name || transaction.customer?.name || transaction.originator_account_name || 'N/A';
    const senderAcc = transaction.sender?.account || 'N/A';
    currentY += drawRow('Name', senderName, currentY);
    currentY += drawRow('Account', senderAcc, currentY);
    currentY += 3;

    drawDivider(currentY);
    currentY += 8;

    // Receiver Information
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100);
    doc.text('Receiver Details', margin, currentY);
    currentY += 8;

    const receiverName = transaction.receiver?.name || 'N/A';
    const receiverAcc = transaction.receiver?.account || 'N/A';
    currentY += drawRow('Name', receiverName, currentY);
    currentY += drawRow('Account', receiverAcc, currentY);
    currentY += 3;

    drawDivider(currentY);
    currentY += 8;

    // Transaction info
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100);
    doc.text('Transaction Info', margin, currentY);
    currentY += 8;

    const transactionType = transaction.type || transaction.transaction_type || 'N/A';
    const transactionDate = formatDate(transaction.date || transaction.date_created_time);
    const transactionDesc = transaction.narration || transaction.description || 'N/A';

    currentY += drawRow('Reference', transaction.reference || transaction.id || 'N/A', currentY);
    currentY += drawRow('Type', transactionType, currentY);
    currentY += drawRow('Date', transactionDate, currentY);
    // Description can be long, so ensure we have space
    currentY += drawRow('Description', transactionDesc, currentY);
    currentY += 4;

    drawDivider(currentY);
    currentY += 10;

    // Summary box
    const summaryBoxHeight = 35;
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin, currentY, pageWidth - 2 * margin, summaryBoxHeight, 3, 3, 'F');

    let summaryY = currentY + 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text('Subtotal', margin + 5, summaryY);
    doc.setTextColor(0);
    doc.text(formatCurrency(transaction.amount), rightX - 5, summaryY, { align: 'right' });

    summaryY += 8;
    doc.setTextColor(100);
    doc.text('Fee', margin + 5, summaryY);
    doc.setTextColor(0);
    doc.text(formatCurrency(transaction.fee), rightX - 5, summaryY, { align: 'right' });

    summaryY += 6;
    doc.line(margin + 5, summaryY, rightX - 5, summaryY);

    summaryY += 6;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Total', margin + 5, summaryY);
    const totalAmount = transaction.total ?? transaction.amount ?? 0;
    doc.text(formatCurrency(totalAmount, isCredit ? '+ ' : '- '), rightX - 5, summaryY, { align: 'right' });

    currentY += summaryBoxHeight + 10;

    // Footer
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.setFont('helvetica', 'normal');
    doc.text('Generated from SunTrust Wallet Admin', pageWidth / 2, 285, { align: 'center' });

    // Save
    const receiptFileName = fileName || `Receipt_${transaction.reference || transaction.id || 'unknown'}.pdf`;
    doc.save(receiptFileName);
};