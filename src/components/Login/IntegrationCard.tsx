import { Typography } from "antd";

const { Text } = Typography;

const IntegrationCard = () => {
  const customers = [
    { name: "Delta Corp", status: "Active", volume: "₦4.2M" },
    { name: "Epsilon LLC", status: "Pending", volume: "₦1.2M" },
    { name: "Gamma Inc", status: "Blocked", volume: "₦0.0" },
  ];

  return (
    <div className="absolute bottom-22 right-40 z-50 p-0 rounded-xl bg-white/90 backdrop-blur-sm w-[320px] shadow-2xl border border-gray-100 overflow-hidden animate-pulse-subtle delay-700">
      <div className="px-4  py-2 border-b border-gray-50 bg-white flex justify-between items-center">
        <h3 className="text-xs font-normal tracking-wider text-gray-900 font-clash">
          RECENT CUSTOMERS
        </h3>
        {/* <div className="flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-purple-400"></div>
        </div> */}
      </div>
      <div className="overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-1 text-[10px] font-normal text-gray-400 tracking-widest">CUSTOMER</th>
              <th className="px-4 py-1 text-[10px] font-normal text-gray-400 tracking-widest">STATUS</th>
              <th className="px-4 py-1 text-[10px] font-normal text-gray-400 tracking-widest text-right">VOLUME</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-300">
            {customers.map((c, i) => (
              <tr key={i} className="hover:bg-gray-50/50 !bg-white transition-colors">
                <td className="px-4 py-3">
                  <Text className="!text-[10px] font-normal text-gray-800 leading-none">{c.name}</Text>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-normal uppercase tracking-wider ${c.status === "Active" ? "bg-green-50 text-green-600" :
                    c.status === "Pending" ? "bg-orange-50 text-orange-600" :
                      "bg-red-50 text-red-600"
                    }`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="text-xs font-normal text-gray-900 font-clash">{c.volume}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default IntegrationCard;