import { useState, ReactNode } from "react";
import {
  Card,
  Row,
  Col,
  Select,
  Button,
  Space,
  Typography,
  DatePicker,
  message
} from "antd";
import {
  FiSearch,
  FiFilter,
  FiEye,
  FiRefreshCcw,
  FiActivity,
  FiAlertCircle,
  FiCheckCircle,
  FiShield
} from "react-icons/fi";
import LogDetailsDrawer, { LogEntry } from "../../components/SystemLogs/LogDetailsDrawer";
import { exportToCSV } from "../../Utils/exportUtils";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

// Mock Data
const mockLogs: LogEntry[] = [
  {
    id: "LOG-001",
    timestamp: "2025-01-28 10:30:15",
    action: "User Login",
    user: { name: "Samuel Okafor", email: "samuel.o@suntrust.com", role: "Admin" },
    details: "Successful login via web portal",
    status: "success",
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    module: "Auth"
  },
  {
    id: "LOG-002",
    timestamp: "2025-01-28 10:35:22",
    action: "Update Settings",
    user: { name: "Sarah Williams", email: "sarah.w@suntrust.com", role: "Manager" },
    details: "Updated merchant API keys",
    status: "warning",
    ipAddress: "192.168.1.12",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    module: "Settings"
  },
  {
    id: "LOG-003",
    timestamp: "2025-01-28 09:15:00",
    action: "Failed Login Attempt",
    user: { name: "Unknown", email: "hacker@bad.com", role: "Guest" },
    details: "Invalid password entered 3 times",
    status: "failure",
    ipAddress: "45.23.12.99",
    userAgent: "Python/3.8 requests",
    module: "Auth"
  },
  {
    id: "LOG-004",
    timestamp: "2025-01-27 16:45:11",
    action: "Transaction Refund",
    user: { name: "Samuel Okafor", email: "samuel.o@suntrust.com", role: "Admin" },
    details: "Initiated refund for TXN-998877",
    status: "success",
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    module: "Transactions"
  },
  {
    id: "LOG-005",
    timestamp: "2025-01-27 14:20:33",
    action: "New User Created",
    user: { name: "System", email: "system@suntrust.com", role: "System" },
    details: "Auto-onboarding of merchant: XYZ Ltd",
    status: "success",
    ipAddress: "127.0.0.1",
    userAgent: "Server Process",
    module: "User Management"
  },
];

const LogsPage = () => {
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      message.success("System logs refreshed");
    }, 1000);
  };

  const handleRowClick = (record: LogEntry) => {
    setSelectedLog(record);
    setDrawerVisible(true);
  };

  const handleExportLogs = () => {
    const dataToExport = mockLogs.map(log => ({
      'Log ID': log.id,
      'Timestamp': log.timestamp,
      'Action': log.action,
      'User': log.user.name,
      'Email': log.user.email,
      'Role': log.user.role,
      'Module': log.module,
      'Status': log.status.toUpperCase(),
      'IP Address': log.ipAddress,
      'Details': log.details
    }));
    exportToCSV(dataToExport, 'System_Audit_Logs');
  };

  const getStatusTag = (status: LogEntry["status"]) => {
    const statusConfig: Record<string, { class: string; icon: ReactNode }> = {
      success: { class: "bg-green-100 text-green-700 border border-green-200", icon: <FiCheckCircle /> },
      failure: { class: "bg-red-100 text-red-700 border border-red-200", icon: <FiAlertCircle /> },
      warning: { class: "bg-orange-100 text-orange-700 border border-orange-200", icon: <FiAlertCircle /> },
    };
    const config = statusConfig[status];
    return (
      <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-xs leading-5 font-semibold rounded-full ${config.class}`}>
        {config.icon}
        {status.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="px-6 min-h-screen bg-transparent space-y-8">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="">
          <h3 className=" text-xl font-medium tracking-wide">Audit Logs</h3>
          <p className="text-gray-500 text-sm">Track and monitor all system activities and user actions.</p>
        </div>
        <Space wrap>
          <Button
            icon={<FiRefreshCcw className={loading ? 'animate-spin' : ''} />}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Button
            type="default"
            icon={<FiFilter />}
            onClick={handleExportLogs}
          >
            Export Logs
          </Button>
        </Space>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiActivity size={80} className="text-blue-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Today's Activity</Text>
            <Title level={3} className="!mt-2 !mb-0">1,245</Title>
            <Text type="secondary" className="text-xs">Events logged today</Text>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiShield size={80} className="text-green-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Security Events</Text>
            <Title level={3} className="!mt-2 !mb-0">12</Title>
            <Text type="secondary" className="text-xs">Flagged security alerts</Text>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="rounded-xl border-none shadow-sm overflow-hidden relative">
            <div className="absolute right-[-10px] top-[-10px] opacity-10">
              <FiAlertCircle size={80} className="text-red-600" />
            </div>
            <Text type="secondary" className="uppercase text-xs font-bold tracking-wider">Errors</Text>
            <Title level={3} className="!mt-2 !mb-0">0.5%</Title>
            <Text type="secondary" className="text-xs">Error rate last 24h</Text>
          </Card>
        </Col>
      </Row>

      {/* Table Area */}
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
              placeholder="Search logs, events or users..."
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all duration-200"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <RangePicker className="h-[42px]" />
            <Select
              defaultValue="all"
              className="w-full sm:w-40 h-[42px]"
              options={[
                { value: 'all', label: 'All Activities' },
                { value: 'auth', label: 'Authentication' },
                { value: 'system', label: 'System' },
                { value: 'transactions', label: 'Transactions' },
              ]}
            />
          </div>
        </div>

        {/* Manual Table Implementation */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Module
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
              {mockLogs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-blue-50/20 transition-colors duration-150 cursor-pointer group"
                  onClick={() => handleRowClick(log)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                    {log.timestamp}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="font-medium">{log.action}</div>
                    <div className="text-xs text-gray-500 truncate max-w-[200px]">{log.details}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <div className="text-sm font-medium text-gray-900">{log.user.name}</div>
                      <div className="text-xs text-gray-500">{log.user.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {log.module}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusTag(log.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRowClick(log);
                      }}
                      className="text-gray-400 hover:text-blue-600 transition-colors p-1.5 rounded-md hover:bg-blue-50"
                      title="View Details"
                    >
                      <FiEye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="text-sm text-gray-500">
            Showing <span className="font-medium">1-5</span> of <span className="font-medium">2,340</span>
          </div>
        </div>
      </div>

      {/* Details Drawer */}
      <LogDetailsDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        log={selectedLog}
      />
    </div>
  );
};

export default LogsPage;