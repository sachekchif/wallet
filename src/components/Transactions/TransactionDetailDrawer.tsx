import React from 'react';
import { Drawer, Descriptions, Badge, Button, Space, Divider } from 'antd';
import { FiDownload, FiShare2, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';

import { downloadReceipt } from '../../Utils/exportUtils';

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
    status: "successful" | "failed" | "pending";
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
    if (!transaction) return null;

    const getStatusIcon = (status: Transaction["status"]) => {
        switch (status) {
            case "successful": return <FiCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />;
            case "failed": return <FiXCircle className="text-red-500 text-6xl mx-auto mb-4" />;
            case "pending": return <FiClock className="text-yellow-500 text-6xl mx-auto mb-4" />;
        }
    };

    const getStatusColor = (status: Transaction["status"]) => {
        switch (status) {
            case "successful": return "success";
            case "failed": return "error";
            case "pending": return "processing";
            default: return "default";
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
                    <Button onClick={onClose}>Close</Button>
                    <Button
                        type="primary"
                        className="!bg-[#01491d] flex items-center gap-2"
                        onClick={() => downloadReceipt(transaction)}
                    >
                        <FiDownload /> Download Receipt
                    </Button>
                </Space>
            }
        >
            <div className="text-center py-6">
                {getStatusIcon(transaction.status)}
                <h2 className="text-3xl font-bold text-gray-900">₦{transaction.amount.toLocaleString()}</h2>
                <Badge status={getStatusColor(transaction.status)} text={transaction.status.toUpperCase()} className="mt-2 font-semibold" />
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
                <Descriptions.Item label="Channel">{transaction.channel}</Descriptions.Item>
                <Descriptions.Item label="Date">{transaction.date}</Descriptions.Item>
                <Descriptions.Item label="Description">{transaction.description}</Descriptions.Item>
            </Descriptions>

            <Divider />

            <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>₦{transaction.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Processing Fee</span>
                    <span>₦{transaction.fee.toLocaleString()}</span>
                </div>
                <Divider className="my-2" />
                <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total Amount</span>
                    <span>₦{transaction.total.toLocaleString()}</span>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
                <Button block className="flex items-center justify-center gap-2">
                    <FiShare2 /> Share Details
                </Button>
                <Button
                    block
                    className="flex items-center justify-center gap-2"
                    onClick={() => downloadReceipt(transaction)}
                >
                    <FiDownload /> Export PDF
                </Button>
            </div>
        </Drawer>
    );
};

export default TransactionDetailDrawer;
