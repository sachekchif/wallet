import { useState } from "react";
import {
  Select,
  Button,
  Space,
  message
} from "antd";
import { useSearchParams } from "react-router-dom";
import {
  FiDownload,
  FiSearch,
  FiFilter,
  FiEye,
  FiRefreshCcw,
  FiCopy
} from "react-icons/fi";
import { FaFileInvoiceDollar, FaArrowDown, FaArrowUp } from "react-icons/fa";
import { exportToCSV, downloadReceipt } from "../../Utils/exportUtils";
import { useGetTransactionsQuery } from "../../store/api/transactionsApi";
import Loader from "../../components/Loader";
import TransactionDetailDrawer, { Transaction } from "../../components/Transactions/TransactionDetailDrawer";
import FilterModal from "../../components/common/FilterModal";

const TransactionsPage = () => {
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("customerId");
  const { data: transactionsData, isLoading: isTransactionsLoading, isFetching, refetch } = useGetTransactionsQuery(customerId ? { customerId } : undefined);

  const [isSpinning, setIsSpinning] = useState(false);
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

  const transactions = (transactionsData?.data?.items || []).map(t => ({
    id: t.id,
    reference: t.session_id || `REF-${t.id.substring(0, 8).toUpperCase()}`,
    customer: {
      name: t.transaction_type?.toLowerCase() === 'credit' ? t.originator_account_name : t.beneficiary_account_name,
      email: "customer@example.com"
    },
    type: t.transaction_type as any,
    amount: t.amount,
    fee: 0,
    total: t.amount,
    status: t.status.toLowerCase() as any,
    date: new Date(t.date_created_time).toLocaleString(),
    channel: "N/A",
    description: t.narration
  }));

  const handleExportReport = () => {
    const dataToExport = transactions.map(t => ({
      'Reference': t.reference,
      'Customer Name': t.customer.name,
      'Type': t.type,
      'Amount (NGN)': t.amount,
      'Status': t.status.toUpperCase(),
      'Date': t.date,
      'Description': t.description
    }));
    exportToCSV(dataToExport, 'Merchant_Transactions_Report');
  };

  const [selectedTransaction, setSelectedTransaction] = useState<any | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const handleRowClick = (record: Transaction) => {
    setSelectedTransaction(record);
    setDrawerVisible(true);
  };

  const getStatusTag = (status: any) => {
    const statusClasses: any = {
      successful: "bg-green-100 text-green-700 border border-green-200",
      walletTreated: "bg-green-100 text-green-700 border border-green-200",
      wallettreated: "bg-green-100 text-green-700 border border-green-200",
      walletCompleted: "bg-green-100 text-green-700 border border-green-200",
      failed: "bg-red-100 text-red-700 border border-red-200",
      pending: "bg-orange-100 text-orange-700 border border-orange-200",
    };
    return (
      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClasses[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="px-6 min-h-screen bg-transparent space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className=" text-xl font-medium tracking-wide">Transaction History</h3>
          <p className="text-gray-500 text-sm">Monitor and manage all your merchant transactions seamlessly.</p>
        </div>
        <Space wrap>
          <Button
            icon={<FiRefreshCcw className={isSpinning || isFetching ? 'animate-spin' : ''} />}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Button
            type="primary"
            className="!bg-[#01491d] flex items-center gap-2"
            icon={<FaFileInvoiceDollar />}
            onClick={handleExportReport}
          >
            Generate Report
          </Button>
        </Space>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-gray-100 flex flex-col xl:flex-row justify-between items-center gap-4">
          <div className="relative w-full xl:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search reference, customer or type..."
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm transition-all focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <Select
              defaultValue="all"
              className="w-full sm:w-40 h-[42px]"
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'successful', label: 'Successful' },
                { value: 'pending', label: 'Pending' },
                { value: 'failed', label: 'Failed' },
              ]}
            />
            <button
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors h-[42px]"
              onClick={() => setIsFilterModalOpen(true)}
            >
              <FiFilter className="text-gray-400" />
              <span>More Filters</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Date & Time</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Session ID</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {isTransactionsLoading ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center"><Loader /></td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500">No transactions found</td></tr>
              ) : (
                transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-green-50/20 transition-colors cursor-pointer" onClick={() => handleRowClick(trx)}>
                    <td className="px-6 py-4 text-sm text-gray-600">{trx.date}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-blue-600">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[120px]">{trx.reference}</span>
                        <FiCopy className="cursor-pointer text-gray-400 hover:text-blue-600" onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(trx.reference);
                          message.success("Session ID copied!");
                        }} />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{trx.customer.name}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        {trx.type?.toLowerCase() === "credit" ? <FaArrowDown className="text-green-500" /> : <FaArrowUp className="text-red-500" />}
                        {trx.type}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">₦{(trx.amount ?? 0).toLocaleString()}</td>
                    <td className="px-6 py-4">{getStatusTag(trx.status)}</td>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <button onClick={(e) => { e.stopPropagation(); handleRowClick(trx); }} className="text-gray-400 hover:text-green-600 p-1.5 rounded-md hover:bg-green-50"><FiEye size={18} /></button>
                      <button onClick={(e) => { e.stopPropagation(); downloadReceipt(trx); }} className="text-gray-400 hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50"><FiDownload size={18} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TransactionDetailDrawer visible={drawerVisible} onClose={() => setDrawerVisible(false)} transaction={selectedTransaction} />
      <FilterModal visible={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} onApply={() => setIsFilterModalOpen(false)} onReset={() => { }} type="transactions" />
    </div>
  );
};

export default TransactionsPage;
