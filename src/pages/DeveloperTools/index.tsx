import React, { useState, useEffect } from 'react';
import { Typography, Card, Row, Col, Input, Button, message, Spin } from 'antd';
import { FiEye, FiEyeOff, FiCopy, FiExternalLink, FiAlertCircle, FiSave } from 'react-icons/fi';
import { useFetchOrganizationDetailsQuery, useUpdateOrganizationDetailsMutation } from '../../store/api/configApi';

const { Text } = Typography;

const DeveloperTools: React.FC = () => {
    const { data: orgDetails, isLoading: isFetching } = useFetchOrganizationDetailsQuery();
    const [updateOrgDetails, { isLoading: isUpdating }] = useUpdateOrganizationDetailsMutation();

    const [showSecret, setShowSecret] = useState(false);
    const [webhookUrl, setWebhookUrl] = useState('');
    const [inflowEvent, setInflowEvent] = useState(false);
    const [outflowEvent, setOutflowEvent] = useState(false);

    useEffect(() => {
        if (orgDetails?.data) {
            setWebhookUrl(orgDetails.data.webhook || '');
            setInflowEvent(orgDetails.data.inflowEvent || false);
            setOutflowEvent(orgDetails.data.outflowEvent || false);
        }
    }, [orgDetails]);

    const copyToClipboard = (text: string, type: string) => {
        navigator.clipboard.writeText(text);
        message.success(`${type} copied to clipboard`);
    };

    const handleUpdateWebhook = async () => {
        try {
            await updateOrgDetails({ webhook: webhookUrl, inflowEvent, outflowEvent }).unwrap();
            message.success('Configuration updated successfully');
        } catch (error) {
            message.error('Failed to update configuration');
        }
    };

    if (isFetching) return <div className="flex justify-center items-center h-screen"><Spin size="large" /></div>;

    return (
        <div className="min-h-screen px-3 py-5">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h3 className="text-xl font-medium tracking-wide">Developer Tools</h3>
                    <p className="text-sm text-gray-600">Manage your API configuration.</p>
                </div>
                <Button type="primary" icon={<FiExternalLink />} className="!bg-green-800" onClick={() => window.open('https://trustwallet-docs.suntrustng.com/docs/intro', '_blank')}>Documentation</Button>
            </div>

            <Card title={<span className="text-lg font-semibold">API Configuration</span>} className="shadow-sm rounded-xl border-none">
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-8 flex items-start gap-3">
                    <FiAlertCircle className="text-blue-500 mt-1" size={18} />
                    <Text className="text-blue-700">Keep your secret keys secure.</Text>
                </div>

                <div className="space-y-8">
                    <Row gutter={[48, 24]}>
                        <Col xs={24} lg={12}>
                            <div className="space-y-2">
                                <Text strong>Secret Key</Text>
                                <Input.Password value={orgDetails?.data?.secret_Key} readOnly visibilityToggle={{ visible: showSecret, onVisibleChange: setShowSecret }} className="h-12 bg-gray-50/50" iconRender={(visible) => (visible ? <FiEye /> : <FiEyeOff />)} />
                            </div>
                        </Col>
                        <Col xs={24} lg={12}>
                            <div className="space-y-2">
                                <Text strong>Bearer Token</Text>
                                <Input value={orgDetails?.data?.bearer_Token} readOnly className="h-12 bg-gray-50/50" suffix={<FiCopy className="cursor-pointer" onClick={() => copyToClipboard(orgDetails?.data?.bearer_Token || '', "Bearer Token")} />} />
                            </div>
                        </Col>
                        <Col xs={24} lg={12}>
                            <div className="space-y-2">
                                <Text strong>Webhook URL</Text>
                                <div className="flex gap-2">
                                    <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://..." className="h-12" />
                                    <Button type="primary" icon={<FiSave />} loading={isUpdating} onClick={handleUpdateWebhook} className="h-12 !bg-blue-600">Update</Button>
                                </div>
                                <div className="flex gap-4 mt-2">
                                    <label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={inflowEvent} onChange={(e) => setInflowEvent(e.target.checked)} /> Inflow</label>
                                    <label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={outflowEvent} onChange={(e) => setOutflowEvent(e.target.checked)} /> Outflow</label>
                                </div>
                            </div>
                        </Col>
                    </Row>
                </div>
            </Card>
        </div>
    );
};

export default DeveloperTools;
