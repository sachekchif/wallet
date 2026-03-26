import { FiShield } from "react-icons/fi";

const LogsPage = () => {
  return (
    <div className="px-6 min-h-screen flex flex-col items-center justify-center space-y-4">
      <div className="bg-gray-50 p-8 rounded-2xl border border-dashed border-gray-300 text-center max-w-lg">
        <FiShield className="text-gray-400 text-5xl mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 italic">Audit Logs Unavailable</h3>
        <p className="text-gray-500">System audit logs have been temporarily disabled.</p>
      </div>
    </div>
  );
};

export default LogsPage;
