import React from 'react';
import { Modal, Button, Typography } from 'antd';
import { CloseOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface StatusModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description: string;
    icon: React.ReactNode;
    primaryButtonText: string;
    onPrimaryAction: () => void;
    secondaryButtonText?: string;
    onSecondaryAction?: () => void;
    loading?: boolean;
    color?: string; // Optional custom color (hex)
    isCustomIcon?: boolean; // If true, rendering will skip the circular wrapper
}

export const StatusModal: React.FC<StatusModalProps> = ({
    open,
    onClose,
    title,
    description,
    icon,
    primaryButtonText,
    onPrimaryAction,
    secondaryButtonText,
    onSecondaryAction,
    loading = false,
    color = '#7C3AED', // Default purple
    isCustomIcon = false,
}) => {
    if (open) {
        console.log(`StatusModal "${title}" is now OPEN`);
    }
    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            closeIcon={<CloseOutlined className="text-gray-400 hover:text-gray-600" />}
            centered
            width={480}
            styles={{
                content: {
                    padding: '40px 32px',
                    borderRadius: '16px',
                }
            }}
        >
            <div className="flex flex-col items-center text-center">
                {/* Icon Rendering */}
                {isCustomIcon ? (
                    <div className="mb-6 w-full flex justify-center">
                        {icon}
                    </div>
                ) : (
                    <div
                        className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
                        style={{ backgroundColor: `${color}15` }}
                    >
                        {/* <div style={{ color: color }} className="text-2xl">
                            {icon}
                        </div> */}
                    </div>
                )}

                <Title
                    level={4}
                    className="!mb-3 !font-medium text-gray-900"
                    style={{ fontFamily: "'Clash Display', sans-serif" }}
                >
                    {title}
                </Title>

                <Text
                    className="text-gray-500 mb-8 block text-sm leading-relaxed max-w-[340px]"
                    style={{ fontFamily: "'SF Pro Display', sans-serif" }}
                >
                    {description}
                </Text>

                <div className="flex gap-3 w-full justify-center">
                    {secondaryButtonText && (
                        <Button
                            onClick={onSecondaryAction}
                            className="h-11 px-8 rounded-lg !border-gray-200 !text-gray-700 font-semibold flex-1 max-w-[140px]"
                        >
                            {secondaryButtonText}
                        </Button>
                    )}
                    <Button
                        type="primary"
                        onClick={onPrimaryAction}
                        loading={loading}
                        style={{ backgroundColor: color }}
                        className="h-11 px-8 rounded-lg !border-none font-semibold flex-1 max-w-[140px]"
                    >
                        {primaryButtonText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
