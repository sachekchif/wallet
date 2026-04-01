import { useParams, useNavigate } from "react-router-dom";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaArrowLeft, FaBan, FaExchangeAlt, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { FiDownload, FiCopy, FiCheck } from "react-icons/fi";
import { useState } from "react";
import { exportStatementToPDF, downloadReceipt } from "../../Utils/exportUtils";
import logo from "../../assets/images/logo-green.png";
import { useFetchCustomerQuery } from "../../store/api/customersApi";
import { useGetTransactionsQuery, useLazyGetTransactionsQuery } from "../../store/api/transactionsApi";
import { Spin, Result, Button, Empty, Pagination, notification } from "antd";
import StatementDownloadModal from "../../components/Transactions/StatementDownloadModal";

// Reuse interfaces (in a real app these would be shared)
interface Customer {
    id: string;
    customer_Name?: string;
    business_Name?: string;
    first_Name?: string;
    last_Name?: string;
    phone_number?: string;
    phone?: string;
    email: string;
    status: string;
    date_time_created?: string;
    current_balance?: number;
    balance?: number;
    totalVolume?: number;
    totalTransactions?: number;
    successfulTransactions?: number;
    failedTransactions?: number;
    address?: string;
    rating?: number;
    account_number?: string;
}

const CustomerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview");
    const [isAccountCopied, setIsAccountCopied] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [isReceiptLoading, setIsReceiptLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

    const handleCopyAccount = (num: string) => {
        navigator.clipboard.writeText(num);
        setIsAccountCopied(true);
        setTimeout(() => setIsAccountCopied(false), 2000);
    };

    const [transactionsTrigger] = useLazyGetTransactionsQuery();
    const { data: response, isLoading, isError, refetch } = useFetchCustomerQuery(id || "");
    const { data: transactionsResponse, isLoading: isTrxLoading } = useGetTransactionsQuery(
        id ? { customerId: id, page: currentPage, pageSize: pageSize } : undefined
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Spin size="large" tip="Loading customer details..." />
            </div>
        );
    }

    if (isError || !response?.data?.customerDetails) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Result
                    status="error"
                    title="Failed to Load Customer"
                    subTitle="There was an error fetching the customer details. Please try again."
                    extra={[
                        <Button key="back" onClick={() => navigate(-1)}>Go Back</Button>,
                        <Button key="retry" type="primary" onClick={() => refetch()}>Retry</Button>
                    ]}
                />
            </div>
        );
    }

    const apiCustomer: Customer = response.data.customerDetails;
    const apiTransactions = response.data.customerTransactions || [];

    // Map API data to UI structure
    const customer = {
        id: apiCustomer.id,
        name: apiCustomer.customer_Name || apiCustomer.business_Name || `${apiCustomer.first_Name || ''} ${apiCustomer.last_Name || ''}`.trim() || 'No Name Provided',
        email: apiCustomer.email,
        phone: apiCustomer.phone_number || apiCustomer.phone,
        status: apiCustomer.status,
        dateJoined: apiCustomer.date_time_created ? new Date(apiCustomer.date_time_created).toLocaleDateString() : "N/A",
        balance: apiCustomer.current_balance ?? apiCustomer.balance ?? 0,
        totalTransactions: transactionsResponse?.data?.totalCount ?? apiCustomer.totalTransactions ?? apiTransactions.length ?? 0,
        successfulTransactions: apiCustomer.successfulTransactions || 0,
        failedTransactions: apiCustomer.failedTransactions || 0,
        address: apiCustomer.address || "No Address Provided",
        rating: apiCustomer.rating || 0
    };

    const handleExportStatement = async (type: 'current' | 'full') => {
        setIsExporting(true);
        const notificationKey = 'export_progress';

        notification.open({
            key: notificationKey,
            message: 'Preparing Statement',
            description: type === 'full' ? 'Fetching full transaction history...' : 'Gathering current page data...',
            duration: 0,
            placement: 'bottomRight'
        });

        try {
            let dataToExport: any[] = [];

            if (type === 'full') {
                let page = 1;
                const size = 100;
                let totalPages = 1;

                do {
                    const result = await transactionsTrigger({
                        customerId: id,
                        page: page,
                        pageSize: size
                    }).unwrap();

                    if (result?.data?.items) {
                        dataToExport = [...dataToExport, ...result.data.items];
                        totalPages = result.data.totalPages;
                    }
                    page++;
                } while (page <= totalPages);
            } else {
                dataToExport = transactionsResponse?.data?.items || [];
            }

            notification.success({
                key: notificationKey,
                message: 'Export Ready',
                description: 'Compiling your professional statement PDF...',
                duration: 4
            });

            await exportStatementToPDF(customer, dataToExport, logo);
        } catch (error) {
            notification.error({
                key: notificationKey,
                message: 'Export Failed',
                description: 'There was an error fetching the transaction history. Please try again.',
                duration: 5
            });
        } finally {
            setIsExporting(false);
        }
    };

    const handleDownloadReceipt = async (trx: any) => {
        setIsReceiptLoading(true);
        try {
            await downloadReceipt(trx, logo);
        } finally {
            setIsReceiptLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const lowerStatus = status?.toLowerCase();
        switch (lowerStatus) {
            case "completed":
            case "wallettreated":
            case "walletcompleted":
                return "bg-green-100 text-green-800";
            case "failed":
                return "bg-red-100 text-red-800";
            case "pending":
                return "bg-yellow-100 text-yellow-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div className="px-6 space-y-6 min-h-screen bg-transparent">
            {/* Header / Nav */}
            <div className="flex items-center justify-between">
                <div className="flex items-start gap-2 md:gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-1 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600"
                    >
                        <FaArrowLeft />
                    </button>
                    <div>
                        <h1 className="text-md md:text-2xl font-medium text-gray-900">Customer Details</h1>
                        <p className="text-xs md:text-sm text-gray-500">View and manage customer wallet information</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsDownloadModalOpen(true)}
                        disabled={isExporting}
                        className="flex items-center gap-2 px-1 md:px-2 py-1 md:py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        {isExporting ? <div className="h-4 w-4 border-2 border-green-800 border-t-transparent animate-spin rounded-full"></div> : <FiDownload />}
                        <span className='hidden md:block'>Download All Transactions Statement</span>
                    </button>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Profile Card */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex flex-col items-center text-center">
                            <img
                                className="h-24 w-24 rounded-full object-cover border-4 border-gray-50 mb-4"
                                src={`https://ui-avatars.com/api/?name=${customer.name}&background=random&color=fff&size=200`}
                                alt={customer.name}
                            />
                            <h2 className="text-xl font-medium tracking-wide text-gray-900">{customer.name}</h2>
                            <div className="flex items-center gap-2 mb-2">
                                <p className="text-sm text-gray-500">Account No: {apiCustomer.account_number}</p>
                                <button
                                    onClick={() => handleCopyAccount(apiCustomer.account_number || customer.id)}
                                    className={`p-1 rounded-md transition-all duration-200 ${isAccountCopied ? 'bg-green-50 text-green-600' : 'hover:bg-gray-100 text-gray-400'}`}
                                >
                                    {isAccountCopied ? <FiCheck size={14} /> : <FiCopy size={14} />}
                                </button>
                            </div>

                            <div className="flex items-center gap-2 mb-6">
                                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full uppercase">
                                    {customer.status}
                                </span>
                            </div>

                            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-100 pt-6 text-left">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Wallet Balance</p>
                                    <p className="text-lg font-bold text-gray-900">₦{Number(customer.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Total Transactions</p>
                                    <p className="text-lg font-bold text-gray-900">{customer.totalTransactions}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <h3 className="text-sm font-medium text-gray-900 tracking-wider mb-4">Contact Information</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-50 rounded-lg text-gray-500">
                                    <FaEnvelope />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Email Address</p>
                                    <p className="text-sm font-medium text-gray-900 text-wrap">{customer.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-50 rounded-lg text-gray-500">
                                    <FaPhone />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Phone Number</p>
                                    <p className="text-sm font-medium text-gray-900">{customer.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-50 rounded-lg text-gray-500">
                                    <FaMapMarkerAlt />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Address</p>
                                    <p className="text-sm font-medium text-gray-900">{customer.address}</p>
                                </div>
                            </div>
                            <button className="flex text-sm items-center gap-2 w-full justify-center md:px-2 py-1 md:py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg font-medium hover:bg-red-100 transition-colors">
                                <FaBan />
                                <span className="">Block Wallet</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Tabs and Data */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-xl border-none shadow-sm overflow-hidden relative min-h-[120px] flex flex-col justify-center">
                            <div className="absolute right-[-10px] top-[-10px] opacity-10 text-gray-400">
                                <FaExchangeAlt size={70} />
                            </div>
                            <p className="text-gray-500 uppercase text-[10px] font-bold tracking-wider mb-1">Total Transactions</p>
                            <p className="text-2xl font-bold text-gray-900">{customer.totalTransactions}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border-none shadow-sm overflow-hidden relative min-h-[120px] flex flex-col justify-center">
                            <div className="absolute right-[-10px] top-[-10px] opacity-10 text-green-600">
                                <FaArrowDown size={70} />
                            </div>
                            <p className="text-green-600 uppercase text-[10px] font-bold tracking-wider mb-1">Successful</p>
                            <p className="text-2xl font-bold text-gray-900">{customer.successfulTransactions}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border-none shadow-sm overflow-hidden relative min-h-[120px] flex flex-col justify-center">
                            <div className="absolute right-[-10px] top-[-10px] opacity-10 text-red-600">
                                <FaArrowUp size={70} />
                            </div>
                            <p className="text-red-600 uppercase text-[10px] font-bold tracking-wider mb-1">Failed</p>
                            <p className="text-2xl font-bold text-gray-900">{customer.failedTransactions}</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden min-h-[500px]">
                        <div className="border-b border-gray-100 px-6">
                            <div className="flex gap-6">
                                {['overview', 'transactions', 'logs'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                                            ? 'border-green-800 text-green-900'
                                            : 'border-transparent text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-6">
                            {activeTab === 'overview' && (
                                <div className="space-y-6">
                                    <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
                                    <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-500 text-sm">
                                        Activity graph would go here
                                    </div>

                                    <h3 className="text-lg font-medium text-gray-900 mt-8">Latest Transactions</h3>
                                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                                        <table className="min-w-full divide-y divide-gray-200 bg-white">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {apiTransactions.length > 0 ? (
                                                    apiTransactions.slice(0, 3).map((trx: any) => (
                                                        <tr key={trx.id || trx.session_id} className={`hover:bg-gray-50 cursor-pointer ${isReceiptLoading ? 'opacity-50 pointer-events-none' : ''}`} onClick={() => handleDownloadReceipt(trx)}>
                                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                                <div className="font-medium truncate max-w-[120px]">{trx.transaction_type?.toLowerCase() === 'credit' ? trx.originator_account_name : trx.beneficiary_account_name || 'N/A'}</div>
                                                                <div className="text-[10px] text-gray-400">{trx.session_id?.substring(0, 12)}...</div>
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                                <div className="flex items-center gap-2">
                                                                    {trx.transaction_type?.toLowerCase() === 'credit' && <FaArrowDown className="text-green-500" size={12} />}
                                                                    {trx.transaction_type?.toLowerCase() === 'debit' && <FaArrowUp className="text-red-500" size={12} />}
                                                                    {trx.transaction_type || 'Unknown'}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate" title={trx.narration}>{trx.narration || 'No Narration'}</td>
                                                            <td className="px-4 py-3 text-sm text-gray-500">{trx.date_created_time ? new Date(trx.date_created_time).toLocaleDateString() : 'N/A'}</td>
                                                            <td className="px-4 py-3">
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(trx.status || 'pending')}`}>
                                                                    {(trx.status === 'walletTreated' || trx.status === 'walletCompleted') ? 'Completed' : (trx.status || 'N/A')}
                                                                </span>
                                                            </td>
                                                            <td className={`px-4 py-3 text-sm font-medium text-right ${trx.transaction_type?.toLowerCase() === 'credit' ? 'text-green-600' : 'text-gray-900'}`}>
                                                                {trx.transaction_type?.toLowerCase() === 'credit' ? '+' : ''}₦{Number(trx.amount || 0).toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={6} className="py-12">
                                                            <Empty
                                                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                                                description={<span className="text-gray-400 text-sm">No recent transactions found for this customer</span>}
                                                            />
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'transactions' && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-xl font-medium text-gray-900">Transaction History</h3>
                                        <button
                                            className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-semibold hover:bg-green-100 flex items-center gap-1 disabled:opacity-50"
                                            onClick={() => setIsDownloadModalOpen(true)}
                                            disabled={isExporting}
                                        >
                                            {isExporting ? <div className="h-3 w-3 border-2 border-green-700 border-t-transparent animate-spin rounded-full"></div> : <FiDownload />}
                                            Download All Transactions Statement
                                        </button>
                                    </div>
                                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                                        <table className="min-w-full divide-y divide-gray-200 bg-white">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {transactionsResponse?.data?.items && transactionsResponse.data.items.length > 0 ? (
                                                    transactionsResponse.data.items.map((trx: any) => (
                                                        <tr key={trx.id || trx.session_id} className={`hover:bg-gray-50 cursor-pointer ${isReceiptLoading ? 'opacity-50 pointer-events-none' : ''}`} onClick={() => handleDownloadReceipt(trx)}>
                                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                                <div className="font-medium truncate max-w-[120px]">{trx.transaction_type?.toLowerCase() === 'credit' ? trx.originator_account_name : trx.beneficiary_account_name || 'N/A'}</div>
                                                                <div className="text-[10px] text-gray-400">{trx.session_id?.substring(0, 12)}...</div>
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                                <div className="flex items-center gap-2">
                                                                    {trx.transaction_type?.toLowerCase() === 'credit' && <FaArrowDown className="text-green-500" size={12} />}
                                                                    {trx.transaction_type?.toLowerCase() === 'debit' && <FaArrowUp className="text-red-500" size={12} />}
                                                                    {trx.transaction_type || 'Unknown'}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate" title={trx.narration}>{trx.narration || 'No Narration'}</td>
                                                            <td className="px-4 py-3 text-sm text-gray-500">{trx.date_created_time ? new Date(trx.date_created_time).toLocaleDateString() : 'N/A'}</td>
                                                            <td className="px-4 py-3">
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(trx.status || 'pending')}`}>
                                                                    {(trx.status === 'walletTreated' || trx.status === 'walletCompleted') ? 'Completed' : (trx.status || 'N/A')}
                                                                </span>
                                                            </td>
                                                            <td className={`px-4 py-3 text-sm font-medium text-right ${trx.transaction_type?.toLowerCase() === 'credit' ? 'text-green-600' : 'text-gray-900'}`}>
                                                                {trx.transaction_type?.toLowerCase() === 'credit' ? '+' : ''}₦{Number(trx.amount || 0).toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={6} className="py-20">
                                                            {isTrxLoading ? (
                                                                <div className="flex justify-center py-4"><Spin /></div>
                                                            ) : (
                                                                <Empty
                                                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                                                    description={
                                                                        <div className="space-y-1">
                                                                            <p className="text-gray-500 font-medium">No transactions found</p>
                                                                            <p className="text-gray-400 text-xs text-center">This customer hasn't performed any transactions yet.</p>
                                                                        </div>
                                                                    }
                                                                />
                                                            )}
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    {transactionsResponse?.data?.totalCount && transactionsResponse.data.totalCount > 0 && (
                                        <div className="mt-6 flex justify-end">
                                            <Pagination
                                                current={currentPage}
                                                total={transactionsResponse.data.totalCount}
                                                pageSize={pageSize}
                                                onChange={(page, size) => {
                                                    setCurrentPage(page);
                                                    setPageSize(size);
                                                }}
                                                showSizeChanger
                                                pageSizeOptions={['10', '20', '50', '100']}
                                                size="small"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'logs' && (
                                <div className="text-center py-10 text-gray-500">
                                    <p>No system logs found for this customer.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <StatementDownloadModal
                open={isDownloadModalOpen}
                onClose={() => setIsDownloadModalOpen(false)}
                onDownload={handleExportStatement}
            />
        </div>
    );
};

export default CustomerDetails;
