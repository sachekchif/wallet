import { Button, Card, Col, Form, Input, Row } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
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
    }
}: UserProfileSectionProps) => {
    const [form] = Form.useForm();
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-200 shadow-sm p-6">
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${initialValues.kycStatus === 'verified' ? 'bg-green-500' : 'bg-amber-500'}`} />
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                    <div className="flex-1 space-y-1">
                        <h1 className="!mb-0 font-medium text-gray-900 tracking-wide">
                            KYC Verification Status:{' '}
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-medium ${initialValues.kycStatus === 'verified' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                {initialValues.kycStatus === 'verified' && <SafetyCertificateOutlined className="text-xs" />}
                                {initialValues.kycStatus?.toUpperCase() || 'UNVERIFIED'}
                            </span>
                        </h1>
                        <h3 className="text-sm text-gray-600 leading-relaxed">
                            {initialValues.kycStatus === 'verified' ? 'Your account is fully verified.' : 'Complete your KYC verification to unlock full features.'}
                        </h3>
                    </div>
                    {initialValues.kycStatus !== 'verified' && (
                        <Button type="primary" size="large" className="!bg-green-600 font-semibold" onClick={() => navigate('/kyc')}>
                            Complete Verification
                        </Button>
                    )}
                </div>
            </div>

            <Card>
                <h3 className="mb-6 text-xl font-medium tracking-wide">Personal Profile</h3>
                <Form form={form} layout="vertical" initialValues={initialValues}>
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item label="Full Name" name="fullName"><Input prefix={<UserOutlined />} placeholder="John Doe" /></Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="Email Address" name="email"><Input prefix={<MailOutlined />} disabled /></Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="Phone Number" name="phone"><Input prefix={<PhoneOutlined />} placeholder="+234..." /></Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="Role" name="role"><Input disabled /></Form.Item>
                        </Col>
                        {/* Save changes hidden as requested */}
                    </Row>
                </Form>
            </Card>
        </div>
    );
};
