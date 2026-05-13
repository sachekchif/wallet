import { useState } from 'react';
import { Typography, Steps, Form, Input, Button, message, Result, Select, InputNumber } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import SunLogo from '../../assets/images/sun.png';
import {
    useFetchIndustriesQuery,
    useFetchBusinessTypesQuery,
    useFetchIndustryCategoriesQuery,
    useUpdateKycInfoMutation
} from '../../store/api/profileApi';

const { Title, Text } = Typography;

const KYCOnboardingPage = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    // Fetch dropdown data
    const { data: industriesData, isLoading: industriesLoading } = useFetchIndustriesQuery();
    const { data: businessTypesData, isLoading: businessTypesLoading } = useFetchBusinessTypesQuery();

    const selectedIndustry = Form.useWatch('industryId', form);
    const { data: categoryData, isLoading: categoryLoading } = useFetchIndustryCategoriesQuery(selectedIndustry, {
        skip: !selectedIndustry
    });

    const [updateKycInfo] = useUpdateKycInfoMutation();

    const stepFields = [
        ['businessTypeId', 'industryId', 'industryCategoryId', 'projectedAnnualVolume', 'staffSize', 'tin', 'business_domain', 'business_description'],
        ['phone', 'email', 'business_address', 'settlement_account']
    ];

    const handleNext = async () => {
        try {
            await form.validateFields(stepFields[currentStep]);
            setCurrentStep(currentStep + 1);
        } catch (error) {
            // Validation failed
        }
    };

    const handlePrevious = () => {
        setCurrentStep(currentStep - 1);
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setIsSubmitting(true);

            // Map form values to the KYC Info payload structure
            const payload = {
                projectedAnnualVolume: values.projectedAnnualVolume ? String(values.projectedAnnualVolume) : "",
                staffSize: values.staffSize || "",
                industryId: values.industryId,
                businessTypeId: values.businessTypeId,
                industryCategoryId: values.industryCategoryId,
                settlement_account: values.settlement_account,
                phone_number: values.phone,
                email: values.email,
                business_address: values.business_address,
                business_desc: values.business_description,
                business_url: values.business_domain,
                tin: values.tin
            };

            const res = await updateKycInfo(payload).unwrap();

            if (res?.statusCode !== "00") {
                throw { data: { statusMessage: res?.statusMessage || 'An error occurred while submitting KYC info' } };
            }

            setIsSubmitting(false);
            setIsCompleted(true);
            message.success('KYC Information submitted successfully!');
        } catch (error: any) {
            setIsSubmitting(false);
            if (error?.errorFields) {
                // Validation failed, do nothing, antd shows errors
            } else {
                const msg = error?.data?.statusMessage || error?.statusMessage || 'Failed to submit KYC information. Please try again.';
                const lowerMsg = msg.toLowerCase();

                if (lowerMsg.includes("url") || lowerMsg.includes("domain")) {
                    form.setFields([{ name: 'business_domain', errors: [msg] }]);
                    setCurrentStep(0);
                } else if (lowerMsg.includes("phone")) {
                    form.setFields([{ name: 'phone', errors: [msg] }]);
                    setCurrentStep(1);
                } else if (lowerMsg.includes("email")) {
                    form.setFields([{ name: 'email', errors: [msg] }]);
                    setCurrentStep(1);
                } else if (lowerMsg.includes("tin")) {
                    form.setFields([{ name: 'tin', errors: [msg] }]);
                    setCurrentStep(0);
                } else if (lowerMsg.includes("settlement") || lowerMsg.includes("account number")) {
                    form.setFields([{ name: 'settlement_account', errors: [msg] }]);
                    setCurrentStep(1);
                } else {
                    message.error(msg);
                }
            }
        }
    };

    const steps = [
        {
            title: 'Business Details',
            content: (
                <div className="animate-fade-in space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Form.Item name="businessTypeId" label="Business Type" rules={[{ required: true, message: 'Please select a business type' }]}>
                            <Select
                                placeholder="Select Business Type"
                                loading={businessTypesLoading}
                                options={businessTypesData?.data?.map((bt: any) => ({ label: bt.business_Type || bt.name, value: bt.id }))}
                            />
                        </Form.Item>
                        <Form.Item name="industryId" label="Industry" rules={[{ required: true, message: 'Please select an industry' }]}>
                            <Select
                                placeholder="Select Industry"
                                loading={industriesLoading}
                                onChange={() => form.setFieldValue('industryCategoryId', undefined)}
                                options={industriesData?.data?.map((ind: any) => ({ label: ind.industryName || ind.name, value: ind.id }))}
                            />
                        </Form.Item>
                    </div>
                    <Form.Item name="industryCategoryId" label="Industry Category" rules={[{ required: true, message: 'Please select an industry category' }]}>
                        <Select
                            placeholder="Select Industry Category"
                            disabled={!selectedIndustry}
                            loading={categoryLoading}
                            options={categoryData?.data?.map((cat: any) => ({ label: cat.categoryName || cat.name, value: cat.id }))}
                        />
                    </Form.Item>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Form.Item name="projectedAnnualVolume" label="Projected Annual Volume" rules={[{ required: true, message: 'Please enter projected volume' }]}>
                            <InputNumber
                                placeholder="e.g 10,000,000"
                                className="!w-full"
                                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                                controls={false}
                            />
                        </Form.Item>
                        <Form.Item name="staffSize" label="Staff Size" rules={[{ required: true, message: 'Please select staff size' }]}>
                            <Select placeholder="Select staff size">
                                <Select.Option value="1-10">1-10</Select.Option>
                                <Select.Option value="11-50">11-50</Select.Option>
                                <Select.Option value="51-200">51-200</Select.Option>
                                <Select.Option value="201-500">201-500</Select.Option>
                                <Select.Option value="501+">501+</Select.Option>
                            </Select>
                        </Form.Item>
                    </div>
                    <Form.Item name="tin" label="TIN (Tax Identification Number)" rules={[{ required: true, message: 'Please enter TIN' }]}>
                        <Input placeholder="Enter TIN" />
                    </Form.Item>
                    <Form.Item name="business_domain" label="Business Domain/URL" rules={[{ required: true, message: 'Please enter business URL' }]}>
                        <Input placeholder="https://www.example.com" />
                    </Form.Item>
                    <Form.Item name="business_description" label="Business Description" rules={[{ required: true, message: 'Please enter business description' }]}>
                        <Input.TextArea rows={4} placeholder="Briefly describe your business operations" />
                    </Form.Item>
                </div>
            )
        },
        {
            title: 'Contact & Banking',
            content: (
                <div className="animate-fade-in space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Form.Item name="phone" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
                            <Input placeholder="Enter phone number" />
                        </Form.Item>
                        <Form.Item name="email" label="Email Address" rules={[{ required: true, message: 'Please enter email address', type: 'email' }]}>
                            <Input placeholder="Enter email address" />
                        </Form.Item>
                    </div>
                    <Form.Item name="business_address" label="Business Address" rules={[{ required: true, message: 'Please enter business address' }]}>
                        <Input.TextArea rows={3} placeholder="Enter full business address" />
                    </Form.Item>
                    <Form.Item name="settlement_account" label="SunTrust Bank Account Number (Settlement Account)" rules={[{ required: true, message: 'Please enter SunTrust account number' }]}>
                        <Input placeholder="Enter suntrust account number" />
                    </Form.Item>
                </div>
            )
        }
    ];

    if (isCompleted) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-xl w-full text-center bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                    <Result
                        status="success"
                        title="KYC Information Submitted successfully"
                        subTitle="Your KYC documents are currently under review. This process usually takes 1-2 business days. We will notify you once verified."
                        extra={[
                            <Button type="primary" key="console" onClick={() => navigate('/')} className="!bg-[#01491d] mt-4">
                                Return to Dashboard
                            </Button>,
                        ]}
                    />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex bg-white font-sans text-gray-800">
            {/* Left Sidebar Branding */}
            <div className="hidden lg:flex lg:w-[380px] bg-[#01491d] flex-col justify-between p-8 text-white relative overflow-hidden">
                {/* Decorative Background Elements */}
                <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
                    <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-green-500 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 bg-[#013515] rounded-full blur-3xl"></div>
                </div>

                <div className="z-10">
                    <div className="flex items-center gap-2 mb-16 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-10 h-10 flex items-center justify-center">
                            <img src={SunLogo} alt="SunTrust Logo" className="w-full h-full object-contain" />
                        </div>
                        <span className="text-xl font-medium tracking-tight">SunTrust KYC</span>
                    </div>
                </div>

                <div className="z-10 pb-10">
                    <h2 className="text-3xl font-medium tracking-tight mb-4">Securely verify your business.</h2>
                    <p className="text-blue-200 text-lg">Provide the requested information to activate your account and gain full access to all merchant features.</p>
                </div>
            </div>

            {/* Right Form Area */}
            <div className="flex-1 flex flex-col relative h-screen overflow-y-auto">
                {/* Close Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-6 right-6 lg:top-8 lg:right-8 p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors z-50"
                    aria-label="Close"
                >
                    <CloseOutlined className="text-xl" />
                </button>

                <div className="flex-1 flex justify-center py-10 lg:py-16 px-6 lg:px-12 w-full max-w-[800px] mx-auto">
                    <div className="w-full flex flex-col gap-10">
                        {/* Stepper Header */}
                        <div className="w-full mx-auto max-w-[600px] mb-2">
                            <Steps
                                current={currentStep}
                                items={steps.map(step => ({ title: step.title }))}
                                className="custom-numbered-steps pb-4 border-b border-gray-100"
                                size="small"
                                responsive={false}
                            />
                        </div>

                        {/* Title Section */}
                        <div className="max-w-[600px] mx-auto w-full text-center lg:text-left mb-6">
                            <Title level={2} className="!mb-2 !text-[#1c2434]">Complete your KYC!</Title>
                            <Text className="text-gray-500 text-base">
                                Tell us about the nature of your business. The input you provide will determine the information required for business activation.
                            </Text>
                        </div>

                        {/* Form Area */}
                        <div className="w-full max-w-[600px] mx-auto bg-white rounded-lg">
                            <Form
                                form={form}
                                layout="vertical"
                                requiredMark="optional"
                                className="space-y-6"
                            >
                                {steps.map((step, index) => (
                                    <div key={step.title} style={{ display: index === currentStep ? 'block' : 'none' }}>
                                        {step.content}
                                    </div>
                                ))}
                            </Form>
                        </div>

                        {/* Footer Actions */}
                        <div className="w-full max-w-[600px] mx-auto pt-8 flex justify-between items-center mt-auto">
                            <Button
                                type="text"
                                onClick={handlePrevious}
                                disabled={currentStep === 0}
                                size="large"
                                className="text-gray-500 font-medium hover:bg-gray-50 px-6"
                                style={{ visibility: currentStep === 0 ? 'hidden' : 'visible' }}
                            >
                                Back
                            </Button>

                            {currentStep < steps.length - 1 ? (
                                <Button
                                    type="primary"
                                    onClick={handleNext}
                                    size="large"
                                    className="!bg-[#01491d] hover:!bg-[#013515] !border-none !text-white !font-semibold px-12 h-12 rounded-md shadow-sm"
                                >
                                    Continue
                                </Button>
                            ) : (
                                <Button
                                    type="primary"
                                    onClick={handleSubmit}
                                    loading={isSubmitting}
                                    size="large"
                                    className="!bg-[#01491d] hover:!bg-[#013515] !border-none !text-white !font-semibold px-12 h-12 rounded-md shadow-sm"
                                >
                                    Submit
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Optional styling adjustments for antd components to match paystack */}
            <style>{`
                .custom-numbered-steps .ant-steps-item-process .ant-steps-item-icon {
                    background: #01491d;
                    border-color: #01491d;
                }
                
                .custom-numbered-steps .ant-steps-item-title {
                    font-size: 13px;
                    color: #6b7280 !important;
                    font-weight: 500;
                }
                
                .custom-numbered-steps .ant-steps-item-process .ant-steps-item-title {
                    color: #111827 !important;
                    font-weight: 600;
                }

                .custom-numbered-steps .ant-steps-item-icon {
                    width: 24px;
                    height: 24px;
                    line-height: 24px;
                    margin-top: 4px;
                }
            `}</style>
        </div>
    );
};

export default KYCOnboardingPage;
