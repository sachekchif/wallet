import { useParams, useNavigate } from "react-router-dom";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaStar, FaArrowLeft, FaBan, FaExchangeAlt, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { FiDownload } from "react-icons/fi";
import { useState } from "react";

// Reuse interfaces (in a real app these would be shared)
interface Transaction {
    id: string;
    type: "Deposit" | "Withdrawal" | "Transfer" | "Bill Payment";
    description: string;
    date: string;
    status: "successful" | "failed" | "pending";
    amount: number;
    method: "Bank Transfer" | "Card" | "Wallet";
}

const mockTransactions: Transaction[] = [
    { id: "TRX-8945", type: "Deposit", description: "Wallet Funding via Card", date: "12 Jan 2025", status: "successful", amount: 15000.00, method: "Card" },
    { id: "TRX-8946", type: "Transfer", description: "Transfer to John Doe", date: "10 Jan 2025", status: "failed", amount: 5000.00, method: "Wallet" },
    { id: "TRX-8947", type: "Bill Payment", description: "Electric Bill - AEDC", date: "08 Jan 2025", status: "pending", amount: 8500.00, method: "Wallet" },
    { id: "TRX-8948", type: "Withdrawal", description: "Withdrawal to GTBank", date: "05 Jan 2025", status: "successful", amount: 4500.00, method: "Bank Transfer" },
    { id: "TRX-8949", type: "Transfer", description: "Transfer from Sarah Smith", date: "02 Jan 2025", status: "successful", amount: 3500.00, method: "Wallet" },
    { id: "TRX-8950", type: "Deposit", description: "Wallet Funding", date: "28 Dec 2024", status: "successful", amount: 2000.00, method: "Bank Transfer" },
];

const CustomerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview");

    // Mock Customer Data (Simulating a fetch)
    const customer = {
        id: id || "CUST-3541",
        name: "Jane Cooper",
        email: "jane.cooper@example.com",
        phone: "+234 812 345 6789",
        status: "active",
        dateJoined: "Jan 12, 2024",
        balance: 150000.00,
        totalVolume: 450000.00,
        totalTransactions: 24,
        successfulTransactions: 20,
        failedTransactions: 4,
        address: "1600 Amphitheatre Parkway, CA, USA",
        rating: 4.8
    };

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

    return (
        <div className="px-6 py-6 space-y-6 min-h-screen bg-transparent">
            {/* Header / Nav */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600"
                    >
                        <FaArrowLeft />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Customer Details</h1>
                        <p className="text-sm text-gray-500">View and manage customer wallet information</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg font-medium hover:bg-red-100 transition-colors">
                        <FaBan />
                        <span>Block Wallet</span>
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                        <FiDownload />
                        <span>Export Statement</span>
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
                            <h2 className="text-xl font-bold text-gray-900">{customer.name}</h2>
                            <p className="text-sm text-gray-500 mb-2">{customer.id}</p>

                            <div className="flex items-center gap-2 mb-6">
                                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full uppercase">
                                    {customer.status}
                                </span>
                                <div className="flex items-center gap-1 text-amber-500 text-sm font-medium">
                                    <FaStar /> <span>{customer.rating}</span>
                                </div>
                            </div>

                            <div className="w-full grid grid-cols-2 gap-4 border-t border-gray-100 pt-6 text-left">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Wallet Balance</p>
                                    <p className="text-lg font-bold text-gray-900">₦{customer.balance.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Total Volume</p>
                                    <p className="text-lg font-bold text-gray-900">₦{customer.totalVolume.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Contact Information</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-50 rounded-lg text-gray-500">
                                    <FaEnvelope />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Email Address</p>
                                    <p className="text-sm font-medium text-gray-900">{customer.email}</p>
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
                                    <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
                                    <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-500 text-sm">
                                        Activity graph would go here
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900 mt-8">Latest Transactions</h3>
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
                                                {mockTransactions.slice(0, 3).map((trx) => (
                                                    <tr key={trx.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3 text-sm text-gray-900">{trx.id}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                {trx.type === 'Deposit' && <FaArrowDown className="text-green-500" size={12} />}
                                                                {trx.type === 'Withdrawal' && <FaArrowUp className="text-red-500" size={12} />}
                                                                {trx.type === 'Transfer' && <FaExchangeAlt className="text-blue-500" size={12} />}
                                                                {trx.type}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{trx.description}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-500">{trx.date}</td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(trx.status)}`}>
                                                                {trx.status}
                                                            </span>
                                                        </td>
                                                        <td className={`px-4 py-3 text-sm font-medium text-right ${trx.type === 'Deposit' ? 'text-green-600' : 'text-gray-900'}`}>
                                                            {trx.type === 'Deposit' ? '+' : ''}₦{trx.amount.toLocaleString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'transactions' && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-bold text-gray-900">Transaction History ({mockTransactions.length})</h3>
                                    </div>
                                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                                        <table className="min-w-full divide-y divide-gray-200 bg-white">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {mockTransactions.map((trx) => (
                                                    <tr key={trx.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3 text-sm text-gray-900">{trx.id}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                {trx.type === 'Deposit' && <FaArrowDown className="text-green-500" size={12} />}
                                                                {trx.type === 'Withdrawal' && <FaArrowUp className="text-red-500" size={12} />}
                                                                {trx.type === 'Transfer' && <FaExchangeAlt className="text-blue-500" size={12} />}
                                                                {trx.type}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{trx.description}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-500 text-center">{trx.method}</td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(trx.status)}`}>
                                                                {trx.status}
                                                            </span>
                                                        </td>
                                                        <td className={`px-4 py-3 text-sm font-medium text-right ${trx.type === 'Deposit' ? 'text-green-600' : 'text-gray-900'}`}>
                                                            {trx.type === 'Deposit' ? '+' : ''}₦{trx.amount.toLocaleString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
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
        </div>
    );
};

export default CustomerDetails;
