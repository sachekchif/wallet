import { useState } from "react";
import { useForm } from "react-hook-form";
import { notification, Col, Button, Popover, Grid } from "antd";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ApiStatusCard,
    IntegrationCard,
} from "../../components/Login";
import developerIllustration from "../../assets/images/supermarket.jpg";
import integrationFlow from "../../assets/images/Africa-technology-IF.jpg";
import logo from "../../assets/images/sun.png";
import { MdOutlineLock } from "react-icons/md";
import { useResetPasswordMutation, useForgotPasswordMutation } from "../../store/api/authApi";
import { ROUTES } from "../../router/Router";
import { InputField } from "../../components/CustomInput/InputField";
import PasswordStrengthIndicator from "../../components/Onboarding/PasswordStrengthIndicator";
import ResendTimer from "../../components/Auth/ResendTimer";

interface ResetPasswordFormValues {
    otp: string;
    newPassword: string;
    confirmPassword: string;
}

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;
    const [api, contextHolder] = notification.useNotification();
    const [resetPassword, { isLoading }] = useResetPasswordMutation();
    const [forgotPassword, { isLoading: isResending }] = useForgotPasswordMutation();
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const screens = Grid.useBreakpoint();
    const isMobile = !screens.md;

    const {
        handleSubmit,
        control,
        formState: { errors },
        watch
    } = useForm<ResetPasswordFormValues>({
        mode: "onChange",
        defaultValues: {
            otp: "",
            newPassword: "",
            confirmPassword: ""
        }
    });

    const newPassword = watch("newPassword");

    if (!email) {
        return <Navigate to="/forgot-password" replace />;
    }

    const onSubmit = async (data: ResetPasswordFormValues) => {
        try {
            await resetPassword({
                email,
                otp: data.otp,
                newPassword: data.newPassword
            }).unwrap();

            api.success({
                message: "Password Reset Successful",
                description: "Your password has been changed. You can now login.",
                placement: "topRight",
            });

            setTimeout(() => {
                navigate(ROUTES.LOGIN);
            }, 2000);
        } catch (error: any) {
            api.error({
                message: "Password Reset Failed",
                description: error.data?.statusMessage || "Unable to process request",
                placement: "topRight",
            });
        }
    };

    const handleResendOtp = async () => {
        try {
            await forgotPassword({ email }).unwrap();
            api.success({
                message: "OTP Resent",
                description: "A new OTP has been sent to your email address.",
                placement: "topRight",
            });
        } catch (error: any) {
            api.error({
                message: "Failed to resend OTP",
                description: error.data?.statusMessage || "Unable to process request",
                placement: "topRight",
            });
        }
    };

    return (
        <div className="h-screen !bg-white overflow-hidden w-full font-sans">
            {contextHolder}

            <div className="flex h-full w-full">
                {/* Left Side Branding - Hidden on mobile */}
                <Col className="relative h-full w-[65%] hidden sm:block bg-gray-950">
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-20 rounded-xl"
                        style={{ backgroundImage: `url('${developerIllustration}')` }}
                    />

                    <div className="relative z-10 h-full flex flex-col justify-center px-12">
                        <div className="py-8 max-w-lg">
                            <h1 className="text-white mb-4 font-mono font-semibold text-3xl">
                                Your <span className="text-green-400 font-extrabold uppercase">Wallet</span> your <span className="text-green-400 font-extrabold uppercase">Rules</span>
                            </h1>
                            <p className="text-blue-100 text-base mb-6">
                                Onboard instantly, grant API access to trusted developers, and track every transaction.
                            </p>

                            <div className="mb-6 h-80">
                                <img
                                    src={integrationFlow}
                                    alt="Integration flow"
                                    className="rounded-lg border border-green-900 shadow-lg w-full h-full object-cover"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {["Payments", "Subscriptions", "Bank Transfers", "Webhooks"].map((item) => (
                                    <span key={item} className="px-3 py-1 bg-gray-800/100 rounded-full text-xs border border-gray-950/50 text-white">
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <ApiStatusCard />
                        <IntegrationCard />
                    </div>
                </Col>

                {/* Right Side Form */}
                <Col className="sm:w-[35%] w-full h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
                    <motion.div
                        className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="flex w-full justify-center items-center my-5 gap-3">
                            <img
                                src={logo}
                                alt="Company Logo"
                                className="w-20 h-20 object-contain bg-none"
                            />
                        </div>

                        <div className="w-full">
                            <div className="text-center w-full mb-8">
                                <h2 className="text-gray-800 text-3xl font-medium mb-1">
                                    Reset Password
                                </h2>
                                <p className="text-gray-500">
                                    Enter the OTP sent to <strong>{email}</strong> and your new password.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full gap-5">
                                <InputField
                                    control={control}
                                    name="otp"
                                    label="Enter OTP"
                                    rules={{ required: "OTP is required" }}
                                    errors={errors.otp}
                                    placeholder="Enter OTP"
                                    className="!border !border-gray-700 rounded-xl px-6 h-12 focus:border-blue-500 flex items-center"
                                />

                                <Popover
                                    content={
                                        <PasswordStrengthIndicator
                                            password={newPassword}
                                            onValidityChange={setIsPasswordValid}
                                        />
                                    }
                                    trigger={['focus', 'click']}
                                    placement={isMobile ? "bottom" : "right"}
                                    overlayClassName="password-popover"
                                >
                                    <div>
                                        <InputField
                                            control={control}
                                            name="newPassword"
                                            label="New Password"
                                            isPassword={true}
                                            rules={{ required: "New password is required" }}
                                            errors={errors.newPassword}
                                            placeholder="Enter new password"
                                            className="!border !border-gray-700 rounded-xl px-6 h-12 focus:border-blue-500 flex items-center"
                                            prefix={<MdOutlineLock className="text-gray-500 mr-2" />}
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
                                        validate: value => value === newPassword || "Passwords do not match"
                                    }}
                                    errors={errors.confirmPassword}
                                    placeholder="Confirm new password"
                                    className="!border !border-gray-700 rounded-xl px-6 h-12 focus:border-blue-500 flex items-center"
                                    prefix={<MdOutlineLock className="text-gray-500 mr-2" />}
                                />

                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    block
                                    loading={isLoading}
                                    disabled={!isPasswordValid || newPassword !== watch("confirmPassword")}
                                    className="rounded-lg font-medium !bg-[#01491d] !p-5 flex items-center disabled:!bg-gray-300 disabled:!text-gray-500 disabled:cursor-not-allowed border-none shadow-md mt-2"
                                >
                                    {isLoading ? "Resetting..." : "Reset Password"}
                                </Button>

                                <div className="flex justify-center mt-4">
                                    <ResendTimer
                                        onResend={handleResendOtp}
                                        disabled={isLoading || isResending}
                                        loading={isResending}
                                        seconds={60}
                                    />
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </Col>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
