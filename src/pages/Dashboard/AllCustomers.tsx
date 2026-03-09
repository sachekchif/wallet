import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { FaUserTag, FaSearch, FaFilter, FaPhone, FaEnvelope, FaMapMarkerAlt, FaStar, FaExchangeAlt, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { FaFileInvoiceDollar, FaUsersSlash } from "react-icons/fa6";
import { FiMoreVertical, FiRefreshCcw, FiX, FiPlus } from "react-icons/fi";
import { HiUsers } from "react-icons/hi";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { Button, Select, Space, message } from "antd";
import FilterModal from "../../components/common/FilterModal";
import AddCustomerModal from "../../components/Dashboard/AddCustomerModal";
import { exportToCSV } from "../../Utils/exportUtils";
import { useFetchCustomersQuery, useCreateCustomerMutation, useFetchCustomerQuery } from "../../store/api/customersApi";


// const { Title, Text } = Typography;

interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: "active" | "inactive" | "blocked";
    dateJoined: string;
    balance: number;
    // Extra details for drawer
    totalVolume: number;
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
    address: string;
    rating: number;
}

interface Transaction {
    id: string;
    type: "Deposit" | "Withdrawal" | "Transfer" | "Bill Payment";
    description: string;
    date: string;
    status: "successful" | "failed" | "pending";
    amount: number;
    method: "Bank Transfer" | "Card" | "Wallet";
}

// Mock Transactions Data
// Empty state for now since there are no transactions
const mockTransactions: Transaction[] = [];

const StatCard = ({ title, value, icon, iconColor, trend }: { title: string, value: string, icon: React.ReactNode, iconColor: string, trend?: string }) => (
    <div className="bg-white p-6 rounded-xl border-none shadow-sm overflow-hidden relative min-h-[130px] flex flex-col justify-center">
        <div className={`absolute right-[-10px] top-[-10px] opacity-10 ${iconColor}`}>
            {icon}
        </div>
        <p className="text-gray-500 text-xs font-bold tracking-wider mb-1">{title}</p>
        <h3 className="text-3xl font-semibold text-gray-900">{value}</h3>
        {trend && (
            <div className="mt-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {trend} vs last month
                </span>
            </div>
        )}
    </div>
);

interface CustomerTableProps {
    customers: Customer[];
    onViewCustomer: (customer: Customer) => void;
    setIsFilterModalOpen: (isOpen: boolean) => void;
    isLoading?: boolean;
    page: number;
    pageSize: number;
    totalCount: number;
    onNextPage: () => void;
    onPrevPage: () => void;
}

const CustomerTable = ({
    customers,
    onViewCustomer,
    setIsFilterModalOpen,
    isLoading,
    page,
    pageSize,
    totalCount,
    onNextPage,
    onPrevPage
}: CustomerTableProps) => {
    const getStatusStyles = (status: Customer["status"]) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-700";
            case "inactive":
                return "bg-orange-100 text-orange-700";
            case "blocked":
                return "bg-red-100 text-red-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const avatarColors = [
        'bg-green-800',
        'bg-purple-600',
        'bg-blue-600',
        'bg-amber-600',
        'bg-indigo-600'
    ];

    const getAvatarBg = (id: string) => {
        const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return avatarColors[index % avatarColors.length];
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                {/* Search */}
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaSearch className="text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by name, email, or ID..."
                        className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all duration-200"
                    />
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Select
                        defaultValue="all"
                        className="w-full sm:w-40 h-[42px]"
                        popupClassName="!z-[10001]"
                        options={[
                            { value: 'all', label: 'All Statuses' },
                            { value: 'active', label: 'Active' },
                            { value: 'inactive', label: 'Inactive' },
                            { value: 'blocked', label: 'Blocked' },
                        ]}
                    />
                    <button
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors h-[42px]"
                        onClick={() => setIsFilterModalOpen(true)}
                    >
                        <FaFilter className="text-gray-400" />
                        <span>More Filters</span>
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-[#F8FAF9]">
                        <tr>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                CUSTOMER NAME
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                EMAIL
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                PHONE
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                STATUS
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                WALLET BALANCE
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                ACTION
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100 border-t border-gray-100">
                        {isLoading ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center">
                                    <div className="flex justify-center items-center h-full">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                                    </div>
                                </td>
                            </tr>
                        ) : customers.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center space-y-3">
                                        <div className="bg-green-50 p-5 rounded-full inline-flex items-center justify-center">
                                            <FaUsersSlash className="text-green-600 text-2xl" />
                                        </div>
                                        <p className="text-gray-900 font-semibold text-base">No customers found</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            customers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors duration-150">
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className={`h-10 w-10 flex-shrink-0 rounded-full flex items-center justify-center text-white text-sm font-bold ${getAvatarBg(customer.id)}`}>
                                                {getInitials(customer.name)}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-bold text-gray-900 leading-tight">{customer.name}</div>
                                                <div className="text-[10px] text-gray-400 mt-0.5">ID: {customer.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="text-sm text-gray-400">{customer.email}</div>
                                    </td>
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="text-sm text-gray-400">{customer.phone}</div>
                                    </td>
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <span className={`px-4 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${getStatusStyles(customer.status)}`}>
                                            {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-900">
                                            ₦{customer.balance.toLocaleString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <button
                                            onClick={() => onViewCustomer(customer)}
                                            className="text-gray-400 hover:text-gray-600 transition-colors px-4 py-2 rounded-lg bg-[#F3F4F6] text-sm font-semibold whitespace-nowrap"
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Container */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="text-sm text-gray-500">
                    Showing <span className="font-medium">{(page - 1) * pageSize + (totalCount > 0 ? 1 : 0)}</span> - <span className="font-medium">{Math.min(page * pageSize, totalCount)}</span> of <span className="font-medium">{totalCount}</span>
                </div>
                <div className="flex gap-2">
                    <button
                        className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        onClick={onPrevPage}
                        disabled={page === 1}
                    >
                        <IoIosArrowBack />
                    </button>
                    <button
                        className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        onClick={onNextPage}
                        disabled={page * pageSize >= totalCount}
                    >
                        <IoIosArrowForward />
                    </button>
                </div>
            </div>
        </div>
    );
};



// Customer Details Drawer
const CustomerDrawer = ({ customer, isOpen, onClose }: { customer: Customer | null, isOpen: boolean, onClose: () => void }) => {
    const drawerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const { data: queryData, isFetching } = useFetchCustomerQuery(customer?.id || "", { skip: !isOpen || !customer?.id });

    // Merge or prioritize deeply fetched data
    const apiCustomer: any = queryData?.data;
    const displayCustomer = apiCustomer ? {
        id: apiCustomer.id || customer?.id,
        name: apiCustomer.customer_Name || apiCustomer.business_Name || customer?.name,
        email: apiCustomer.email || customer?.email,
        phone: apiCustomer.phone_number || customer?.phone,
        status: (apiCustomer.status?.toLowerCase() as Customer["status"]) || customer?.status || "active",
        dateJoined: apiCustomer.date_time_created || customer?.dateJoined,
        balance: apiCustomer.balance || customer?.balance || 0,
        totalVolume: apiCustomer.totalVolume || customer?.totalVolume || 0,
        totalTransactions: apiCustomer.totalTransactions || customer?.totalTransactions || 0,
        successfulTransactions: apiCustomer.successfulTransactions || customer?.successfulTransactions || 0,
        failedTransactions: apiCustomer.failedTransactions || customer?.failedTransactions || 0,
        address: apiCustomer.address || customer?.address || "N/A",
        rating: apiCustomer.rating || customer?.rating || 5.0,
    } as Customer : customer;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            // Prevent scrolling on body when drawer is open
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!customer || !displayCustomer) return null;

    const getStatusBadge = (status: Transaction["status"]) => {
        switch (status) {
            case "successful":
                return "bg-green-100 text-green-800";
            case "failed":
                return "bg-red-100 text-red-800";
            case "pending":
                return "bg-yellow-100 text-yellow-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return createPortal(
        <>
            {/* Backdrop */}
            <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />

            {/* Drawer */}
            <div
                ref={drawerRef}
                className={`fixed top-0 right-0 h-full w-full md:w-[600px] bg-white shadow-2xl z-[10000] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                    <div className="flex items-center gap-4">
                        <button onClick={onClose} className="p-2 -ml-2 hover:bg-gray-200 rounded-full transition-colors md:hidden">
                            <IoIosArrowBack />
                        </button>
                        <h2 className="text-lg font-medium text-gray-900">Customer Details</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
                        <FiX size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">

                    {/* Profile Header */}
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <img
                                className="h-20 w-20 rounded-full object-cover border-4 border-white shadow-sm"
                                src={`https://ui-avatars.com/api/?name=${displayCustomer.name}&background=random&color=fff&size=200`}
                                alt={displayCustomer.name}
                            />
                            <div>
                                <h3 className="text-xl font-medium text-gray-900">{displayCustomer.name}</h3>
                                <p className="text-sm text-gray-500">Member since {displayCustomer.dateJoined}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-700`}>
                                        {displayCustomer.status.toUpperCase()}
                                    </span>
                                    <div className="flex items-center gap-1 text-amber-500 text-sm">
                                        <FaStar /> <span className="font-medium text-gray-700">{displayCustomer.rating}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button className="text-gray-400 hover:text-gray-600">
                            <FiMoreVertical size={20} />
                        </button>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 bg-white rounded-xl border-none shadow-sm overflow-hidden relative min-h-[90px] flex flex-col justify-center">
                            <div className="absolute right-[-5px] top-[-5px] opacity-10 text-gray-400">
                                <FaExchangeAlt size={50} />
                            </div>
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Total Volume</p>
                            <p className="text-lg font-bold text-gray-900">{isFetching ? "..." : `₦${displayCustomer.totalVolume.toLocaleString()}`}</p>
                        </div>
                        <div className="p-4 bg-white rounded-xl border-none shadow-sm overflow-hidden relative min-h-[90px] flex flex-col justify-center">
                            <div className="absolute right-[-5px] top-[-5px] opacity-10 text-gray-400">
                                <FaExchangeAlt size={50} />
                            </div>
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Transactions</p>
                            <p className="text-lg font-bold text-gray-900">{isFetching ? "..." : displayCustomer.totalTransactions}</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-xl border-none shadow-sm overflow-hidden relative min-h-[90px] flex flex-col justify-center">
                            <div className="absolute right-[-5px] top-[-5px] opacity-10 text-green-600">
                                <FaArrowDown size={50} />
                            </div>
                            <p className="text-[10px] text-green-600 uppercase font-bold tracking-wider mb-1">Successful</p>
                            <p className="text-lg font-bold text-gray-900">{isFetching ? "..." : displayCustomer.successfulTransactions}</p>
                        </div>
                        <div className="p-4 bg-red-50 rounded-xl border-none shadow-sm overflow-hidden relative min-h-[90px] flex flex-col justify-center">
                            <div className="absolute right-[-5px] top-[-5px] opacity-10 text-red-600">
                                <FaArrowUp size={50} />
                            </div>
                            <p className="text-[10px] text-red-600 uppercase font-bold tracking-wider mb-1">Failed</p>
                            <p className="text-lg font-bold text-gray-900">{isFetching ? "..." : displayCustomer.failedTransactions}</p>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Customer Information</h4>
                        <div className="grid grid-cols-1 gap-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                                    <FaEnvelope />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Email Address</p>
                                    <p className="text-sm font-medium text-gray-900">{isFetching ? "..." : displayCustomer.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                                    <FaPhone />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Phone Number</p>
                                    <p className="text-sm font-medium text-gray-900">{isFetching ? "..." : displayCustomer.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                                    <FaMapMarkerAlt />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Address</p>
                                    <p className="text-sm font-medium text-gray-900">{isFetching ? "..." : displayCustomer.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Recent Transactions</h4>
                            <button className="text-xs font-semibold text-green-700 hover:text-green-800">View All</button>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Description</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {mockTransactions.length > 0 ? (
                                        mockTransactions.map((trx, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 text-xs text-gray-900 font-medium">
                                                    <div className="flex items-center gap-2">
                                                        {trx.type === 'Deposit' && <FaArrowDown className="text-green-500" size={10} />}
                                                        {trx.type === 'Withdrawal' && <FaArrowUp className="text-red-500" size={10} />}
                                                        {trx.type === 'Transfer' && <FaExchangeAlt className="text-blue-500" size={10} />}
                                                        {trx.type}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-600 max-w-[150px] truncate">{trx.description}</td>
                                                <td className="px-4 py-3 text-xs text-gray-500">{trx.date}</td>
                                                <td className="px-4 py-3 text-xs">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${getStatusBadge(trx.status)}`}>
                                                        {trx.status.charAt(0).toUpperCase() + trx.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className={`px-4 py-3 text-xs font-medium text-right ${trx.type === 'Deposit' ? 'text-green-600' : 'text-gray-900'}`}>
                                                    {trx.type === 'Deposit' ? '+' : ''}₦{trx.amount.toLocaleString()}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                                                <div className="flex flex-col items-center justify-center space-y-3">
                                                    <div className="bg-gray-50 p-4 rounded-full">
                                                        <FaFileInvoiceDollar className="text-gray-400 text-3xl" />
                                                    </div>
                                                    <p className="text-sm font-medium">No recent transactions</p>
                                                    <p className="text-xs text-gray-400 max-w-[200px] mx-auto">This customer hasn't made any transactions yet.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-4">
                    <button className="flex-1 bg-red-50 border border-red-200 text-red-700 font-medium py-2.5 rounded-lg hover:bg-red-100 transition-colors shadow-sm">
                        Emergency Block
                    </button>
                    <button
                        onClick={() => navigate(`/customers/${displayCustomer.id}`)}
                        className="flex-1 bg-green-800 text-white font-medium py-2.5 rounded-lg hover:bg-green-900 transition-colors shadow-sm"
                    >
                        View Full Details
                    </button>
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
    const pageSize = 10;

    const { data: customersData, isLoading, isFetching, refetch } = useFetchCustomersQuery({ page, pageSize });
    const [createCustomer, { isLoading: isCreating }] = useCreateCustomerMutation();

    const handleAddCustomerSubmit = async (values: any) => {
        try {
            await createCustomer(values).unwrap();
            message.success("Customer added successfully!");
            setIsAddModalOpen(false);
        } catch (error: any) {
            console.error("Failed to add customer:", error);
            message.error(error?.data?.message || "Failed to add customer. Please try again.");
        }
    };

    const handleExportCSV = () => {
        const dataToExport = customers.map(c => ({
            'Customer ID': c.id,
            'Name': c.name,
            'Email': c.email,
            'Phone': c.phone,
            'Status': c.status.toUpperCase(),
            'Balance (NGN)': c.balance,
            'Total Volume (NGN)': c.totalVolume,
            'Transactions': c.totalTransactions,
            'Date Joined': c.dateJoined
        }));
        exportToCSV(dataToExport, 'Merchant_Customers_List');
    };

    const handleViewCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsDrawerOpen(true);
    };

    const customers: Customer[] = (customersData?.data?.items || []).map((c: any) => ({
        id: c.id || "N/A",
        name: c.customer_Name || c.business_Name || "N/A",
        account_number: c.account_number || "N/A",
        email: c.email || "N/A",
        phone: c.phone_number || "N/A",
        status: (c.status?.toLowerCase() as Customer["status"]) || "active",
        dateJoined: c.date_time_created || "N/A",
        balance: c.balance || 0,
        totalVolume: c.totalVolume || 0,
        totalTransactions: c.totalTransactions || 0,
        successfulTransactions: c.successfulTransactions || 0,
        failedTransactions: c.failedTransactions || 0,
        address: c.address || "N/A",
        rating: c.rating || 5.0,
        tier: c.tier,
        date_of_birth: c.date_of_birth
    }));

    return (
        <div className="px-6 space-y-8 min-h-screen bg-transparent">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-medium tracking-wide">All Customers</h3>
                    <p className="text-sm text-gray-600">Monitor and manage all your merchant transactions seamlessly.</p>
                </div>
                <Space wrap>
                    <Button
                        icon={<FiRefreshCcw className={isFetching ? "animate-spin" : ""} />}
                        onClick={() => refetch()}
                        loading={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        type="primary"
                        className="!bg-[#01491d] flex items-center gap-2"
                        icon={<FiPlus />}
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Add Customer
                    </Button>
                    <Button
                        type="default"
                        className="flex items-center gap-2"
                        icon={<FaFileInvoiceDollar />}
                        onClick={handleExportCSV}
                    >
                        Export
                    </Button>
                </Space>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <StatCard
                    title="Total Customers"
                    value="3,031"
                    icon={<FaUserTag size={80} />}
                    iconColor="text-green-600"
                    trend="+4.2%"
                />
                <StatCard
                    title="Active Customers"
                    value="2,012"
                    icon={<HiUsers size={80} />}
                    iconColor="text-green-600"
                    trend="+2.1%"
                />
                <StatCard
                    title="Blocked Customers"
                    value="512"
                    icon={<FaUsersSlash size={80} />}
                    iconColor="text-red-600"
                    trend="-1.5%"
                />
            </div>

            {/* Table Section */}
            <div className="grid grid-cols-1 gap-6">
                <CustomerTable
                    customers={customers}
                    onViewCustomer={handleViewCustomer}
                    setIsFilterModalOpen={setIsFilterModalOpen}
                    isLoading={isLoading}
                    page={page}
                    pageSize={pageSize}
                    totalCount={customersData?.data?.totalCount || 0}
                    onNextPage={() => setPage(prev => prev + 1)}
                    onPrevPage={() => setPage(prev => Math.max(1, prev - 1))}
                />
            </div>

            {/* Drawer */}
            <CustomerDrawer
                customer={selectedCustomer}
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
            />

            {/* Filter Modal */}
            <FilterModal
                visible={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                onApply={() => setIsFilterModalOpen(false)}
                onReset={() => { }}
                type="customers"
            />

            {/* Add Customer Modal */}
            <AddCustomerModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSubmit={handleAddCustomerSubmit}
                isLoading={isCreating}
            />
        </div>
    );
};

export default AllCustomers;
