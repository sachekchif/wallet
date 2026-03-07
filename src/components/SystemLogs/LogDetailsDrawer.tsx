import React from 'react';
import { Drawer, Descriptions, Badge, Button, Space, Divider } from 'antd';
import { FiActivity } from "react-icons/fi";

export interface LogEntry {
    id: string;
    timestamp: string;
    action: string;
    user: {
        name: string;
        email: string;
        role: string;
    };
    details: string;
    status: "success" | "failure" | "warning";
    ipAddress: string;
    userAgent: string;
    module: string;
}

interface LogDetailsDrawerProps {
    visible: boolean;
    onClose: () => void;
    log: LogEntry | null;
}

const LogDetailsDrawer: React.FC<LogDetailsDrawerProps> = ({ visible, onClose, log }) => {
    if (!log) return null;

    const getStatusColor = (status: LogEntry["status"]) => {
        switch (status) {
            case "success": return "success";
            case "failure": return "error";
            case "warning": return "warning";
            default: return "default";
        }
    };

    return (
        <Drawer
            title="System Log Details"
            placement="right"
            onClose={onClose}
            open={visible}
            width={500}
            extra={
                <Space>
                    <Button onClick={onClose}>Close</Button>
                </Space>
            }
        >
            <div className="text-center py-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiActivity className="text-2xl text-gray-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">{log.action}</h2>
                <Badge status={getStatusColor(log.status)} text={log.status.toUpperCase()} className="mt-2 font-semibold" />
            </div>

            <Divider />

            <Descriptions title="User Information" column={1} bordered size="small">
                <Descriptions.Item label="User">{log.user.name}</Descriptions.Item>
                <Descriptions.Item label="Email">{log.user.email}</Descriptions.Item>
                <Descriptions.Item label="Role">{log.user.role}</Descriptions.Item>
            </Descriptions>

            <Divider />

            <Descriptions title="Activity Details" column={1} bordered size="small">
                <Descriptions.Item label="Module">{log.module}</Descriptions.Item>
                <Descriptions.Item label="Description">{log.details}</Descriptions.Item>
                <Descriptions.Item label="Timestamp">{log.timestamp}</Descriptions.Item>
            </Descriptions>

            <Divider />

            <Descriptions title="Technical Info" column={1} bordered size="small">
                <Descriptions.Item label="IP Address">{log.ipAddress}</Descriptions.Item>
                <Descriptions.Item label="User Agent">
                    <span className="text-xs text-gray-500">{log.userAgent}</span>
                </Descriptions.Item>
            </Descriptions>
        </Drawer>
    );
};

export default LogDetailsDrawer;
