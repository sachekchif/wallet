import React, { useState } from 'react';
import { Drawer, Descriptions, Badge, Button, Space, Divider } from 'antd';
import { FiDownload, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';
import { downloadReceipt } from '../../Utils/exportUtils';
import logo from "../../assets/images/sun.png";

export interface Transaction {
    id: string;
    reference: string;
    customer: {
        name: string;
        email: string;
    };
    type: "Deposit" | "Withdrawal" | "Transfer" | "Bill Payment";
    amount: number;
    fee: number;
    total: number;
    status: "successful" | "failed" | "pending" | "walletTreated" | "walletCompleted" | "wallettreated";
    date: string;
    channel: string;
    description: string;
}

interface TransactionDetailDrawerProps {
    visible: boolean;
    onClose: () => void;
    transaction: Transaction | null;
}

const TransactionDetailDrawer: React.FC<TransactionDetailDrawerProps> = ({ visible, onClose, transaction }) => {
    const [isDownloading, setIsDownloading] = useState(false);
    if (!transaction) return null;

    const getStatusIcon = (status: Transaction["status"]) => {
        switch (status) {
            case "successful": return <FiCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />;
            case "walletTreated":
            case "wallettreated":
            case "walletCompleted":
                return <FiCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />;
            case "failed": return <FiXCircle className="text-red-500 text-6xl mx-auto mb-4" />;
            case "pending": return <FiClock className="text-yellow-500 text-6xl mx-auto mb-4" />;
        }
    };

    return (
        <Drawer
            title="Transaction Details"
            placement="right"
            onClose={onClose}
            open={visible}
            width={500}
            extra={
                <Space>
                    {/* <Button onClick={onClose}>Close</Button> */}
                    <Button
                        type="primary"
                        className="!bg-[#01491d] "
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
                        <FiDownload /> <span className="hidden sm:inline">Download Receipt</span>
                    </Button>
                </Space>
            }
        >
            <div className="text-center py-6">
                {getStatusIcon(transaction.status)}
                <h2 className="text-3xl font-bold text-gray-900">₦{transaction.amount.toLocaleString()}</h2>
                <Badge status={(transaction.status === "successful" || transaction.status === "walletTreated" || transaction.status === "wallettreated" || transaction.status === "walletCompleted") ? "success" : transaction.status === "failed" ? "error" : "processing"} text={(transaction.status === 'wallettreated' || transaction.status === 'walletTreated' || transaction.status === 'walletCompleted') ? 'Completed' : transaction.status} className="mt-2" />
            </div>
            <Divider />
            <Descriptions title="Payer Information" column={1} bordered size="small">
                <Descriptions.Item label="Customer">{transaction.customer.name}</Descriptions.Item>
                <Descriptions.Item label="Email">{transaction.customer.email}</Descriptions.Item>
            </Descriptions>
            <Divider />
            <Descriptions title="Transaction Info" column={1} bordered size="small">
                <Descriptions.Item label="Reference">{transaction.reference}</Descriptions.Item>
                <Descriptions.Item label="Type">{transaction.type}</Descriptions.Item>
                <Descriptions.Item label="Date">{transaction.date}</Descriptions.Item>
                <Descriptions.Item label="Description">{transaction.description}</Descriptions.Item>
            </Descriptions>
            <Divider />
            <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>₦{transaction.amount.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm text-gray-600"><span>Fee</span><span>₦{transaction.fee.toLocaleString()}</span></div>
                <Divider className="my-2" />
                <div className="flex justify-between text-lg font-bold text-gray-900"><span>Total</span><span>₦{transaction.total.toLocaleString()}</span></div>
            </div>
        </Drawer>
    );
};

export default TransactionDetailDrawer;
