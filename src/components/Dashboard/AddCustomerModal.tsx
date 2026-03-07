import { Modal, Form, Input, Button, Row, Col, DatePicker } from "antd";

interface AddCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (values: any) => void;
    isLoading?: boolean;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ isOpen, onClose, onSubmit, isLoading = false }) => {
    const [form] = Form.useForm();

    const handleSubmit = (values: any) => {
        onSubmit({
            ...values,
            dateOfBirth: values.dateOfBirth?.format("YYYY-MM-DD")
        });
    };

    return (
        <Modal
            title="Add New Customer"
            open={isOpen}
            onCancel={onClose}
            footer={null}
            width={700}
            destroyOnClose
            centered
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                className="mt-4"
            >
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="firstName"
                            label="First Name"
                            rules={[{ required: true, message: "Please enter first name" }]}
                        >
                            <Input placeholder="Enter first name" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="lastName"
                            label="Last Name"
                            rules={[{ required: true, message: "Please enter last name" }]}
                        >
                            <Input placeholder="Enter last name" />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="middleName"
                            label="Middle Name"
                        >
                            <Input placeholder="Enter middle name (optional)" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="dateOfBirth"
                            label="Date of Birth"
                            rules={[{ required: true, message: "Please select date of birth" }]}
                        >
                            <DatePicker className="w-full" format="YYYY-MM-DD" placeholder="Select date of birth" />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="email"
                            label="Email Address"
                            rules={[
                                { required: true, message: "Please enter email address" },
                                { type: "email", message: "Please enter a valid email" }
                            ]}
                        >
                            <Input placeholder="Enter email address" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="phoneNumber"
                            label="Phone Number"
                            rules={[{ required: true, message: "Please enter phone number" }]}
                        >
                            <Input placeholder="Enter phone number" />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="bvn"
                            label="BVN"
                            rules={[{ required: true, message: "Please enter BVN" }]}
                        >
                            <Input placeholder="Enter Bank Verification Number" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="businessName"
                            label="Business Name"
                        >
                            <Input placeholder="Enter business name (optional)" />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item
                            name="street"
                            label="Street Address"
                            rules={[{ required: true, message: "Please enter street address" }]}
                        >
                            <Input placeholder="Enter street" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item
                            name="lga"
                            label="LGA"
                            rules={[{ required: true, message: "Please enter LGA" }]}
                        >
                            <Input placeholder="Enter LGA" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item
                            name="state"
                            label="State"
                            rules={[{ required: true, message: "Please enter state" }]}
                        >
                            <Input placeholder="Enter state" />
                        </Form.Item>
                    </Col>
                </Row>

                <div className="flex justify-end gap-3 mt-6">
                    <Button onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="primary" htmlType="submit" className="!bg-[#01491d]" loading={isLoading}>
                        Add Customer
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};

export default AddCustomerModal;
