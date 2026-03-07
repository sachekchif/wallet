import { Typography, Divider } from "antd";
import { TeamOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const IntegrationCard = () => {
  const customers = [
    { name: "Active", count: "842" },
    { name: "New (7d)", count: "124" },
    { name: "Churned", count: "12" },
  ];

  return (
    <div className="absolute bottom-22 right-40 z-50 p-4 rounded-xl bg-white w-[256px] shadow-md border border-gray-100">
      <div className="flex items-center gap-2 mb-2">
        <div className="rounded-full p-2 bg-purple-50">
          <TeamOutlined className="!text-purple-500 text-lg" />
        </div>
        <Title level={5} className="mb-0">
          Customers
        </Title>
      </div>
      <Divider className="!m-0"></Divider>

      <div className="space-y-3 mt-2">
        {customers.map((customer, index) => (
          <div key={index} className="flex justify-between items-center">
            <Text strong>{customer.name}</Text>
            <Text className={index === 0 ? "text-green-500" : index === 2 ? "text-red-500" : "text-gray-700"}>
              {customer.count}
            </Text>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IntegrationCard