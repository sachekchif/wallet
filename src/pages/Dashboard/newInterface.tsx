import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoIosArrowDown, IoIosArrowUp, IoIosWallet } from "react-icons/io";
import { FaRegCopy, FaArrowUp, FaMoneyBillTransfer, FaUserTag } from "react-icons/fa6";

import { FiArrowDown, FiArrowUp, FiRefreshCcw } from "react-icons/fi";

import { useGetDashboardStatsQuery } from "../../store/api/statsApi";
import { useGetTransactionsQuery } from "../../store/api/transactionsApi";
import { useFetchProfileDetailsQuery } from "../../store/api/profileApi";


// Base pulsing animation component
const SkeletonPulse = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
);

const AccountCardSkeleton = () => (
  <div className="bg-white border border-gray-200 shadow-xs rounded-xl px-4 py-5 flex flex-col gap-5 h-full">
    <div className="flex flex-col gap-2">
      <SkeletonPulse className="h-3 w-24" />
      <SkeletonPulse className="h-8 w-40" />
      <SkeletonPulse className="h-3 w-32 mt-2" />
    </div>
    <div className="mt-auto pt-4 flex flex-col gap-2">
      <SkeletonPulse className="h-3 w-20" />
      <SkeletonPulse className="h-4 w-32" />
    </div>
  </div>
);

const FlowCardSkeleton = () => (
  <div className="bg-white border border-gray-200 shadow-xs rounded-lg px-4 py-4 flex flex-col justify-between h-full">
    <div className="flex justify-between items-start">
      <SkeletonPulse className="h-5 w-32" />
      <SkeletonPulse className="h-8 w-24" />
    </div>
    <div className="mt-8">
      <SkeletonPulse className="h-10 w-24" />
      <SkeletonPulse className="h-4 w-40 mt-2" />
    </div>
  </div>
);

const CustomersCardSkeleton = () => (
  <div className="bg-white border border-gray-200 shadow-xs rounded-lg p-4 flex flex-col gap-4 h-full">
    <div className="flex items-center gap-2">
      <SkeletonPulse className="h-5 w-5 rounded-full" />
      <SkeletonPulse className="h-4 w-24" />
    </div>
    <div className="space-y-4">
      <div>
        <SkeletonPulse className="h-8 w-20" />
        <SkeletonPulse className="h-3 w-28 mt-2" />
      </div>
      <div className="pt-3 border-t border-gray-100">
        <SkeletonPulse className="h-4 w-12" />
        <SkeletonPulse className="h-3 w-20 mt-1" />
      </div>
    </div>
  </div>
);

const TransactionTableSkeleton = ({ title }: { title: string }) => (
  <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
    <div className="flex justify-between items-center px-4 py-3 border-b border-gray-200">
      <h3 className="text-md font-medium text-gray-900">{title}</h3>
      <SkeletonPulse className="h-4 w-12" />
    </div>
    <div className="p-3 space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex justify-between items-center py-1">
          <div className="flex items-center gap-3">
            <SkeletonPulse className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <SkeletonPulse className="h-4 w-32" />
              <SkeletonPulse className="h-3 w-20" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <SkeletonPulse className="h-5 w-24" />
            <SkeletonPulse className="h-8 w-8" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const RecentTransactionsTableSkeleton = () => (
  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
    <div className="p-5 border-b border-gray-100 flex justify-between items-center">
      <SkeletonPulse className="h-6 w-40" />
      <SkeletonPulse className="h-4 w-16" />
    </div>
    <div className="p-5 space-y-4">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="flex justify-between items-center py-2">
          <SkeletonPulse className="h-10 w-full" />
        </div>
      ))}
    </div>
  </div>
);

interface AccountCardProps {
  type: string;
  number: string;
  balance: number;
  bookBalance?: number;
  allAccounts: Array<{
    type: string;
    number: string;
    balance: number;
  }>;
  small?: boolean;
}

interface Transaction {
  id: string;
  name: string;
  date: string;
  amount: number;
  type: "credit" | "debit";
  narration?: string;
  status?: string;
}

interface CustomerStats {
  total: number;
  today: number;
}

const AccountCard = ({
  number,
  balance,
  bookBalance = 0,
  small = false,
}: AccountCardProps) => {


  // Format balance with smaller decimal part
  const formatBalance = (amount: number | string) => {
    const numAmount = Number(amount || 0);
    const parts = numAmount.toFixed(2).split('.');
    return (
      <>
        <span className="text-2xl sm:text-3xl">₦{parseInt(parts[0]).toLocaleString()}</span>
        <span className="text-xl">.{parts[1]}</span>
      </>
    );
  };

  return (
    <div
      className={`relative bg-gradient-to-br from-[#005D30] to-[#011E10] shadow-sm text-white rounded-xl px-4 py-5 flex flex-col gap-5 overflow-hidden ${small ? "!gap-3" : ""
        }`}
    >
      <IoIosWallet className="absolute -bottom-18 -right-6 opacity-20 w-40 h-40 pointer-events-none" />

      {/* Background Pattern - removed as per requirement for other cards */}
      {!small && (
        <div className="absolute inset-0 border-2 border-green-600 rounded-xl opacity-20"></div>
      )}

      {/* Account Info Section */}
      <div className="flex flex-col items-start justify-between h-full z-10">
        <div className="flex justify-between w-full">
          {/* Balance Display */}
          <div className="w-full">
            <div className="text-xs text-green-50 mb-1">Available Balance</div>
            <div className="font-bold flex items-baseline">
              {formatBalance(balance)}
            </div>

            {/* Book Balance */}
            <div className="mt-2">
              <div className="flex items-center">
                <span className="text-xs text-green-100">Current balance: </span>
                <span className="text-xs font-medium ml-2">
                  {" "}₦{Number(bookBalance || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* {!small && (
            <button className="bg-white text-green-700 h-fit hover:bg-green-50 font-semibold px-3 py-2 rounded-sm text-xs transition-colors">
              Withdraw
            </button>
          )} */}
        </div>

        {/* Account Number with Copy Icon */}
        <div className="flex flex-col items-start gap-1 rounded-lg w-full mt-4">
          <span className="text-xs font-medium">Account number:</span>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {number}{" "}
            <FaRegCopy className="cursor-pointer hover:text-green-300 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Flow Card Component - Updated version
interface FlowCardProps {
  inflowAmount: number;
  outflowAmount: number;
}

const FlowCard = ({ inflowAmount, outflowAmount }: FlowCardProps) => {
  const [activeTab, setActiveTab] = useState<"inflow" | "outflow">("inflow");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = [
    { value: "inflow" as const, label: "Inflow", icon: <FiArrowDown size={12} className="hover:!text-white" /> },
    { value: "outflow" as const, label: "Outflow", icon: <FiArrowUp size={12} className="hover:!text-white" /> },
  ];

  const activeOption = options.find(opt => opt.value === activeTab);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative border border-gray-200 shadow-xs bg-white text-white rounded-lg px-4 py-4 flex flex-col justify-between overflow-hidden">
      {/* Header Section */}
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-2 ">
          <span className="text-black text-md font-medium">Transactions today</span>

        </div>

        {/* Modern Minimal Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="group flex items-center gap-2 bg-green-800 text-white hover:text-gray-900 text-xs font-medium px-3 py-2 rounded-sm transition-all duration-200 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {activeOption?.icon}
              <span className={activeTab === "inflow" ? "text-white" : "text-white"}>
                {activeOption?.label}
              </span>
            </span>
            <div className="transition-transform duration-200 group-hover:translate-y-0.5">
              {isDropdownOpen ? (
                <IoIosArrowUp className="w-3.5 h-3.5 text-white" />
              ) : (
                <IoIosArrowDown className="w-3.5 h-3.5 text-white" />
              )}
            </div>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50 overflow-hidden">
              {options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setActiveTab(option.value);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${activeTab === option.value
                    ? "bg-green-50 text-green-700 font-medium"
                    : "text-gray-700 hover:bg-gray-50"
                    }`}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Transaction Amount Display */}
      <div>
        <div className="font-bold text-gray-900">
          <div className="text-3xl">
            ₦{activeTab === "inflow" ?
              Number(inflowAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) :
              Number(outflowAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="text-sm text-gray-600 mt-2 flex items-center gap-1">

          <div className="text-sm font-medium text-gray-700">
            Total {activeTab === "inflow" ? "Received" : "Sent"} Today
          </div>
        </div>
      </div>

      <FaMoneyBillTransfer className="absolute -bottom-8 -right-6 opacity-20 w-30 h-30 pointer-events-none text-amber-500" />

    </div>
  );
};

// Customers Card Component
interface CustomersCardProps {
  stats: CustomerStats;
}

const CustomersCard = ({ stats }: CustomersCardProps) => {
  const navigate = useNavigate();
  return (
    <div className="relative border border-gray-200 shadow-xs bg-white rounded-lg p-4 flex flex-col gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2">
        <FaUserTag className="text-black w-5 h-5" />
        <div className="text-sm font-medium text-black">Customers</div>
      </div>

      {/* Stats Display */}
      <div className="space-y-3">
        <div>
          <div className="text-2xl font-bold text-gray-900">
            {stats.total.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Customers</div>
        </div>
        <div className="pt-3 border-t border-blue-100">
          <div className="text-sm font-semibold text-green-600">
            +{stats.today.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600">New Today</div>
        </div>
      </div>

      {/* View All Button */}
      <button
        onClick={() => navigate("/customers")}
        className="absolute top-4 right-4 bg-green-800 text-white hover:bg-green-700 font-medium px-3 py-2 rounded-sm text-xs border cursor-pointer"
      >
        View All
      </button>
    </div>
  );
};

// Transaction Table Component
interface TransactionTableProps {
  title: string;
  type: "pending" | "failed";
  transactions: Transaction[];
}

const TransactionTable = ({
  title,
  type,
  transactions,
}: TransactionTableProps) => {

  const getEscalateButtonColor = () => {
    return type === "pending" ? "bg-yellow-500" : "bg-red-500";
  };

  // Get amount color based on table type
  const getAmountColor = (transactionType: "credit" | "debit") => {
    if (type === "pending") {
      return transactionType === "credit" ? "text-yellow-600" : "text-yellow-600";
    } else {
      return transactionType === "credit" ? "text-red-600" : "text-red-600";
    }
  };

  const formatTransactionAmount = (amount: number | string, transactionType: string) => {
    const numAmount = Number(amount || 0);
    const parts = numAmount.toFixed(2).split('.');
    const formatted = (
      <div className="flex items-baseline">
        <span className="text-sm">₦</span>
        <span className="text-base">{parseInt(parts[0]).toLocaleString()}</span>
        <span className="text-xs">.{parts[1]}</span>
      </div>
    );
    return transactionType === "debit" ? (
      <div className="flex items-baseline">
        <span className="text-sm mr-1">-</span>
        {formatted}
      </div>
    ) : formatted;
  };

  return (
    <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
      <div className="flex justify-between items-center px-4 py-3 border-b border-gray-200">
        <h3 className="text-md font-medium tracking-wide text-gray-900">{title}</h3>
        <button className="relative overflow-hidden text-green-500 hover:text-green-600 font-semibold underline text-sm px-3 py-1 rounded group">
          <span className="relative z-10 text-xs">View All</span>
          <div
            className={`absolute inset-0 w-0 group-hover:w-full transition-all duration-300 ease-out`}
          ></div>
        </button>
      </div>
      <div className={`space-y-0 min-h-[160px] flex flex-col ${transactions.length === 0 ? "justify-center" : "justify-start"}`}>
        {transactions.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center h-full">
            <div className="bg-green-50 p-4 rounded-full mb-3 inline-flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
              </svg>
            </div>
            <p className="text-gray-900 font-medium text-sm">No transactions found</p>
          </div>
        ) : (
          transactions.map((transaction, index) => (
            <div key={transaction.id}>
              <div className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                <div className="flex items-center gap-3">

                  <div>
                    <div className="font-medium text-sm text-gray-900">
                      {transaction.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {transaction.date}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div
                      className={`font-medium ${getAmountColor(transaction.type)}`}
                    >
                      {formatTransactionAmount(
                        transaction.amount,
                        transaction.type
                      )}
                    </div>
                  </div>
                  <div className="relative group inline-block">
                    <button className="relative overflow-hidden border border-gray-300 text-gray-600 hover:text-white text-xs p-1 rounded-md flex items-center justify-center w-8 h-8 hover:shadow-md transition-shadow duration-200">
                      <span className="flex items-center justify-center z-10">
                        <FaArrowUp className="w-4 h-4" />
                      </span>
                      <div
                        className={`absolute inset-0 ${getEscalateButtonColor()} w-0 group-hover:w-full transition-all duration-300 ease-out`}
                      ></div>
                    </button>
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-gray-800 text-white text-xs font-medium rounded-md shadow-lg hidden group-hover:block whitespace-nowrap">
                      Escalate
                    </span>
                  </div>
                </div>
              </div>
              {index < transactions.length - 1 && (
                <div className="border-t border-gray-200"></div>
              )}
            </div>
          )))}
      </div>
    </div>
  );
};


// Recent Transactions Table Component
interface RecentTransactionsTableProps {
  transactions: Transaction[];
}

const RecentTransactionsTable = ({
  transactions,
}: RecentTransactionsTableProps) => {
  const navigate = useNavigate();
  const formatAmount = (amount: number | string, type: "credit" | "debit") => {
    const numAmount = Number(amount || 0);
    const parts = numAmount.toFixed(2).split('.');
    return (
      <div className={`flex items-baseline font-medium ${type === "credit" ? "text-green-600" : "text-red-600"}`}>
        <span className="text-sm mr-1">₦</span>
        <span className="text-base">{parseInt(parts[0]).toLocaleString()}</span>
        <span className="text-xs">.{parts[1]}</span>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
      <div className="p-5 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-md font-medium tracking-wide text-gray-900">
          Recent Transactions
        </h3>
        <button
          onClick={() => navigate("/transactions")}
          className="text-sm font-semibold text-green-600 hover:text-green-700 underline"
        >
          View All
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-[#F8FAF9]">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                NAME
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                DATE
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                NARRATION
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                TYPE
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                STATUS
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                AMOUNT
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100 border-t border-gray-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="bg-green-50 p-5 rounded-full inline-flex items-center justify-center text-green-600">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                        <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                      </svg>
                    </div>
                    <p className="text-gray-900 font-semibold text-base">No recent transactions</p>
                  </div>
                </td>
              </tr>
            ) : (
              transactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {transaction.name}
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-400">
                    {transaction.date}
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-sm text-gray-600 max-w-[200px] truncate" title={transaction.narration}>
                      {transaction.narration || "N/A"}
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${transaction.type === "credit" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                        {transaction.type === "credit" ? (
                          <FiArrowDown className="w-3.5 h-3.5" />
                        ) : (
                          <FaArrowUp className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <span className={`text-sm font-medium ${transaction.type === "credit" ? "text-green-600" : "text-red-500"}`}>
                        {transaction.type === "credit" ? "Credit" : "Debit"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${transaction.status?.toLowerCase() === "successful" || "walletTreated"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                      }`}>
                      {transaction.status == "walletTreated" || "walletcompleted" ? "Completed" : transaction.status || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    {formatAmount(transaction.amount, transaction.type)}
                  </td>
                  {/* <td className="px-6 py-5 whitespace-nowrap text-right">
                    <button
                      onClick={() => navigate(`/transactions/${transaction.id}`)}
                      className="text-sm font-medium text-green-600 hover:text-green-700 bg-gray-100 px-3 py-1.5 rounded-md hover:bg-green-50 transition-colors"
                    >
                      View Details
                    </button>
                  </td> */}
                </tr>
              )))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Main Wallet Overview Component
const WalletOverview = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const { data: statsData, isLoading: isStatsLoading, error: statsError, refetch: refetchStats } = useGetDashboardStatsQuery();
  const { data: transactionsData, isLoading: isTransactionsLoading, error: transactionsError, refetch: refetchTransactions } = useGetTransactionsQuery();
  const { data: profileResponse, isLoading: isProfileLoading, refetch: refetchProfile } = useFetchProfileDetailsQuery();

  const isLoading = isStatsLoading || isTransactionsLoading || isProfileLoading;

  if (statsError || transactionsError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Failed to load dashboard data</h2>
          <p className="text-gray-500">Please try refreshing the page or contact support.</p>
        </div>
      </div>
    );
  }

  const dashboardStats = statsData?.data;
  const allTransactions = transactionsData?.data?.items || [];

  const sampleAccounts = [
    {
      type: "Main Account",
      number: dashboardStats?.accountNumber || "N/A",
      balance: dashboardStats?.collectionsAccountBalance?.available_balance || 0
    },
  ];

  const pendingTransactions = allTransactions
    .filter(t => t.status.toLowerCase().includes('pending'))
    .map(t => ({
      id: t.id,
      name: t.transaction_type?.toLowerCase() === 'credit' ? t.originator_account_name : t.beneficiary_account_name,
      date: new Date(t.date_created_time).toLocaleDateString(),
      amount: t.amount,
      type: 'credit' as const,
      narration: t.narration,
      status: t.status
    }));

  const failedTransactions = allTransactions
    .filter(t => t.status.toLowerCase().includes('failed'))
    .map(t => ({
      id: t.id,
      name: t.transaction_type?.toLowerCase() === 'credit' ? t.originator_account_name : t.beneficiary_account_name,
      date: new Date(t.date_created_time).toLocaleDateString(),
      amount: t.amount,
      type: 'debit' as const,
      narration: t.narration,
      status: t.status
    }));

  const recentTransactions = allTransactions.slice(0, 5).map(t => ({
    id: t.id,
    name: t.transaction_type?.toLowerCase() === 'credit' ? t.originator_account_name : t.beneficiary_account_name,
    date: new Date(t.date_created_time).toLocaleDateString(),
    amount: t.amount,
    type: t.transaction_type?.toLowerCase() === 'credit' ? 'credit' as const : 'debit' as const,
    narration: t.narration,
    status: t.status
  }));

  const customerStats = {
    total: dashboardStats?.newCustomersToday?.total_customers || 0,
    today: dashboardStats?.newCustomersToday?.total_new_customers_today || 0,
  };

  const userName = profileResponse?.data?.userInfo?.fullName || "Majekodunmi";

  const isRefreshing = isStatsLoading || isTransactionsLoading || isProfileLoading;

  const handleRefresh = async () => {
    setIsSpinning(true);
    const startTime = Date.now();
    try {
      await Promise.all([
        refetchStats(),
        refetchTransactions(),
        refetchProfile()
      ]);
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 3000 - elapsedTime);
      setTimeout(() => setIsSpinning(false), remainingTime);
    }
  };

  return (
    <div className="px-6 py-4 space-y-6  min-h-screen bg-white">
      <div>

        <div className="flex justify-between items-center mb-3">
          {isLoading ? (
            <SkeletonPulse className="h-7 w-48 sm:w-64" />
          ) : (
            <h1 className="text-sm sm:text-xl font-normal text-gray-900">Welcome, <br className="block sm:hidden" /><span className="font-medium">{userName}</span></h1>
          )}
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg border border-gray-200 transition-colors"
          >
            <FiRefreshCcw className={`w-4 h-4 ${isSpinning || isRefreshing ? "animate-spin" : ""}`} />
            <span className="text-xs font-medium">Refresh</span>
          </button>
        </div>

        {/* Top Cards Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <>
              <AccountCardSkeleton />
              <FlowCardSkeleton />
              <CustomersCardSkeleton />
            </>
          ) : (
            <>
              <AccountCard
                type="Main Account"
                number={dashboardStats?.accountNumber || "N/A"}
                balance={dashboardStats?.collectionsAccountBalance?.available_balance || 0}
                bookBalance={dashboardStats?.collectionsAccountBalance?.current_balance || 0}
                allAccounts={sampleAccounts}
              />

              <FlowCard
                inflowAmount={dashboardStats?.totalInflowToday?.total_inflow_today || 0}
                outflowAmount={dashboardStats?.totalOutflowToday?.total_outflow_today || 0}
              />
              <CustomersCard stats={customerStats} />
            </>
          )}
        </div>
      </div>

      {/* Pending and Failed Transactions Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <>
            <TransactionTableSkeleton title="Pending Transactions" />
            <TransactionTableSkeleton title="Failed Transactions" />
          </>
        ) : (
          <>
            <TransactionTable
              title="Pending Transactions"
              type="pending"
              transactions={pendingTransactions}
            />
            <TransactionTable
              title="Failed Transactions"
              type="failed"
              transactions={failedTransactions}
            />
          </>
        )}
      </div>

      {/* Recent Transactions Table */}
      {isLoading ? (
        <RecentTransactionsTableSkeleton />
      ) : (
        <RecentTransactionsTable transactions={recentTransactions} />
      )}
    </div>
  );
};

export default WalletOverview;