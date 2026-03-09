import { useForm } from "react-hook-form";
import { Button } from "antd";
import { MailOutlined, BankOutlined } from "@ant-design/icons";
import { InputField } from "../CustomInput/InputField";

interface OnboardingFormProps {
    onSubmit: (data: { organizationName: string; email: string }) => void;
    loading: boolean;
}

const OnboardingForm = ({ onSubmit, loading }: OnboardingFormProps) => {
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            organizationName: "",
            email: "",
        },
    });

    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h2 className="text-gray-800 text-3xl font-medium mb-1">
                    Join us today
                </h2>
                <p className="text-gray-500">
                    Start your journey to smarter payments for your business
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full gap-6">
                <div className="flex flex-col gap-4">
                    <InputField
                        control={control}
                        name="organizationName"
                        label="Organization Name"
                        rules={{ required: "Organization name is required" }}
                        errors={errors.organizationName}
                        placeholder="e.g. Acme Corp"
                        className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
                        prefix={<BankOutlined className="text-gray-400 mr-2" />}
                    />

                    <InputField
                        control={control}
                        name="email"
                        label="Business Email Address"
                        rules={{
                            required: "Email is required",
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: "Invalid email address",
                            },
                        }}
                        errors={errors.email}
                        placeholder="your@company.com"
                        className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
                        prefix={<MailOutlined className="text-gray-400 mr-2" />}
                    />
                </div>

                <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    block
                    loading={loading}
                    className="rounded-lg font-medium mt-2 !bg-[#01491d] !p-6"
                >
                    {loading ? "Processing..." : "Continue"}
                </Button>
            </form>
        </div>
    );
};

export default OnboardingForm;
