import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaUserTag, FaSearch, FaPhone, FaEnvelope, FaExchangeAlt, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { FaFileInvoiceDollar } from "react-icons/fa6";
import { FiRefreshCcw, FiX, FiPlus, FiCheck, FiCopy } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Button, Select, Space, notification, Pagination } from "antd";
import FilterModal from "../../components/common/FilterModal";
import AddCustomerModal from "../../components/Dashboard/AddCustomerModal";
import { useFetchCustomersQuery, useCreateCustomerMutation, useFetchCustomerQuery } from "../../store/api/customersApi";
import { useGetTransactionsQuery } from "../../store/api/transactionsApi";
import { exportToCSV } from "../../Utils/exportUtils";

interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: "active" | "inactive" | "blocked" | "walleTreated" | "walletCompleted";
    dateJoined: string;
    balance: number;
    current_balance: number;
    account_number?: string;
    tier?: number;
    address?: string;
}

const CustomerTable = ({
    customers,
    onViewCustomer,
    isLoading,
    page,
    pageSize,
    totalCount,
    onPageChange
}: any) => {

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><FaSearch className="text-gray-400" /></div>
                    <input type="text" placeholder="Search by name, email, or ID..." className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-green-500" />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Select defaultValue="all" className="w-full sm:w-40 h-[42px]" options={[{ value: 'all', label: 'All Statuses' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }, { value: 'blocked', label: 'Blocked' }]} />
                    {/* <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 h-[42px]" onClick={() => setIsFilterModalOpen(true)}>
                        <FaFilter className="text-gray-400" /><span>More Filters</span>
                    </button> */}
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-[#F8FAF9]">
                        <tr>
                            <th className="px-2 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Customer Name</th>
                            <th className="px-2 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Contact Info</th>
                            <th className="px-2 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Current Balance</th>
                            <th className="px-2 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Account Number</th>
                            <th className="px-2 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Tier</th>
                            <th className="px-2 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Date Joined</th>
                            <th className="px-2 sm:px-6 py-4 text-right text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100 border-t border-gray-100">
                        {isLoading ? (
                            <tr><td colSpan={7} className="px-6 py-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700 mx-auto"></div></td></tr>
                        ) : customers.length === 0 ? (
                            <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500">No customers found</td></tr>
                        ) : (
                            customers.map((customer: any) => (
                                <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="">
                                                <div className="text-[10px] sm:text-sm font-medium text-gray-900 leading-tight">{customer.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap">
                                        <div className="text-[10px] sm:text-sm text-black">{customer.email}</div>
                                        <div className="text-[9px] sm:text-[11px] text-gray-700">{customer.phone}</div>
                                    </td>
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap font-medium">
                                        <div className="text-[10px] sm:text-sm text-gray-900">₦{Number(customer.current_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                    </td>
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap"><div className="text-[10px] sm:text-sm text-gray-900 font-medium">{customer.account_number}</div></td>
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap"><span className="px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-bold rounded-full bg-blue-100 text-blue-700">Tier {customer.tier}</span></td>
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap text-[10px] sm:text-sm text-gray-400">{new Date(customer.dateJoined).toLocaleDateString()}</td>
                                    <td className="px-2 sm:px-6 py-5 whitespace-nowrap text-right">
                                        <button onClick={() => onViewCustomer(customer)} className="text-gray-400 hover:text-gray-600 px-2 sm:px-3 py-1.5 rounded-lg bg-[#F3F4F6] text-[10px] sm:text-xs font-semibold transform active:scale-95 transition-transform">Details</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {totalCount > 0 && (
                <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50 text-sm text-gray-500">
                    <div>
                        Showing <span className="font-medium text-gray-900">{((page - 1) * pageSize) + 1}</span> to <span className="font-medium text-gray-900">{Math.min(page * pageSize, totalCount)}</span> of <span className="font-medium text-gray-900">{totalCount.toLocaleString()}</span> customers
                    </div>
                    <Pagination
                        current={page}
                        total={totalCount}
                        pageSize={pageSize}
                        onChange={(p, s) => onPageChange(p, s)}
                        showSizeChanger
                        showQuickJumper
                        pageSizeOptions={['10', '20', '50', '100']}
                        size="small"
                        className="custom-pagination"
                    />
                </div>
            )}
        </div>
    );
};

const CustomerDrawer = ({ customer, isOpen, onClose }: { customer: Customer | null, isOpen: boolean, onClose: () => void }) => {
    const drawerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const [isAccountCopied, setIsAccountCopied] = useState(false);
    const { data: queryData } = useFetchCustomerQuery(customer?.id || "", { skip: !isOpen || !customer?.id });
    const { data: trxData, isFetching: isFetchingTrx } = useGetTransactionsQuery(customer?.id ? { customerId: customer.id } : undefined, { skip: !isOpen || !customer?.id });

    const handleCopyAccount = (num: string) => {
        navigator.clipboard.writeText(num);
        setIsAccountCopied(true);
        setTimeout(() => setIsAccountCopied(false), 2000);
    };

    const details = queryData?.data?.customerDetails;
    const transactions = trxData?.data?.items || [];
    // console.log(transactions);


    const displayCustomer = details ? {
        id: details.id || customer?.id,
        name: details.customer_Name || details.business_Name || customer?.name,
        email: details.email || customer?.email,
        phone: details.phone_number || customer?.phone,
        status: (details.status?.toLowerCase() as Customer["status"]) || customer?.status || "active",
        dateJoined: details.date_time_created || customer?.dateJoined,
        dateOfBirth: details.date_of_birth,
        balance: details.current_balance ?? details.balance ?? customer?.balance ?? 0,
        current_balance: details.current_balance ?? details.balance ?? customer?.balance ?? 0,
        address: details.address || customer?.address,
        tier: details.tier || customer?.tier,
        account_number: details.account_number || customer?.account_number
    } : { ...customer, current_balance: customer?.balance ?? 0 };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => { if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) onClose(); };
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!customer || !displayCustomer) return null;

    return createPortal(
        <>
            <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
            <div ref={drawerRef} className={`fixed top-0 right-0 h-full w-full md:w-[600px] bg-white shadow-2xl z-[10000] transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-lg font-medium text-gray-900">Customer Details</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    <div className="flex items-center gap-4">
                        <img className="h-20 w-20 rounded-full border-4 border-white shadow-sm" src={`https://ui-avatars.com/api/?name=${displayCustomer.name}&background=random&color=fff&size=200`} alt={displayCustomer.name} />
                        <div className="flex-1">
                            <h3 className="text-xl font-medium text-gray-900">{displayCustomer.name}</h3>
                            <div className="flex flex-col gap-0.5 mt-1 text-left">
                                <div className="flex items-center gap-2">
                                    <p className="text-[12px] text-gray-500 font-bold tracking-tight">Account No: {displayCustomer.account_number}</p>
                                    <button
                                        onClick={() => handleCopyAccount(displayCustomer.account_number || "")}
                                        className={`p-1 rounded-md transition-all duration-200 ${isAccountCopied ? 'bg-green-50 text-green-600' : 'hover:bg-gray-100 text-gray-400'}`}
                                    >
                                        {isAccountCopied ? <FiCheck size={14} /> : <FiCopy size={14} />}
                                    </button>
                                </div>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${(displayCustomer.status === 'active' || displayCustomer.status === 'walleTreated' || displayCustomer.status === 'walletCompleted') ? 'bg-green-100/80 text-green-700' : 'bg-red-100/80 text-red-700'
                                    }`}>
                                    {(displayCustomer.status === "walleTreated" || displayCustomer.status === "walletCompleted") ? "Completed" : displayCustomer.status || "N/A"}
                                </span>
                                <span className="px-2.5 py-0.5 rounded bg-blue-100/80 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
                                    Tier {displayCustomer.tier}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                            <FaExchangeAlt className="absolute right-[-10px] top-[-10px] opacity-10 text-gray-400" size={50} />
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Wallet Balance</p>
                            <p className="text-lg font-bold text-gray-900">₦{(displayCustomer.current_balance ?? displayCustomer.balance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                            <FaUserTag className="absolute right-[-10px] top-[-10px] opacity-10 text-gray-400" size={50} />
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Total Transactions</p>
                            <p className="text-lg font-bold text-gray-900">{trxData?.data?.totalCount || transactions.length || 0}</p>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-medium text-gray-900 tracking-wider mb-4">Contact Information</h4>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3"><div className="h-9 w-9 bg-gray-50 rounded flex items-center justify-center text-gray-400"><FaEnvelope /></div><div><p className="text-xs text-gray-500">Email</p><p className="text-sm font-medium">{displayCustomer.email}</p></div></div>
                            <div className="flex items-center gap-3"><div className="h-9 w-9 bg-gray-50 rounded flex items-center justify-center text-gray-400"><FaPhone /></div><div><p className="text-xs text-gray-500">Phone</p><p className="text-sm font-medium">{displayCustomer.phone}</p></div></div>
                            {displayCustomer.address && displayCustomer.address !== "N/A" && (
                                <div className="flex items-center gap-3">
                                    <div className="h-9 w-9 bg-gray-50 rounded flex items-center justify-center text-gray-400">
                                        <FaSearch className="rotate-90" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Physical Address</p>
                                        <p className="text-sm font-medium">{displayCustomer.address}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-medium text-gray-900 tracking-wider">Recent Transactions</h4>
                            {transactions.length > 0 && (
                                <button className="text-[10px] font-bold text-green-700 bg-green-50 px-3 py-1 rounded-full uppercase tracking-widest hover:bg-green-100 transition-colors flex items-center gap-1.5">
                                    <FaFileInvoiceDollar size={10} />
                                    Export Histroy
                                </button>
                            )}
                        </div>
                        <div className="border border-gray-100 rounded-xl overflow-x-auto bg-white max-h-[350px] overflow-y-auto">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase">Type</th>
                                        <th className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase">Description</th>
                                        <th className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="px-4 py-3 text-right text-[10px] font-semibold text-gray-500 uppercase">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {isFetchingTrx ? (
                                        <tr><td colSpan={3} className="px-4 py-8 text-center"><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-700 mx-auto"></div></td></tr>
                                    ) : transactions.length > 0 ? (
                                        transactions.map((trx: any) => (
                                            <tr key={trx.id || trx.session_id} className="hover:bg-gray-50 cursor-pointer">
                                                <td className="px-4 py-3 text-xs flex items-center gap-2 font-medium">
                                                    {(trx.transaction_type?.toLowerCase() === 'credit' || trx.status?.toLowerCase() === 'walletreated' || trx.status?.toLowerCase() === 'walletcompleted') ? <FaArrowDown className="text-green-500" size={10} /> : <FaArrowUp className="text-red-500" size={10} />}
                                                    <span className={(trx.transaction_type?.toLowerCase() === 'credit' || trx.status?.toLowerCase() || trx.status?.toLowerCase() === 'walletcompleted') ? 'text-green-600' : 'text-red-600'}>
                                                        {(trx.status?.toLowerCase() === 'walletreated' || trx.status?.toLowerCase() === 'walletcompleted') ? 'Completed' : trx.transaction_type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-[11px] text-gray-600 max-w-[120px] truncate" title={trx.narration}>{trx.narration || 'No Narration'}</td>
                                                <td className="px-4 py-3 text-xs text-gray-500">{trx.date_created_time ? new Date(trx.date_created_time).toLocaleDateString() : 'N/A'}</td>
                                                <td className={`px-4 py-3 text-xs font-bold text-right ${trx.transaction_type?.toLowerCase() === 'credit' ? 'text-green-600' : 'text-gray-900'}`}>₦{Number(trx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan={3} className="px-4 py-12 text-center text-gray-400 text-xs text-italic">No transactions found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-4">
                    <button className="flex-1 bg-white border border-gray-200 text-gray-700 font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors">Emergency Block</button>
                    <button onClick={() => navigate(`/customers/${displayCustomer.id}`)} className="flex-1 bg-green-800 text-white font-medium py-2 rounded-lg hover:bg-green-900 transition-colors shadow-sm">Customer Details</button>
                </div>
            </div>
        </>,
        document.body
    );
};

const AllCustomers = () => {
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const [isSpinning, setIsSpinning] = useState(false);
    const { data: customersData, isLoading, isFetching, refetch } = useFetchCustomersQuery({ page, pageSize });
    const [createCustomer, { isLoading: isCreating }] = useCreateCustomerMutation();

    const handleAddCustomerSubmit = async (values: any) => {
        try {
            await createCustomer(values).unwrap();
            // We don't close the modal here anymore as the modal will show a success view
        } catch (error: any) {
            // Extract a readable error message
            let errorMessage = error?.data?.message || "Failed to add customer. Please try again.";

            // If there are detailed validation errors, format them
            if (error?.data?.errors) {
                const errorDetails = Object.entries(error.data.errors)
                    .map(([field, messages]: [string, any]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
                    .join('\n');

                notification.error({
                    message: error?.data?.title || "Validation Error",
                    description: (
                        <div className="text-xs whitespace-pre-wrap">
                            {errorDetails || errorMessage}
                        </div>
                    ),
                    placement: "topRight",
                    duration: 6
                });
            } else {
                notification.error({
                    message: "Error",
                    description: errorMessage,
                    placement: "topRight"
                });
            }

            throw error;
        }
    };

    const handleRefresh = async () => {
        setIsSpinning(true);
        const startTime = Date.now();
        try {
            await refetch();
        } finally {
            const elapsedTime = Date.now() - startTime;
            const remainingTime = Math.max(0, 3000 - elapsedTime);
            setTimeout(() => setIsSpinning(false), remainingTime);
        }
    };

    const customers: Customer[] = (customersData?.data?.items || []).map((c: any) => ({
        id: c.id,
        name: c.business_Name || c.customer_Name || "N/A",
        account_number: c.account_number || "N/A",
        email: c.email || "N/A",
        phone: c.phone_number || "N/A",
        status: (c.status?.toLowerCase() as Customer["status"]) || "active",
        dateJoined: c.date_time_created || "N/A",
        tier: c.tier,
        balance: c.current_balance ?? 0,
        current_balance: c.current_balance ?? 0
    }));

    return (
        <div className="px-6 space-y-8 min-h-screen bg-transparent">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-medium tracking-wide">All Customers</h3>
                    <p className="text-sm text-gray-600">Monitor and manage all your merchant transactions seamlessly.</p>
                </div>
                <Space wrap className="w-full sm:w-auto justify-end">
                    <Button
                        size={isMobile ? "small" : "middle"}
                        icon={<FiRefreshCcw className={isSpinning || isFetching ? "animate-spin" : ""} />}
                        onClick={handleRefresh}
                    >
                        Refresh
                    </Button>
                    <Button
                        type="primary"
                        size={isMobile ? "small" : "middle"}
                        className="!bg-[#01491d] flex items-center gap-2"
                        icon={<FiPlus />}
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Add Customer
                    </Button>
                    <Button
                        size={isMobile ? "small" : "middle"}
                        type="default"
                        icon={<FaFileInvoiceDollar />}
                        onClick={() => exportToCSV(customers, 'All_Customers')}
                    >
                        Export
                    </Button>
                </Space>
            </div>

            <CustomerTable
                customers={customers}
                onViewCustomer={(c: any) => { setSelectedCustomer(c); setIsDrawerOpen(true); }}
                setIsFilterModalOpen={setIsFilterModalOpen}
                isLoading={isLoading}
                page={page}
                pageSize={pageSize}
                totalCount={customersData?.data?.totalCount || 0}
                onPageChange={(p: number, s: number) => {
                    setPage(p);
                    setPageSize(s);
                }}
            />

            <CustomerDrawer customer={selectedCustomer} isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
            <FilterModal visible={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} onApply={() => setIsFilterModalOpen(false)} onReset={() => { }} type="customers" />
            <AddCustomerModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSubmit={handleAddCustomerSubmit} isLoading={isCreating} />
        </div>
    );
};

export default AllCustomers;
