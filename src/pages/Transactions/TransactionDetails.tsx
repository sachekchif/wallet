import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Badge, Button, Space, Divider, Typography, Breadcrumb } from 'antd';
import { FiDownload, FiShare2, FiCheckCircle, FiXCircle, FiClock, FiArrowLeft } from 'react-icons/fi';
import { downloadReceipt } from '../../Utils/exportUtils';
import logo from "../../assets/images/logo-green.png";

const { Title } = Typography;

export interface Transaction {
    id: string;
    reference: string;
    customer: {
        name: string;
        email: string;
    };
    sender?: {
        name: string;
        account: string;
    };
    receiver?: {
        name: string;
        account: string;
    };
    type: string;
    amount: number;
    fee: number;
    total: number;
    status: "successful" | "failed" | "pending" | "walletTreated" | "walletCompleted";
    date: string;
    channel: string;
    description: string;
}

// Mock data lookup - in a real app, this would be an API call
const getMockTransaction = (id: string): Transaction | null => {
    const mockTransactions: Transaction[] = [
        {
            id: "1", reference: "REF-293848576",
            customer: { name: "Adewale John", email: "adewale.j@gmail.com" },
            type: "Deposit", amount: 50000, fee: 750, total: 50750,
            status: "successful", date: "2025-01-20 14:30:00",
            channel: "Bank Transfer", description: "Wallet Funding"
        },
        {
            id: "2", reference: "REF-102938475",
            customer: { name: "Chinonso Okoro", email: "chinonso.o@yahoo.com" },
            type: "Transfer", amount: 15000, fee: 100, total: 15100,
            status: "pending", date: "2025-01-21 09:15:00",
            channel: "Wallet Transfer", description: "Payment for Goods"
        },
        {
            id: "3", reference: "REF-847563920",
            customer: { name: "Sarah Williams", email: "sarah.w@stb.com" },
            type: "Withdrawal", amount: 25000, fee: 200, total: 24800,
            status: "failed", date: "2025-01-19 18:45:00",
            channel: "Bank Withdrawal", description: "Personal Expenses"
        }
    ];
    return mockTransactions.find(t => t.id === id) || mockTransactions[0];
};

const TransactionDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [isDownloading, setIsDownloading] = useState(false);
    const transaction = getMockTransaction(id || "");

    if (!transaction) {
        return (
            <div className="p-6 text-center">
                <Title level={4}>Transaction not found</Title>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
            </div>
        );
    }

    const getStatusIcon = (status: Transaction["status"]) => {
        switch (status) {
            case "successful": return <FiCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />;
            case "walletTreated":
            case "walletCompleted":
                return <FiCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />;
            case "failed": return <FiXCircle className="text-red-500 text-6xl mx-auto mb-4" />;
            case "pending": return <FiClock className="text-yellow-500 text-6xl mx-auto mb-4" />;
        }
    };

    const getStatusColor = (status: Transaction["status"]) => {
        switch (status) {
            case "successful": return "success";
            case "walletTreated":
            case "walletCompleted":
                return "success";
            case "failed": return "error";
            case "pending": return "processing";
            default: return "default";
        }
    };

    return (
        <div className="p-6 min-h-screen bg-gray-50/50 space-y-6">
            <div className="flex items-center justify-between">
                <Space direction="vertical" size={0}>
                    <Breadcrumb
                        items={[
                            { title: 'Dashboard', onClick: () => navigate('/') },
                            { title: 'Transactions', onClick: () => navigate('/transactions') },
                            { title: 'Details' }
                        ]}
                        className="mb-2 cursor-pointer"
                    />
                    <div className="flex items-center gap-3">
                        <Button
                            icon={<FiArrowLeft />}
                            onClick={() => navigate(-1)}
                            className="flex items-center justify-center"
                        />
                        <Title level={3} className="!mb-0">Transaction Ref: {transaction.reference}</Title>
                    </div>
                </Space>
                <Space>
                    <Button
                        icon={<FiShare2 />}
                        className="flex items-center gap-2"
                    >
                        Share
                    </Button>
                    <Button
                        type="primary"
                        className="!bg-[#01491d] flex items-center gap-2"
                        onClick={async () => {
                            setIsDownloading(true);
                            try {
                                await downloadReceipt(transaction, logo);
                            } finally {
                                setIsDownloading(false);
                            }
                        }}
                        loading={isDownloading}
                    >
                        <FiDownload /> Download Receipt
                    </Button>
                </Space>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card rounded-xl border-none shadow-sm>
                        <div className="text-center py-8">
                            {getStatusIcon(transaction.status)}
                            <h2 className="text-4xl font-bold text-gray-900 mb-2">
                                ₦{transaction.amount.toLocaleString()}
                            </h2>
                            <Badge
                                status={getStatusColor(transaction.status)}
                                text={(transaction.status === 'walletTreated' || transaction.status === 'walletCompleted') ? 'Completed' : transaction.status}
                                className="font-semibold px-3 py-1 bg-gray-50 rounded-full border border-gray-100"
                            />
                        </div>

                        <Divider />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-4">
                            <Descriptions title="Sender Details" column={1} size="small">
                                <Descriptions.Item label="Name">
                                    <span className="font-semibold text-gray-900">{transaction.sender?.name || transaction.customer.name}</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Account">
                                    <span className="text-gray-600">{transaction.sender?.account || 'N/A'}</span>
                                </Descriptions.Item>
                            </Descriptions>

                            <Descriptions title="Receiver Details" column={1} size="small">
                                <Descriptions.Item label="Name">
                                    <span className="font-semibold text-gray-900">{transaction.receiver?.name || 'N/A'}</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Account">
                                    <span className="text-gray-600">{transaction.receiver?.account || 'N/A'}</span>
                                </Descriptions.Item>
                            </Descriptions>

                            <Descriptions title="Transaction Info" column={1} size="small">
                                <Descriptions.Item label="Reference ID">
                                    <span className="font-mono text-blue-600 font-semibold">{transaction.reference}</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Transaction Type">
                                    <span className="text-gray-900">{transaction.type}</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Channel">
                                    <span className="text-gray-900">{transaction.channel}</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Date & Time">
                                    <span className="text-gray-900">{transaction.date}</span>
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    </Card>

                    <Card title="Payment Summary" className="rounded-xl border-none shadow-sm">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-gray-600">
                                <span>Subtotal</span>
                                <span className="font-medium text-gray-900">₦{transaction.amount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-600">
                                <span>Processing Fee</span>
                                <span className="font-medium text-gray-900">₦{transaction.fee.toLocaleString()}</span>
                            </div>
                            <Divider className="my-2" />
                            <div className="flex justify-between items-center text-xl font-bold text-gray-900">
                                <span>Total Amount</span>
                                <span>₦{transaction.total.toLocaleString()}</span>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card title="Notes & Description" className="rounded-xl border-none shadow-sm">
                        <p className="text-gray-600 leading-relaxed">
                            {transaction.description || "No description provided for this transaction."}
                        </p>
                    </Card>

                    <Card title="Quick Actions" className="rounded-xl border-none shadow-sm">
                        <div className="flex flex-col gap-3">
                            <Button block onClick={() => navigate('/support')} className="text-left py-6 flex items-center">
                                Report an issue with this transaction
                            </Button>
                            <Button block onClick={() => navigate('/transactions')} className="text-left py-6 flex items-center">
                                View all transactions for this customer
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default TransactionDetails;
