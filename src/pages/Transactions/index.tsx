import { useState } from "react";
import {
  Select,
  Button,
  Space,
  message,
  notification,
  Pagination
} from "antd";
import { useSearchParams } from "react-router-dom";
import { FiDownload, FiSearch, FiEye, FiRefreshCcw, FiCopy } from "react-icons/fi";
import { FaArrowDown, FaArrowUp } from "react-icons/fa";
import { downloadReceipt, exportStatementToPDF } from "../../Utils/exportUtils";
import { useGetTransactionsQuery, useLazyGetTransactionsQuery } from "../../store/api/transactionsApi";
import Loader from "../../components/Loader";
import TransactionDetailDrawer, { Transaction } from "../../components/Transactions/TransactionDetailDrawer";
import FilterModal from "../../components/common/FilterModal";
import StatementDownloadModal from "../../components/Transactions/StatementDownloadModal";
import logo from "../../assets/images/logo-green.png";

const TransactionsPage = () => {
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("customerId");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const { data: transactionsData, isLoading: isTransactionsLoading, isFetching, refetch } = useGetTransactionsQuery({
    customerId: customerId || undefined,
    page: currentPage,
    pageSize: pageSize
  });

  const [transactionsTrigger] = useLazyGetTransactionsQuery();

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
    sender: {
      name: t.originator_account_name || 'N/A',
      account: t.originator_account_number || 'N/A'
    },
    receiver: {
      name: t.beneficiary_account_name || 'N/A',
      account: t.beneficiary_account_number || 'N/A'
    },
    customer: {
      name: t.transaction_type?.toLowerCase() === 'credit' ? t.originator_account_name : t.beneficiary_account_name,
      email: "customer@example.com"
    },
    type: t.transaction_type as any,
    amount: t.amount,
    fee: 0,
    total: t.amount,
    status: (t.transaction_type?.toLowerCase() === 'credit' ? 'walletTreated' : t.status) as any,
    date: new Date(t.date_created_time).toLocaleString(),
    channel: "N/A",
    description: t.narration
  }));

  const handleDownloadAll = async (type: 'current' | 'full') => {
    try {
      let dataToExport = transactionsData?.data?.items || [];

      if (type === 'full') {
        notification.info({
          message: 'Preparing Statement',
          description: 'Fetching full transaction history...',
          key: 'statement_download',
          duration: 0,
          placement: 'bottomRight'
        });

        let allTransactions: any[] = [];
        let page = 1;
        const size = 100;
        let totalPages = 1;

        do {
          const result = await transactionsTrigger({
            customerId: customerId || undefined,
            page: page,
            pageSize: size
          }).unwrap();

          if (result?.data?.items) {
            allTransactions = [...allTransactions, ...result.data.items];
            totalPages = result.data.totalPages;
          }
          page++;
        } while (page <= totalPages);

        dataToExport = allTransactions;

        notification.success({
          message: 'Data Ready',
          description: 'Generating your professional statement PDF...',
          key: 'statement_download',
          duration: 3
        });
      }

      const tempCustomer = {
        name: customerId ? `Customer ${customerId.substring(0, 8)}` : "SunTrust Wallet Records",
        email: "admin@suntrust.com"
      };

      await exportStatementToPDF(tempCustomer, dataToExport, logo);
      message.success("Statement downloaded successfully");
    } catch (error) {
      console.error(error);
      message.error("Failed to generate statement");
    }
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
      Completed: "bg-green-100 text-green-700 border border-green-200",
      walletTreated: "bg-green-100 text-green-700 border border-green-200",
      wallettreated: "bg-green-100 text-green-700 border border-green-200",
      walletCompleted: "bg-green-100 text-green-700 border border-green-200",
      failed: "bg-red-100 text-red-700 border border-red-200",
      pending: "bg-orange-100 text-orange-700 border border-orange-200",
    };
    return (
      <span className={`px-2 lg:px-3 py-0.5 lg:py-1 inline-flex text-[10px] leading-5 font-semibold rounded-full ${statusClasses[status]}`}>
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
            icon={<FiDownload />}
            onClick={() => setIsDownloadModalOpen(true)}
          >
            Download All Transactions Statement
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
            {/* <button
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors h-[42px]"
              onClick={() => setIsFilterModalOpen(true)}
            >
              <FiFilter className="text-gray-400" />
              <span>More Filters</span>
            </button> */}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Date & Time</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Session ID</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Sender</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Receiver</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Type</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-[10px] font-semibold text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {isTransactionsLoading ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center"><Loader /></td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-gray-500">No transactions found</td></tr>
              ) : (
                transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-green-50/20 transition-colors cursor-pointer" onClick={() => handleRowClick(trx)}>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs text-gray-600">{trx.date}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs font-semibold text-blue-600">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[100px] lg:max-w-[120px]">{trx.reference}</span>
                        <FiCopy className="cursor-pointer text-gray-400 hover:text-blue-600" onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(trx.reference);
                          message.success("Session ID copied!");
                        }} />
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs font-semibold text-gray-900">{trx.sender.name}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs font-semibold text-gray-900">{trx.receiver.name}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs">
                      <div className="flex items-center gap-2">
                        {trx.type?.toLowerCase() === "credit" ? <FaArrowDown className="text-green-500" /> : <FaArrowUp className="text-red-500" />}
                        {trx.type}
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs font-bold text-gray-900">₦{(trx.amount ?? 0).toLocaleString()}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4">{getStatusTag(trx.status === 'walletTreated' || trx.status === 'wallettreated' || trx.status === 'walletCompleted' ? 'Completed' : trx.status)}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 flex items-center gap-2 lg:gap-3">
                      <button onClick={(e) => { e.stopPropagation(); handleRowClick(trx); }} className="text-gray-400 hover:text-green-600 p-1.5 rounded-md hover:bg-green-50"><FiEye size={18} /></button>
                      <button onClick={(e) => { e.stopPropagation(); downloadReceipt(trx); }} className="text-gray-400 hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50"><FiDownload size={18} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {(transactionsData?.data?.totalCount ?? 0) > 0 && transactionsData?.data && (
          <div className="mt-8 flex items-center justify-between px-6 py-4 bg-gray-50/50 rounded-xl border border-gray-100">
            <div className="text-sm text-gray-500">
              Showing <span className="font-medium text-gray-900">{((currentPage - 1) * pageSize) + 1}</span> to <span className="font-medium text-gray-900">{Math.min(currentPage * pageSize, transactionsData.data.totalCount)}</span> of <span className="font-medium text-gray-900">{transactionsData.data.totalCount.toLocaleString()}</span> transactions
            </div>
            <Pagination
              current={currentPage}
              total={transactionsData.data.totalCount}
              pageSize={pageSize}
              onChange={(page, size) => {
                setCurrentPage(page);
                setPageSize(size);
              }}
              showSizeChanger
              showQuickJumper
              pageSizeOptions={['10', '20', '50', '100']}
              size="default"
              className="custom-pagination"
            />
          </div>
        )}
      </div>

      <StatementDownloadModal
        open={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        onDownload={handleDownloadAll}
      />

      <TransactionDetailDrawer visible={drawerVisible} onClose={() => setDrawerVisible(false)} transaction={selectedTransaction} />
      <FilterModal visible={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} onApply={() => setIsFilterModalOpen(false)} onReset={() => { }} type="transactions" />
    </div>
  );
};

export default TransactionsPage;
