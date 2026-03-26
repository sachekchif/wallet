import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaUserTag, FaSearch, FaFilter, FaPhone, FaEnvelope, FaExchangeAlt, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { FaFileInvoiceDollar } from "react-icons/fa6";
import { FiRefreshCcw, FiX, FiPlus } from "react-icons/fi";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { Button, Select, Space, message, Badge } from "antd";
import FilterModal from "../../components/common/FilterModal";
import AddCustomerModal from "../../components/Dashboard/AddCustomerModal";
import { useFetchCustomersQuery, useCreateCustomerMutation, useFetchCustomerQuery } from "../../store/api/customersApi";
import { useGetTransactionsQuery } from "../../store/api/transactionsApi";

interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: "active" | "inactive" | "blocked";
    dateJoined: string;
    balance: number;
    account_number?: string;
    tier?: number;
    address?: string;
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
}: any) => {
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    const avatarColors = ['bg-green-800', 'bg-purple-600', 'bg-blue-600', 'bg-amber-600', 'bg-indigo-600'];
    const getAvatarBg = (id: string) => {
        const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return avatarColors[index % avatarColors.length];
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><FaSearch className="text-gray-400" /></div>
                    <input type="text" placeholder="Search by name, email, or ID..." className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-green-500" />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Select defaultValue="all" className="w-full sm:w-40 h-[42px]" options={[{ value: 'all', label: 'All Statuses' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }, { value: 'blocked', label: 'Blocked' }]} />
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 h-[42px]" onClick={() => setIsFilterModalOpen(true)}>
                        <FaFilter className="text-gray-400" /><span>More Filters</span>
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-[#F8FAF9]">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Customer Name</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Email</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Phone</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Account Number</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Tier</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Date Joined</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase">Actions</th>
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
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className={`h-10 w-10 flex-shrink-0 rounded-full flex items-center justify-center text-white text-sm font-bold ${getAvatarBg(customer.id)}`}>{getInitials(customer.name)}</div>
                                            <div className="ml-4">
                                                <div className="text-sm font-bold text-gray-900 leading-tight">{customer.name}</div>
                                                <div className="text-[10px] text-gray-400 mt-0.5">ID: {customer.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 whitespace-nowrap"><div className="text-sm text-gray-400">{customer.email}</div></td>
                                    <td className="px-6 py-5 whitespace-nowrap"><div className="text-sm text-gray-400">{customer.phone}</div></td>
                                    <td className="px-6 py-5 whitespace-nowrap"><div className="text-sm text-gray-900 font-medium">{customer.account_number}</div></td>
                                    <td className="px-6 py-5 whitespace-nowrap"><span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-700">Tier {customer.tier}</span></td>
                                    <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-400">{new Date(customer.dateJoined).toLocaleDateString()}</td>
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <button onClick={() => onViewCustomer(customer)} className="text-gray-400 hover:text-gray-600 px-3 py-1.5 rounded-lg bg-[#F3F4F6] text-xs font-semibold">Details</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50 text-sm text-gray-500">
                <div>Showing <span className="font-medium">{(page - 1) * pageSize + 1}</span> - <span className="font-medium">{Math.min(page * pageSize, totalCount)}</span> of <span className="font-medium">{totalCount}</span></div>
                <div className="flex gap-2">
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50" onClick={onPrevPage} disabled={page === 1}><IoIosArrowBack /></button>
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50" onClick={onNextPage} disabled={page * pageSize >= totalCount}><IoIosArrowForward /></button>
                </div>
            </div>
        </div>
    );
};

const CustomerDrawer = ({ customer, isOpen, onClose }: { customer: Customer | null, isOpen: boolean, onClose: () => void }) => {
    const drawerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const { data: queryData } = useFetchCustomerQuery(customer?.id || "", { skip: !isOpen || !customer?.id });
    const { data: trxData, isFetching: isFetchingTrx } = useGetTransactionsQuery(customer?.id ? { customerId: customer.id } : undefined, { skip: !isOpen || !customer?.id });

    const apiCustomer: any = queryData?.data;
    const displayCustomer = apiCustomer ? {
        id: apiCustomer.id || customer?.id,
        name: apiCustomer.customer_Name || apiCustomer.business_Name || customer?.name,
        email: apiCustomer.email || customer?.email,
        phone: apiCustomer.phone_number || customer?.phone,
        status: (apiCustomer.status?.toLowerCase() as Customer["status"]) || customer?.status || "active",
        dateJoined: apiCustomer.date_time_created || customer?.dateJoined,
        balance: apiCustomer.balance ?? 0,
        address: apiCustomer.address || "N/A",
        tier: apiCustomer.tier,
        account_number: apiCustomer.account_number
    } : { ...customer, balance: customer?.balance ?? 0 };

    const transactions = trxData?.data?.items || [];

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
                        <div>
                            <h3 className="text-xl font-medium text-gray-900">{displayCustomer.name}</h3>
                            <p className="text-sm text-gray-500">Tier {displayCustomer.tier} • Member since {new Date(displayCustomer.dateJoined).toLocaleDateString()}</p>
                            <Badge status={displayCustomer.status === 'active' ? 'success' : 'error'} text={(displayCustomer.status || 'ACTIVE').toUpperCase()} className="mt-2" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                            <FaExchangeAlt className="absolute right-[-10px] top-[-10px] opacity-10 text-gray-400" size={50} />
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Account Balance</p>
                            <p className="text-lg font-bold text-gray-900">₦{(displayCustomer.balance ?? 0).toLocaleString()}</p>
                        </div>
                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                            <FaUserTag className="absolute right-[-10px] top-[-10px] opacity-10 text-gray-400" size={50} />
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Account Number</p>
                            <p className="text-lg font-bold text-gray-900">{displayCustomer.account_number}</p>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Contact Information</h4>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3"><div className="h-9 w-9 bg-gray-50 rounded flex items-center justify-center text-gray-400"><FaEnvelope /></div><div><p className="text-xs text-gray-500">Email</p><p className="text-sm font-medium">{displayCustomer.email}</p></div></div>
                            <div className="flex items-center gap-3"><div className="h-9 w-9 bg-gray-50 rounded flex items-center justify-center text-gray-400"><FaPhone /></div><div><p className="text-xs text-gray-500">Phone</p><p className="text-sm font-medium">{displayCustomer.phone}</p></div></div>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Recent Transactions</h4>
                        </div>
                        <div className="border border-gray-100 rounded-xl overflow-hidden bg-white">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase">Type</th>
                                        <th className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="px-4 py-3 text-right text-[10px] font-semibold text-gray-500 uppercase">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {isFetchingTrx ? (
                                        <tr><td colSpan={3} className="px-4 py-8 text-center"><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-700 mx-auto"></div></td></tr>
                                    ) : transactions.length > 0 ? (
                                        transactions.map((trx: any) => (
                                            <tr key={trx.id} className="hover:bg-gray-50 cursor-pointer">
                                                <td className="px-4 py-3 text-xs flex items-center gap-2 font-medium">
                                                    {trx.transaction_type?.toLowerCase() === 'credit' ? <FaArrowDown className="text-green-500" size={10} /> : <FaArrowUp className="text-red-500" size={10} />}
                                                    {trx.transaction_type}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-500">{new Date(trx.date_created_time).toLocaleDateString()}</td>
                                                <td className={`px-4 py-3 text-xs font-bold text-right ${trx.transaction_type?.toLowerCase() === 'credit' ? 'text-green-600' : 'text-gray-900'}`}>₦{(trx.amount ?? 0).toLocaleString()}</td>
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
    const pageSize = 10;

    const { data: customersData, isLoading, isFetching, refetch } = useFetchCustomersQuery({ page, pageSize });
    const [createCustomer, { isLoading: isCreating }] = useCreateCustomerMutation();

    const handleAddCustomerSubmit = async (values: any) => {
        try {
            await createCustomer(values).unwrap();
            message.success("Customer added successfully!");
            setIsAddModalOpen(false);
        } catch (error: any) {
            message.error(error?.data?.message || "Failed to add customer.");
        }
    };

    const customers: Customer[] = (customersData?.data?.items || []).map((c: any) => ({
        id: c.id,
        name: c.customer_Name || c.business_Name || "N/A",
        account_number: c.account_number || "N/A",
        email: c.email || "N/A",
        phone: c.phone_number || "N/A",
        status: (c.status?.toLowerCase() as Customer["status"]) || "active",
        dateJoined: c.date_time_created || "N/A",
        tier: c.tier,
        balance: c.balance ?? 0
    }));

    return (
        <div className="px-6 space-y-8 min-h-screen bg-transparent">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-medium tracking-wide">All Customers</h3>
                    <p className="text-sm text-gray-600">Monitor and manage all your merchant transactions seamlessly.</p>
                </div>
                <Space wrap>
                    <Button icon={<FiRefreshCcw className={isFetching ? "animate-spin" : ""} />} onClick={() => refetch()} loading={isLoading}>Refresh</Button>
                    <Button type="primary" className="!bg-[#01491d] flex items-center gap-2" icon={<FiPlus />} onClick={() => setIsAddModalOpen(true)}>Add Customer</Button>
                    <Button type="default" icon={<FaFileInvoiceDollar />} onClick={() => {}}>Export</Button>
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
                onNextPage={() => setPage(prev => prev + 1)}
                onPrevPage={() => setPage(prev => Math.max(1, prev - 1))}
            />

            <CustomerDrawer customer={selectedCustomer} isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
            <FilterModal visible={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} onApply={() => setIsFilterModalOpen(false)} onReset={() => { }} type="customers" />
            <AddCustomerModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSubmit={handleAddCustomerSubmit} isLoading={isCreating} />
        </div>
    );
};

export default AllCustomers;
