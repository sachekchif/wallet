import { Typography } from "antd";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";

const { Text } = Typography;

const ApiStatusCard = () => {
  const transactions = [
    { name: "Adewale John", date: "Today, 14:30", amount: 50000, type: "credit" },
    { name: "Chinonso Okoro", date: "Yesterday", amount: 15000, type: "debit" },
    { name: "Sarah Williams", date: "24 Jan", amount: 25000, type: "credit" },
  ];

  return (
    <div className="absolute top-28 right-22 z-50 p-0 rounded-xl bg-white/90 backdrop-blur-sm w-[320px] shadow-2xl border border-gray-100 overflow-hidden animate-pulse-subtle">
      <div className="px-4 py-2 border-b border-gray-50 bg-white/50 flex justify-between items-center">
        <h3 className="text-xs font-normal tracking-wider text-gray-900 font-clash">
          RECENT TRANSACTIONS
        </h3>
        {/* <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div> */}
      </div>
      <div className="overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-1 text-[10px] font-normal text-gray-400 uppercase tracking-widest">NAME</th>
              <th className="px-4 py-1 text-[10px] font-normal text-gray-400 uppercase tracking-widest text-right">AMOUNT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-300">
            {transactions.map((tx, i) => (
              <tr key={i} className="hover:bg-gray-50/50 bg-white transition-colors">
                <td className="px-4 py-2">
                  <div className="flex flex-col">
                    <Text className="!text-xs font-semibold text-gray-800 leading-none mb-1">{tx.name}</Text>
                    <Text className="!text-[10px] text-gray-400">{tx.date}</Text>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className={`flex items-center justify-end gap-1 font-clash ${tx.type === "credit" ? "text-green-600" : "text-red-500"}`}>
                    {tx.type === "credit" ? <FiArrowDown className="w-2.5 h-2.5" /> : <FiArrowUp className="w-2.5 h-2.5" />}
                    <span className="!text-xs font-bold">₦{tx.amount.toLocaleString()}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ApiStatusCard;