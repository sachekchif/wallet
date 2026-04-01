import React, { useState } from 'react';
import { Modal, Radio, Space, Button, Typography, Alert } from 'antd';
import { FiDownload } from 'react-icons/fi';

const { Text, Title } = Typography;

interface StatementDownloadModalProps {
    open: boolean;
    onClose: () => void;
    onDownload: (type: 'current' | 'full') => Promise<void>;
}

const StatementDownloadModal: React.FC<StatementDownloadModalProps> = ({ open, onClose, onDownload }) => {
    const [downloadType, setDownloadType] = useState<'current' | 'full'>('current');
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            await onDownload(downloadType);
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={<Title level={4} className="!mb-0">Download Transaction Statement</Title>}
            open={open}
            onCancel={onClose}
            centered
            footer={[
                <Button key="cancel" onClick={onClose} disabled={loading}>Cancel</Button>,
                <Button 
                    key="download" 
                    type="primary" 
                    className="!bg-[#01491d] hover:!bg-[#013515]" 
                    icon={<FiDownload />} 
                    onClick={handleDownload}
                    loading={loading}
                >
                    Download PDF
                </Button>
            ]}
        >
            <div className="py-4 space-y-6">
                <p className="text-gray-600">Select the scope of transactions you want to include in your professional statement.</p>
                
                <Radio.Group onChange={(e) => setDownloadType(e.target.value)} value={downloadType} className="w-full">
                    <Space direction="vertical" className="w-full" size="middle">
                        <div 
                            className={`p-4 border rounded-xl cursor-pointer transition-all ${downloadType === 'current' ? 'border-green-600 bg-green-50/50' : 'border-gray-200 hover:border-gray-300'}`}
                            onClick={() => setDownloadType('current')}
                        >
                            <Radio value="current">
                                <div className="ml-2">
                                    <Text strong className="block text-gray-900">Current View</Text>
                                    <Text type="secondary" className="text-xs">Exports exactly what you see in the current table results.</Text>
                                </div>
                            </Radio>
                        </div>
                        <div 
                            className={`p-4 border rounded-xl cursor-pointer transition-all ${downloadType === 'full' ? 'border-green-600 bg-green-50/50' : 'border-gray-200 hover:border-gray-300'}`}
                            onClick={() => setDownloadType('full')}
                        >
                            <Radio value="full">
                                <div className="ml-2">
                                    <Text strong className="block text-gray-900">Full Transaction History</Text>
                                    <Text type="secondary" className="text-xs">Consolidates all records across all pages into a single PDF.</Text>
                                </div>
                            </Radio>
                        </div>
                    </Space>
                </Radio.Group>

                {downloadType === 'full' && (
                    <Alert
                        message="Processing Note"
                        description="Generating a full history report may take 10-30 seconds depending on the number of transactions. Please stay on this page."
                        type="info"
                        showIcon
                        className="rounded-xl border-blue-50"
                    />
                )}
            </div>
        </Modal>
    );
};

export default StatementDownloadModal;
