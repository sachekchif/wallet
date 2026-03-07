import { Button, Card, Col, Form, Input, Row, Typography, Avatar, Upload, message } from 'antd';
import { UserOutlined, UploadOutlined, MailOutlined, PhoneOutlined, SafetyCertificateOutlined, WarningOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

interface UserProfileInfo {
    fullName: string;
    email: string;
    phone: string;
    role: string;
    department: string;
    avatarUrl?: string;
    kycStatus?: 'verified' | 'pending' | 'unverified';
}

interface UserProfileSectionProps {
    initialValues?: UserProfileInfo;
    onSave?: (values: UserProfileInfo) => Promise<void>;
    loading?: boolean;
}

export const UserProfileSection = ({
    initialValues = {
        fullName: 'Samuel Okafor',
        email: 'samuel.o@suntrust.com',
        phone: '+234 800 123 4567',
        role: 'Administrator',
        department: 'IT Support',
        avatarUrl: '',
        kycStatus: 'unverified'
    },
    onSave,
    loading
}: UserProfileSectionProps) => {
    const [form] = Form.useForm();
    const [imageUrl, setImageUrl] = useState<string>(initialValues.avatarUrl || '');
    const navigate = useNavigate();

    const handleFinish = async (values: any) => {
        // use setImageUrl to prevent lint warning if not used yet anywhere else
        if (onSave) {
            await onSave({ ...values, avatarUrl: imageUrl });
        } else {
            setImageUrl(imageUrl);
            message.success('Profile updated successfully');
        }
    };

    const handleUpload = (info: any) => {
        // Mock upload
        if (info.file.status === 'done' || info.file.status === 'uploading') {
            // usually we'd get the url from response, here we just mock
            message.success(`${info.file.name} file uploaded successfully`);
        }
    };

    return (
        <div className="space-y-6">
            {/* KYC Status Section */}
            <Card className="mt-6 border-l-4 border-l-amber-500 bg-amber-50/30">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-full ${initialValues.kycStatus === 'verified' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                            {initialValues.kycStatus === 'verified' ? <SafetyCertificateOutlined className="text-xl" /> : <WarningOutlined className="text-xl" />}
                        </div>
                        <div>
                            <Title level={5} className="!mb-1">
                                KYC Verification Status: <span className={initialValues.kycStatus === 'verified' ? 'text-green-600' : 'text-amber-600 uppercase'}>{initialValues.kycStatus || 'UNVERIFIED'}</span>
                            </Title>
                            <Typography.Text type="secondary" className="text-sm">
                                {initialValues.kycStatus === 'verified'
                                    ? 'Your account is fully verified. You have access to all features.'
                                    : 'Complete your KYC verification to unlock full account features and higher transaction limits.'}
                            </Typography.Text>
                        </div>
                    </div>
                    {initialValues.kycStatus !== 'verified' && (
                        <Button
                            type="primary"
                            className="bg-amber-500 hover:bg-amber-600 text-white font-medium shadow-sm whitespace-nowrap"
                            icon={<SafetyCertificateOutlined />}
                            onClick={() => navigate('/kyc')}
                        >
                            Complete KYC
                        </Button>
                    )}
                </div>
            </Card>

            <Card>
                <Title level={4} className="mb-6">
                    Personal Profile
                </Title>

                <Form
                    form={form}
                    layout="vertical"
                    initialValues={initialValues}
                    onFinish={handleFinish}
                >
                    <Row gutter={24}>
                        <Col xs={24} md={8} className="flex flex-col items-center mb-6 md:mb-0">
                            <div className="mb-4">
                                <Avatar size={120} icon={<UserOutlined />} src={imageUrl} />
                            </div>
                            <Upload
                                showUploadList={false}
                                beforeUpload={() => false}
                                onChange={handleUpload}
                            >
                                <Button icon={<UploadOutlined />}>Change Avatar</Button>
                            </Upload>
                            <div className="mt-4 text-center">
                                <Typography.Text type="secondary" className="block text-xs">
                                    Allowed *.jpeg, *.jpg, *.png, *.gif
                                </Typography.Text>
                                <Typography.Text type="secondary" className="block text-xs">
                                    Max size of 3.1 MB
                                </Typography.Text>
                            </div>
                        </Col>

                        <Col xs={24} md={16}>
                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Full Name"
                                        name="fullName"
                                        rules={[{ required: true, message: 'Please enter your name' }]}
                                    >
                                        <Input prefix={<UserOutlined />} placeholder="John Doe" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Email Address"
                                        name="email"
                                        rules={[
                                            { required: true, message: 'Please enter email' },
                                            { type: 'email', message: 'Please enter a valid email' }
                                        ]}
                                    >
                                        <Input prefix={<MailOutlined />} placeholder="john@example.com" disabled />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Phone Number"
                                        name="phone"
                                    >
                                        <Input prefix={<PhoneOutlined />} placeholder="+1234567890" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Role"
                                        name="role"
                                    >
                                        <Input disabled />
                                    </Form.Item>
                                </Col>
                                <Col xs={24}>
                                    <Form.Item
                                        label="Department"
                                        name="department"
                                    >
                                        <Input placeholder="Engineering" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <div className="flex justify-end mt-4">
                                <Button type="primary" htmlType="submit" loading={loading} className="!bg-[#01491d]">
                                    Save Changes
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Form>
            </Card>
        </div>
    );
};
