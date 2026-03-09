import { Button, Card, Col, Form, Input, Row, message } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';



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



    return (
        <div className="space-y-6">
            {/* KYC Status Section */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-200 shadow-sm">
                {/* Decorative accent line */}
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${initialValues.kycStatus === 'verified' ? 'bg-green-500' : 'bg-amber-500'
                    }`} />

                <div className="px-4 py-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                        {/* Icon and content section */}
                        <div className="flex-1 flex items-start gap-4 min-w-0">
                            {/* Animated icon container */}
                            {/* <div className={`
                    relative flex-shrink-0 p-3 rounded-xl transition-all duration-300
                    ${initialValues.kycStatus === 'verified'
                                    ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                                    : 'bg-amber-500 text-white shadow-lg shadow-amber-200'
                                }
                `}>
                                {initialValues.kycStatus === 'verified'
                                    ? <SafetyCertificateOutlined className="text-xl animate-pulse" />
                                    : <WarningOutlined className="text-xl" />
                                }
                            </div> */}

                            {/* Text content with improved typography */}
                            <div className="space-y-1">
                                <h1 className="!mb-0 font-medium text-gray-900 tracking-wide">
                                    KYC Verification Status:{' '}
                                    <span className={`
                            inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-medium
                            ${initialValues.kycStatus === 'verified'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-amber-100 text-amber-700'
                                        }
                        `}>
                                        {initialValues.kycStatus === 'verified' && (
                                            <SafetyCertificateOutlined className="text-xs" />
                                        )}
                                        {initialValues.kycStatus?.toUpperCase() || 'UNVERIFIED'}
                                    </span>
                                </h1>

                                <h3 className="block text-sm text-gray-600 leading-wide tracking-wide">
                                    {initialValues.kycStatus === 'verified'
                                        ? 'Your account is fully verified. You have access to all features and higher transaction limits.'
                                        : 'Complete your KYC verification to unlock full account features and higher transaction limits.'}
                                </h3>

                                {/* Progress indicator for unverified users */}
                                {initialValues.kycStatus !== 'verified' && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <p className="text-xs">
                                            Step 1 of 3 completed
                                        </p>
                                        <div className="h-1.5 w-24 bg-gray-200 rounded-full overflow-hidden">
                                            <div className="h-full w-1/3 bg-amber-500 rounded-full animate-pulse" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* CTA Button with improved styling */}
                        {initialValues.kycStatus !== 'verified' && (
                            <div className="flex-shrink-0 w-full sm:w-auto">
                                <Button
                                    type="primary"
                                    size="large"
                                    className={`
                            w-full sm:w-auto font-semibold shadow-md
                            !bg-green-600
                            hover:from-green-600 hover:to-green-700
                            border-none text-white px-6 py-2.5
                            transform transition-all duration-200
                            hover:scale-105 hover:shadow-lg
                            focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                        `}
                                    onClick={() => navigate('/kyc')}
                                >
                                    Complete Verification
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Card>
                <h3 className="mb-6 text-xl font-medium tracking-wide">Personal Profile</h3>

                <Form
                    form={form}
                    layout="vertical"
                    initialValues={initialValues}
                    onFinish={handleFinish}
                >
                    <Row gutter={24}>
                        {/* <Col xs={24} md={8} className="flex flex-col items-center mb-6 md:mb-0">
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
                        </Col> */}

                        <Col className='!w-full'>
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
