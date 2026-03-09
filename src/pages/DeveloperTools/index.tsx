import React, { useState } from 'react';
import {
    Typography,
    Card,
    Row,
    Col,
    Input,
    Button,
    message
} from 'antd';
import {
    FiEye,
    FiEyeOff,
    FiCopy,
    FiPlus,
    FiInfo,
    FiExternalLink,
    FiAlertCircle
} from 'react-icons/fi';

const { Text } = Typography;

const DeveloperTools: React.FC = () => {
    const [showSecret, setShowSecret] = useState(false);
    const [activeTab, setActiveTab] = useState<'All' | 'Success' | 'Failed'>('All');
    const [secretKey] = useState("sk_test_51Mz9V7SJfG98A0Hk7R4b2n1m0LpVq3w5e6r7t8y9u0iO");
    const [publicKey] = useState("pk_test_7787e99a0718c684d9d64b8895f182a18e357c7b");

    const copyToClipboard = (text: string, type: string) => {
        navigator.clipboard.writeText(text);
        message.success(`${type} copied to clipboard`);
    };

    const apiCalls = [
        { method: "PUT", name: "Getting Cart", url: "https://www.fikristudio.com/employee", time: "14:53:24", hits: "2x hits", status: "PASS" },
        { method: "POST", name: "User Authentication", url: "https://api.suntrust.com/v1/auth", time: "14:55:10", hits: "1x hits", status: "PASS" },
        { method: "GET", name: "Fetch Dashboard Data", url: "https://api.suntrust.com/v1/stats", time: "14:56:05", hits: "5x hits", status: "PASS" },
        { method: "OPT", name: "Getting Cart", url: "https://www.fikristudio.com/employee", time: "14:53:24", hits: "0x hits", status: "FAIL" },
        { method: "POST", name: "Create Transaction", url: "https://api.suntrust.com/v1/txns", time: "15:01:22", hits: "1x hits", status: "FAIL" },
        { method: "PATCH", name: "Update Profile", url: "https://api.suntrust.com/v1/user", time: "15:05:45", hits: "1x hits", status: "PASS" },
        { method: "DELETE", name: "Remove Webhook", url: "https://api.suntrust.com/v1/webhooks", time: "15:10:00", hits: "0x hits", status: "FAIL" },
    ];

    const filteredCalls = apiCalls.filter(call => {
        if (activeTab === 'All') return true;
        if (activeTab === 'Success') return call.status === 'PASS';
        if (activeTab === 'Failed') return call.status === 'FAIL';
        return true;
    });

    return (
        <div className=" min-h-screen px-3 py-5">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h3 className="text-xl font-medium tracking-wide">Developer Tools</h3>
                    <p className="text-sm text-gray-600">Manage your API configuration and monitor developer activity.</p>
                </div>
                <Button
                    type="primary"
                    icon={<FiExternalLink />}
                    className="!bg-green-800 text-white border-none hover:!bg-green-900 shadow-sm font-medium h-10 px-5 flex items-center gap-2"
                    onClick={() => window.open('https://docs.suntrust.com/api', '_blank')}
                >
                    API Documentation
                </Button>
            </div>

            {/* API Configuration Card */}
            <div className='mb-8'>

                <Card
                    title={<span className="block mb-4 text-lg font-semibold">API Configuration - Test Mode</span>}
                    className="shadow-sm rounded-xl border-none"
                >
                    {/* Warning Alert */}
                    <div className="bg-red-50 border border-red-100 rounded-lg p-4 mb-8 flex items-start gap-3">
                        <FiAlertCircle className="text-red-500 mt-1 flex-shrink-0" size={18} />
                        <Text className="text-red-700">
                            These keys are for testing only. Please <span className="font-bold uppercase text-[10px]">do not</span> use them in production.
                        </Text>
                    </div>

                    <div className="space-y-8">
                        <Row gutter={[48, 24]}>
                            {/* Secret Key */}
                            <Col xs={24} lg={12}>
                                <div className="space-y-2">
                                    <Text strong>Test Secret Key</Text>
                                    <div className="space-y-2">
                                        <Input.Password
                                            value={secretKey}
                                            readOnly
                                            visibilityToggle={{ visible: showSecret, onVisibleChange: setShowSecret }}
                                            className="h-12 rounded-lg border-gray-200 bg-gray-50/50"
                                            iconRender={(visible) => (visible ? <FiEye size={18} /> : <FiEyeOff size={18} />)}
                                        />
                                        <div className="flex items-center gap-1">
                                            <button className="text-blue-600 text-sm hover:underline font-medium">Generate new secret key</button>
                                            <FiInfo className="text-gray-400 cursor-help" size={14} />
                                        </div>
                                    </div>
                                </div>
                            </Col>

                            {/* Public Key */}
                            <Col xs={24} lg={12}>
                                <div className="space-y-2">
                                    <Text strong>Test Public Key</Text>
                                    <Input
                                        value={publicKey}
                                        readOnly
                                        className="h-12 rounded-lg border-gray-200 bg-gray-50/50"
                                        suffix={
                                            <FiCopy
                                                className="text-gray-400 cursor-pointer hover:text-blue-600"
                                                onClick={() => copyToClipboard(publicKey, "Public Key")}
                                            />
                                        }
                                    />
                                </div>
                            </Col>

                            {/* IP Whitelist */}
                            <Col xs={24} lg={12}>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1">
                                        <Text strong>IP Whitelist</Text>
                                        <FiInfo className="text-gray-400 cursor-help" size={14} />
                                    </div>
                                    <Button
                                        icon={<FiPlus />}
                                        className="h-12 w-full rounded-lg border-dashed border-gray-300 text-gray-500 hover:text-blue-600 hover:border-blue-400 flex items-center justify-center bg-gray-50/50"
                                    >
                                        Add IP addresses
                                    </Button>
                                </div>
                            </Col>

                            {/* Callback URL */}
                            <Col xs={24} lg={12}>
                                <div className="space-y-2">
                                    <Text strong>Test Callback URL</Text>
                                    <Input
                                        placeholder="https://example.com"
                                        className="h-12 rounded-lg border-gray-200"
                                    />
                                </div>
                            </Col>

                            {/* Webhook URL */}
                            <Col xs={24} lg={12}>
                                <div className="space-y-2">
                                    <Text strong>Test Webhook URL</Text>
                                    <Input
                                        placeholder="https://example.com"
                                        className="h-12 rounded-lg border-gray-200"
                                    />
                                </div>
                            </Col>
                        </Row>

                        {/* Save Changes */}
                        <div className="pt-4 border-t border-gray-50 flex justify-end">
                            <Button type="primary" className="h-11 px-12 rounded-lg !bg-green-800 hover:!bg-green-900 font-medium">
                                Save changes
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>

            {/* API Calls Card */}
            <div>
                <Card
                    title={
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                <span className="text-lg font-semibold">API Calls</span>
                                <FiInfo className="text-gray-400 cursor-help" size={16} />
                            </div>
                            <div className="bg-gray-100 p-1 rounded-lg flex gap-1">
                                {(['All', 'Success', 'Failed'] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                        </div>
                    }
                    className="shadow-sm rounded-xl border-none"
                >
                    <div className="space-y-1">
                        {filteredCalls.map((call, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 hover:bg-gray-50/80 rounded-xl transition-all group"
                            >
                                <div className="flex items-center gap-6">
                                    {/* Method Badge */}
                                    <span className={`w-14 h-7 flex items-center justify-center rounded-lg text-[10px] font-black tracking-widest ${call.method === 'PUT' ? 'bg-blue-100 text-blue-700' :
                                        call.method === 'POST' ? 'bg-orange-100 text-orange-700' :
                                            call.method === 'GET' ? 'bg-green-100 text-green-700' :
                                                call.method === 'DELETE' ? 'bg-red-100 text-red-700' :
                                                    'bg-purple-100 text-purple-700'
                                        }`}>
                                        {call.method}
                                    </span>

                                    {/* Name and Info */}
                                    <div className="space-y-1">
                                        <Text strong className="text-base text-gray-800">{call.name}</Text>
                                        <div className="flex items-center gap-2 text-xs text-gray-400">
                                            <span className="hover:text-blue-500 cursor-pointer transition-colors">({call.url})</span>
                                            <span>•</span>
                                            <span>{call.time}</span>
                                            <span>•</span>
                                            <span className="font-medium text-gray-500">{call.hits}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    {/* Status Badge */}
                                    <div className={`px-4 py-1 rounded font-black text-[10px] tracking-widest ${call.status === 'PASS' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                                        }`}>
                                        {call.status}
                                    </div>

                                    {/* Detail Link */}
                                    <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                        <FiExternalLink size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {filteredCalls.length === 0 && (
                            <div className="py-12 text-center">
                                <Text type="secondary">No {activeTab === 'All' ? '' : activeTab.toLowerCase()} API calls found.</Text>
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default DeveloperTools;
