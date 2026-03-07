import React from 'react';
import { Modal, Select, DatePicker, Button, Divider, Typography } from 'antd';
import { FiFilter, FiRefreshCcw } from 'react-icons/fi';

const { Text } = Typography;
const { RangePicker } = DatePicker;

interface FilterModalProps {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: any) => void;
    onReset: () => void;
    type?: 'customers' | 'transactions';
}

const FilterModal: React.FC<FilterModalProps> = ({ visible, onClose, onApply, onReset, type = 'transactions' }) => {
    return (
        <Modal
            title={
                <div className="flex items-center gap-2 py-2">
                    <FiFilter className="text-green-600" />
                    <span className="text-lg font-bold">Advanced Filters</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            width={500}
            footer={[
                <Button key="reset" icon={<FiRefreshCcw />} onClick={onReset} className="h-11 rounded-lg">
                    Reset All
                </Button>,
                <Button key="apply" type="primary" onClick={onApply} className="h-11 rounded-lg !bg-[#01491d]">
                    Apply Filters
                </Button>
            ]}
            className="premium-modal"
        >
            <div className="py-4 space-y-6">
                <div>
                    <Text strong className="block mb-2 text-gray-700">Date Range</Text>
                    <RangePicker className="w-full h-11 rounded-lg" />
                </div>

                <Divider className="my-0" />

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Text strong className="block mb-2 text-gray-700">Amount (Min)</Text>
                        <Select
                            placeholder="Min Amount"
                            className="w-full h-11"
                            options={[
                                { value: '0', label: '₦0' },
                                { value: '1000', label: '₦1,000' },
                                { value: '5000', label: '₦5,000' },
                                { value: '10000', label: '₦10,000' },
                            ]}
                        />
                    </div>
                    <div>
                        <Text strong className="block mb-2 text-gray-700">Amount (Max)</Text>
                        <Select
                            placeholder="Max Amount"
                            className="w-full h-11"
                            options={[
                                { value: '50000', label: '₦50,000' },
                                { value: '100000', label: '₦100,000' },
                                { value: '500000', label: '₦500,000' },
                                { value: '1000000', label: '₦1M+' },
                            ]}
                        />
                    </div>
                </div>

                {type === 'transactions' && (
                    <div>
                        <Text strong className="block mb-2 text-gray-700">Payment Channel</Text>
                        <Select
                            mode="multiple"
                            placeholder="Select channels"
                            className="w-full h-11"
                            options={[
                                { value: 'bank_transfer', label: 'Bank Transfer' },
                                { value: 'card', label: 'Card' },
                                { value: 'ussd', label: 'USSD' },
                                { value: 'pos', label: 'POS' },
                            ]}
                        />
                    </div>
                )}

                {type === 'customers' && (
                    <div>
                        <Text strong className="block mb-2 text-gray-700">Tier / Level</Text>
                        <Select
                            placeholder="Select tier"
                            className="w-full h-11"
                            options={[
                                { value: '1', label: 'Tier 1' },
                                { value: '2', label: 'Tier 2' },
                                { value: '3', label: 'Tier 3' },
                            ]}
                        />
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default FilterModal;
