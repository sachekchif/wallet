import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Row, Col, Popover, Grid } from "antd";
import { UserOutlined, LockOutlined, CheckCircleFilled, CloseCircleFilled, ArrowLeftOutlined } from "@ant-design/icons";
import { InputField } from "../CustomInput/InputField";
import PasswordStrengthIndicator from "./PasswordStrengthIndicator";

interface AccountDetailsFormProps {
    onSubmit: (data: any) => void;
    loading: boolean;
    onBack?: () => void;
}

const AccountDetailsForm = ({ onSubmit, loading, onBack }: AccountDetailsFormProps) => {
    const screens = Grid.useBreakpoint();
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const {
        control,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        defaultValues: {
            firstName: "",
            lastName: "",
            password: "",
            confirmPassword: "",
        },
    });

    const password = watch("password");
    const confirmPassword = watch("confirmPassword");
    const passwordsMatch = password && confirmPassword && password === confirmPassword;
    const isButtonDisabled = !isPasswordValid || !passwordsMatch;

    return (
        <div className="w-full">
            <div className="text-center mb-8">
                {onBack && (
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            onBack();
                        }}
                        className="flex items-center text-gray-500 hover:text-green-700 transition-colors mt-6 group"
                    >
                        <ArrowLeftOutlined className="mr-2 group-hover:-translate-x-1 transition-transform" />
                        Back
                    </button>
                )}
                <h2 className="text-gray-800 text-3xl font-medium mb-1">
                    Complete Your Profile
                </h2>
                <p className="text-gray-500">
                    Set up your account credentials to access the portal
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full gap-6">
                <div className="flex flex-col gap-4">
                    <Row gutter={16}>
                        <Col span={12}>
                            <InputField
                                control={control}
                                name="firstName"
                                label="First Name"
                                rules={{ required: "First name is required" }}
                                errors={errors.firstName as any}
                                placeholder="John"
                                className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
                                prefix={<UserOutlined className="text-gray-400 mr-2" />}
                            />
                        </Col>
                        <Col span={12}>
                            <InputField
                                control={control}
                                name="lastName"
                                label="Last Name"
                                rules={{ required: "Last name is required" }}
                                errors={errors.lastName as any}
                                placeholder="Doe"
                                className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
                                prefix={<UserOutlined className="text-gray-400 mr-2" />}
                            />
                        </Col>
                    </Row>

                    <Popover
                        content={
                            <PasswordStrengthIndicator
                                password={password}
                                onValidityChange={setIsPasswordValid}
                            />
                        }
                        trigger="focus"
                        placement={screens.md ? "rightTop" : "bottom"}
                        overlayClassName="password-popover"
                    >
                        <div>
                            <InputField
                                control={control}
                                name="password"
                                label="Create Password"
                                isPassword={true}
                                rules={{
                                    required: "Password is required",
                                }}
                                errors={errors.password}
                                placeholder="••••••••"
                                className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
                                prefix={<LockOutlined className="text-gray-400 mr-2" />}
                            />
                        </div>
                    </Popover>

                    <InputField
                        control={control}
                        name="confirmPassword"
                        label="Confirm Password"
                        isPassword={true}
                        rules={{
                            required: "Please confirm your password",
                            validate: (value: string) => value === password || "Passwords do not match"
                        }}
                        errors={errors.confirmPassword}
                        placeholder="••••••••"
                        prefix={<LockOutlined className="text-gray-400 mr-2" />}
                    />

                    {confirmPassword && (
                        <div className="flex items-center gap-2 mt-1">
                            {passwordsMatch ? (
                                <>
                                    <CheckCircleFilled className="text-green-500 text-xs" />
                                    <span className="text-xs text-green-600 font-medium">Passwords match</span>
                                </>
                            ) : (
                                <>
                                    <CloseCircleFilled className="text-red-400 text-xs" />
                                    <span className="text-xs text-red-500">Passwords do not match</span>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    block
                    loading={loading}
                    disabled={isButtonDisabled}
                    className={`rounded-lg font-medium mt-2 !p-6 ${isButtonDisabled ? '!bg-gray-300 !border-gray-300' : '!bg-[#01491d]'}`}
                >
                    {loading ? "Creating Account..." : "Complete Setup"}
                </Button>
            </form>
        </div>
    );
};

export default AccountDetailsForm;
