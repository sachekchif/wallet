import { Button, Card, Form, Input, Typography, message, Tag, Descriptions } from 'antd';
import { BankOutlined, MailOutlined, PhoneOutlined, UserOutlined, SafetyCertificateOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface BusinessInfo {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId?: string;
}

interface BusinessInfoSectionProps {
  initialValues: BusinessInfo;
  onSave: (values: BusinessInfo) => Promise<void>;
  loading: boolean;
  kycData?: any;
}

export const BusinessInfoSection = ({ initialValues, onSave, loading, kycData }: BusinessInfoSectionProps) => {
  const [form] = Form.useForm();

  const handleSubmit = async (values: BusinessInfo) => {
    try {
      await onSave(values);
      message.success('Business information updated successfully');
    } catch (error) {
      message.error('Failed to update business information');
    }
  };

  return (
    <>
      <Card>
        <Title level={4} className="mb-6">
          Business Information
        </Title>

        <Form
          form={form}
          layout="vertical"
          initialValues={initialValues}
          onFinish={handleSubmit}
        >
          <Form.Item
            name="businessName"
            label="Business Name"
            rules={[{ required: true, message: 'Please enter your business name' }]}
          >
            <Input prefix={<BankOutlined />} placeholder="Your Company Inc." />
          </Form.Item>

          <Form.Item
            name="contactName"
            label="Contact Person"
            rules={[{ required: true, message: 'Please enter a contact name' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="John Doe" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="contact@yourcompany.com" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Phone"
            rules={[{ required: true, message: 'Please enter your phone number' }]}
          >
            <Input prefix={<PhoneOutlined />} placeholder="+1 (555) 123-4567" />
          </Form.Item>

          <Form.Item
            name="address"
            label="Business Address"
            rules={[{ required: true, message: 'Please enter your business address' }]}
          >
            <Input.TextArea rows={3} placeholder="123 Business St, City, Country" />
          </Form.Item>

          <Form.Item
            name="taxId"
            label="Tax ID (Optional)"
          >
            <Input placeholder="Tax Identification Number" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Save Changes
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card className="mt-6">
        <div className="flex items-center gap-2 mb-6">
          <SafetyCertificateOutlined className="text-xl text-green-600" />
          <Title level={4} className="!mb-0">
            Organization KYC Information
          </Title>
        </div>

        {kycData ? (
          <Descriptions column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }} bordered size="middle">
            {Object.entries(kycData).map(([key, value]) => {
              // Display nested objects nicely if any exist or handle arrays
              if (typeof value === 'object' && value !== null) {
                return null; // Skip deep objects for simple display, or render them
              }
              return (
                <Descriptions.Item
                  key={key}
                  label={<span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>}
                >
                  {typeof value === 'boolean' ? (
                    <Tag color={value ? 'green' : 'red'}>{value ? 'Yes' : 'No'}</Tag>
                  ) : String(value)}
                </Descriptions.Item>
              );
            })}
          </Descriptions>
        ) : (
          <div className="p-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <Text type="secondary">No KYC information available or pending verification.</Text>
          </div>
        )}
      </Card>
    </>
  );
};