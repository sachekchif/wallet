import { Typography, Divider } from "antd";
import { SwapOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const ApiStatusCard = () => {
  const transactionStats = {
    volume: "₦4.2M",
    successful: "1,280",
    failed: "12"
  };

  return (
    <div className="absolute top-28 right-22 z-50 p-4 rounded-xl bg-white w-[256px] shadow-md border border-gray-100">
      <div className="flex items-center gap-2 mb-2">
        <div className="rounded-full p-2 bg-blue-50">
          <SwapOutlined className="!text-blue-500 text-lg" />
        </div>
        <Title level={5} className="mb-0">
          Transactions
        </Title>
      </div>
      <Divider className="!m-0"></Divider>

      <div className="space-y-3 mt-2">
        <div className="flex justify-between items-center">
          <Text strong>Volume</Text>
          <Text className="text-green-500">{transactionStats.volume}</Text>
        </div>
        <div className="flex justify-between items-center">
          <Text strong>Successful</Text>
          <Text>{transactionStats.successful}</Text>
        </div>
        <div className="flex justify-between items-center">
          <Text strong>Failed</Text>
          <Text className="text-red-500">{transactionStats.failed}</Text>
        </div>
      </div>
    </div>
  );
};
export default ApiStatusCard;