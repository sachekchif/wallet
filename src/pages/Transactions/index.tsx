import { useState } from "react";
import {
  Card,
  Row,
  Col,
  Select,
  Button,
  Space,
  Typography
} from "antd";
import {
  FiDownload,
  FiSearch,
  FiFilter,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiEye,
  FiRefreshCcw
} from "react-icons/fi";
import { FaFileInvoiceDollar } from "react-icons/fa";
import { exportToCSV, downloadReceipt } from "../../Utils/exportUtils";
import { useGetTransactionsQuery } from "../../store/api/transactionsApi";
import Loader from "../../components/Loader";
import TransactionDetailDrawer, { Transaction } from "../../components/Transactions/TransactionDetailDrawer";
import FilterModal from "../../components/common/FilterModal";

const { Title, Text } = Typography;

// Mock Data removed

const TransactionsPage = () => {
  const { data: transactionsData, isLoading: isTransactionsLoading, isFetching, refetch } = useGetTransactionsQuery();

  const handleRefresh = () => {
    refetch();
  };

  const transactions = (transactionsData?.data?.items || []).map(t => ({
    id: t.id,
    reference: t.session_id || `REF-${t.id.substring(0, 8).toUpperCase()}`,
    customer: {
      name: t.transaction_type?.toLowerCase() === 'credit' ? t.originator_account_name : t.beneficiary_account_name,
      email: "customer@example.com" // Email not in the provided API response
    },
    type: t.transaction_type as any,
    amount: t.amount,
    fee: 0, // Fee not in the provided API response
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
      'Customer Email': t.customer.email,
      'Type': t.type,
      'Amount (NGN)': t.amount,
      'Fee (NGN)': t.fee,
      'Total (NGN)': t.total,
      'Status': t.status.toUpperCase(),
      'Channel': t.channel,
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
      failed: "bg-red-100 text-red-700 border border-red-200",
      pending: "bg-orange-100 text-orange-700 border border-orange-200",
    };
    return (
      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClasses[status]}`}>
        {status?.toUpperCase()}
      </span>
    );
  };



  return (
    <div className="px-6 min-h-screen bg-transparent space-y-8">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="">
          <h3 className=" text-xl font-medium tracking-wide">Transaction History</h3>
          <p className="text-gray-500 text-sm">Monitor and manage all your merchant transactions seamlessly.</p>
        </div>
        <Space wrap>
          <Button
            icon={<FiRefreshCcw className={isFetching ? 'animate-spin' : ''} />}
            onClick={handleRefresh}
            loading={isTransactionsLoading}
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

      {/* Stats Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiArrowDownLeft size={80} className="text-green-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Total Volume</Text>
            <Title level={3} className="!mt-2 !mb-0">₦4,582,000.00</Title>
            <div className="mt-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-600">
                +12.5% vs last month
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative h-full">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiArrowDownLeft size={80} className="text-green-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Successful</Text>
            <Title level={3} className="!mt-2 !mb-0">₦4,120,500.00</Title>
            <Text type="secondary" className="text-xs">1,240 transactions</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative h-full">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiArrowUpRight size={80} className="text-red-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Failed</Text>
            <Title level={3} className="!mt-2 !mb-0">₦145,000.00</Title>
            <Text type="secondary" className="text-xs">12 transactions</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiRefreshCcw size={80} className="text-blue-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Net Payout</Text>
            <Title level={3} className="!mt-2 !mb-0">₦3,975,500.00</Title>
            <div className="mt-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600">
                Settlement in progress
              </span>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Table Area - Custom Design matching Customers Page */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Table Header with Internal Search and Filters */}
        <div className="p-5 border-b border-gray-100 flex flex-col xl:flex-row justify-between items-center gap-4">
          {/* Search */}
          <div className="relative w-full xl:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search reference, customer or type..."
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all duration-200"
            />
          </div>

          {/* Exposed Primary Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <Select
              defaultValue="all"
              className="w-full sm:w-40 h-[42px]"
              popupClassName="!z-[10001]"
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'successful', label: 'Successful' },
                { value: 'pending', label: 'Pending' },
                { value: 'failed', label: 'Failed' },
              ]}
            />
            <Select
              defaultValue="all"
              className="w-full sm:w-40 h-[42px]"
              popupClassName="!z-[10001]"
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'deposit', label: 'Deposit' },
                { value: 'withdrawal', label: 'Withdrawal' },
                { value: 'transfer', label: 'Transfer' },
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

        {/* Manual Table Implementation */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Reference ID
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {isTransactionsLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Loader />
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((trx) => (
                  <tr
                    key={trx.id}
                    className="hover:bg-green-50/20 transition-colors duration-150 cursor-pointer group"
                    onClick={() => handleRowClick(trx)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {trx.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                      {trx.reference}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <div className="text-sm font-semibold text-gray-900">{trx.customer.name}</div>
                        <div className="text-xs text-gray-500">{trx.customer.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        {trx.type === "Deposit" ? <FiArrowDownLeft className="text-green-500" /> : <FiArrowUpRight className="text-red-500" />}
                        {trx.type}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900">
                      ₦{trx.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusTag(trx.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(trx);
                          }}
                          className="text-gray-400 hover:text-green-600 transition-colors p-1.5 rounded-md hover:bg-green-50"
                          title="View Details"
                        >
                          <FiEye size={18} />
                        </button>
                        <button
                          className="text-gray-400 hover:text-blue-600 transition-colors p-1.5 rounded-md hover:bg-blue-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadReceipt(trx);
                          }}
                          title="Download Receipt"
                        >
                          <FiDownload size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Container matching Customers page */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="text-sm text-gray-500">
            Showing <span className="font-medium">1-5</span> of <span className="font-medium">100</span>
          </div>
          <div className="flex gap-2 text-gray-600">
            <button className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <FiArrowDownLeft className="rotate-90" />
            </button>
            <button className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <FiArrowUpRight className="rotate-90" />
            </button>
          </div>
        </div>
      </div>

      {/* Details Drawer */}
      <TransactionDetailDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        transaction={selectedTransaction}
      />

      {/* Filter Modal */}
      <FilterModal
        visible={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={() => setIsFilterModalOpen(false)}
        onReset={() => { }}
        type="transactions"
      />
    </div >
  );
};

export default TransactionsPage;
