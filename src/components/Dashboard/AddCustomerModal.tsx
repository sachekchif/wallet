import React, { useState, useMemo } from "react";
import { Modal, Form, Input, Button, Row, Col, DatePicker, Result, Select } from "antd";
import { CheckCircleFilled } from "@ant-design/icons";
import locationsData from "../../Utils/locations.json";

interface AddCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (values: any) => void;
    isLoading?: boolean;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ isOpen, onClose, onSubmit, isLoading = false }) => {
    const [form] = Form.useForm();
    const [isSuccess, setIsSuccess] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedState, setSelectedState] = useState<string | null>(null);

    const lgas = useMemo(() => {
        if (!selectedState) return [];
        const stateObj = locationsData.find((s: any) => s.state === selectedState);
        return stateObj ? stateObj.lgas : [];
    }, [selectedState]);

    const handleNext = async () => {
        try {
            // Validate only the fields in Step 1
            await form.validateFields(["firstName", "lastName", "middleName", "dateOfBirth", "email", "phoneNumber"]);
            setCurrentStep(2);
        } catch (error) {
            console.error("Step 1 validation failed", error);
        }
    };

    const handleBack = () => {
        setCurrentStep(1);
    };

    const handleSubmit = async (values: any) => {
        try {
            await onSubmit({
                ...values,
                dateOfBirth: values.dateOfBirth?.format("YYYY-MM-DD")
            });
            setIsSuccess(true);
        } catch (error) {
            // Error handling is managed by parent onSubmit
        }
    };

    const handleClose = () => {
        setIsSuccess(false);
        setCurrentStep(1);
        form.resetFields();
        onClose();
    };

    return (
        <Modal
            title={!isSuccess ? (
                <div className="flex flex-col gap-1">
                    <span className="text-lg font-bold">Add New Customer</span>
                    <div className="flex items-center gap-2 mt-2">
                        <div className={`h-1.5 flex-1 rounded-full ${currentStep >= 1 ? 'bg-green-600' : 'bg-gray-100'}`} />
                        <div className={`h-1.5 flex-1 rounded-full ${currentStep >= 2 ? 'bg-green-600' : 'bg-gray-100'}`} />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2">Step {currentStep}/2</span>
                    </div>
                </div>
            ) : "Registration Complete"}
            open={isOpen}
            onCancel={handleClose}
            footer={null}
            width={600}
            destroyOnClose
            centered
            className="add-customer-modal"
        >
            {isSuccess ? (
                <div className="py-8">
                    <Result
                        status="success"
                        icon={<CheckCircleFilled className="text-6xl text-green-600" />}
                        title={<span className="text-2xl font-bold text-gray-900">Customer Added Successfully!</span>}
                        subTitle={
                            <div className="text-gray-500 max-w-sm mx-auto">
                                The new customer has been registered in the system and can now begin transactions.
                            </div>
                        }
                        extra={[
                            <Button
                                type="primary"
                                key="close"
                                onClick={handleClose}
                                className="!bg-[#01491d] h-12 px-12 rounded-xl text-lg font-semibold border-none"
                            >
                                Done
                            </Button>
                        ]}
                    />
                </div>
            ) : (
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    className="mt-6"
                    requiredMark={false}
                >
                    <div className="max-h-[60vh] md:max-h-none overflow-y-auto overflow-x-hidden px-1 mb-8">
                        <div className={currentStep === 1 ? "space-y-4 animate-in fade-in duration-300" : "hidden"}>
                            <h4 className="text-xs font-normal tracking-wider mb-4 text-gray-400 uppercase tracking-widest">Personal Information</h4>
                            <Row gutter={[16, 0]}>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="firstName"
                                        label={<span className="text-xs font-semibold text-gray-600">First Name</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <Input placeholder="Enter first name" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="lastName"
                                        label={<span className="text-xs font-semibold text-gray-600">Last Name</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <Input placeholder="Enter last name" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="middleName"
                                        label={<span className="text-xs font-semibold text-gray-600">Middle Name</span>}
                                    >
                                        <Input placeholder="Enter middle name" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="dateOfBirth"
                                        label={<span className="text-xs font-semibold text-gray-600">Date of Birth</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <DatePicker className="w-full h-10 sm:h-12 rounded-lg" format="YYYY-MM-DD" placeholder="Select date" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="email"
                                        label={<span className="text-xs font-semibold text-gray-600">Email Address</span>}
                                        rules={[
                                            { required: true, message: "Required" },
                                            { type: "email", message: "Invalid email" }
                                        ]}
                                    >
                                        <Input placeholder="Enter email address" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="phoneNumber"
                                        label={<span className="text-xs font-semibold text-gray-600">Phone Number</span>}
                                        rules={[
                                            { required: true, message: "Required" },
                                            { pattern: /^\d{10,11}$/, message: "Must be 10 or 11 digits" }
                                        ]}
                                    >
                                        <div className="h-10 sm:h-12 [&_.ant-input-wrapper]:!h-full [&_.ant-input-group-addon]:!h-full  [&_.ant-input-group-addon]:!items-center [&_.ant-input]:!h-full">
                                            <Input
                                                addonBefore="+234"
                                                maxLength={11}
                                                placeholder="Enter phone number"
                                                className="rounded-lg h-full"
                                            />
                                        </div>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>

                        <div className={currentStep === 2 ? "space-y-4 animate-in fade-in duration-300" : "hidden"}>
                            <h4 className="text-xs font-medium tracking-widest mb-4">Verification & Physical Address</h4>
                            <Row gutter={[16, 0]}>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="bvn"
                                        label={<span className="text-xs font-semibold text-gray-600">BVN</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <Input placeholder="Enter verification number" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="businessName"
                                        label={<span className="text-xs font-semibold text-gray-400 italic">Business Name (optional)</span>}
                                    >
                                        <Input placeholder="Enter business name" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="state"
                                        label={<span className="text-xs font-semibold text-gray-600">State</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder="Select state"
                                            className="h-10 sm:h-12"
                                            onChange={(value) => {
                                                setSelectedState(value);
                                                form.setFieldsValue({ lga: undefined });
                                            }}
                                            options={locationsData.map((s: any) => ({ label: s.state, value: s.state }))}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        name="lga"
                                        label={<span className="text-xs font-semibold text-gray-600">LGA</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder="Select LGA"
                                            className="h-10 sm:h-12"
                                            disabled={!selectedState}
                                            options={lgas.map((lga: string) => ({ label: lga, value: lga }))}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col xs={24}>
                                    <Form.Item
                                        name="street"
                                        label={<span className="text-xs font-semibold text-gray-600">Street Address</span>}
                                        rules={[{ required: true, message: "Required" }]}
                                    >
                                        <Input placeholder="Enter full street address" className="h-10 sm:h-12 rounded-lg" />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-100">
                        {currentStep === 1 ? (
                            <Button onClick={handleClose} className="h-12 px-8 rounded-lg font-medium border-gray-200">
                                Cancel
                            </Button>
                        ) : (
                            <Button onClick={handleBack} className="h-12 px-8 rounded-lg font-medium border-gray-200">
                                Back
                            </Button>
                        )}

                        {currentStep === 1 ? (
                            <Button
                                type="primary"
                                onClick={handleNext}
                                className="!bg-[#01491d] h-12 px-12 rounded-lg font-semibold border-none ml-auto"
                            >
                                Next
                            </Button>
                        ) : (
                            <Button
                                type="primary"
                                htmlType="submit"
                                className="!bg-[#01491d] h-12 px-12 rounded-lg font-semibold border-none ml-auto"
                                loading={isLoading}
                                disabled={isLoading}
                            >
                                {isLoading ? "Saving..." : "Add Customer"}
                            </Button>
                        )}
                    </div>
                </Form>
            )}
        </Modal>
    );
};

export default AddCustomerModal;
