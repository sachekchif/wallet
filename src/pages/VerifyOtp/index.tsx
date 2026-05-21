import { useState, useEffect } from "react";
import { notification, Col, Button } from "antd";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ApiStatusCard,
    IntegrationCard,
} from "../../components/Login";
import developerIllustration from "../../assets/images/supermarket.jpg";
import integrationFlow from "../../assets/images/Africa-technology-IF.jpg";
import logo from "../../assets/images/sun.png";
import { useVerifyLoginOtpMutation, useLoginMutation } from "../../store/api/authApi";
import { ROUTES } from "../../router/Router";
import CustomOtpInput from "../../components/CustomInput/OtpInput";
import ResendTimer from "../../components/Auth/ResendTimer";


const VerifyOtpPage = () => {
    const navigate = useNavigate();
    const [api, contextHolder] = notification.useNotification();
    const [otp, setOtp] = useState("");
    const [verifyOtp, { isLoading: isVerifying }] = useVerifyLoginOtpMutation();
    const [login, { isLoading: isResending }] = useLoginMutation();
    const [continuationId, setContinuationId] = useState<string | null>(null);
    const [email, setEmail] = useState<string | null>(null);

    useEffect(() => {
        const storedId = sessionStorage.getItem("continuationId");
        const storedEmail = sessionStorage.getItem("loginEmail");
        if (!storedId) {
            navigate(ROUTES.LOGIN);
            return;
        }
        setContinuationId(storedId);
        setEmail(storedEmail);
    }, [navigate]);

    const handleVerify = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (otp.length !== 6 || !continuationId) return;

        try {
            const response = await verifyOtp({
                email: email || "",
                continuationId,
                otp
            }).unwrap();

            if (response.statusCode === "00") {
                // Successful 2FA - store user data and redirect
                sessionStorage.setItem("user", JSON.stringify(response));
                sessionStorage.removeItem("continuationId");
                sessionStorage.removeItem("loginEmail");

                api.success({
                    message: "Verification Successful",
                    description: "Welcome back!",
                    placement: "topRight",
                });

                await new Promise(resolve => setTimeout(resolve, 1000));
                navigate("/");
            } else {
                api.error({
                    message: "Verification Failed",
                    description: response.statusMessage || "Invalid OTP",
                    placement: "topRight",
                });
            }
        } catch (error: any) {
            const errorMessage = error?.status === 'FETCH_ERROR'
                ? "Network error: Unable to connect to server. Please check your internet connection."
                : (error?.data?.statusMessage || "An error occurred during verification");

            api.error({
                message: "Error",
                description: errorMessage,
                placement: "topRight",
            });
        }
    };

    const handleResendOtp = async () => {
        const storedPassword = sessionStorage.getItem("loginPassword");
        if (!email || !storedPassword) {
            api.error({
                message: "Session Expired",
                description: "Please go back and login again.",
                placement: "topRight",
            });
            return;
        }

        try {
            const response = await login({ email, password: storedPassword }).unwrap();

            if (response.data?.continuationId) {
                setContinuationId(response.data.continuationId);
                sessionStorage.setItem("continuationId", response.data.continuationId);
                setOtp("");

                api.success({
                    message: "OTP Resent",
                    description: "A new security code has been sent to your email.",
                    placement: "topRight",
                });
            } else {
                api.error({
                    message: "Resend Failed",
                    description: "Unable to generate new OTP. Please try again.",
                    placement: "topRight",
                });
            }
        } catch (error: any) {
            api.error({
                message: "Error",
                description: error?.data?.statusMessage || "Failed to resend OTP",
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
                                    Verify OTP
                                </h2>
                                <p className="text-gray-500">
                                    Enter the 6-digit code sent to: {" "}
                                    <span className="text-gray-800 font-medium">{email}</span>
                                </p>
                            </div>

                            <form onSubmit={handleVerify} className="flex flex-col w-full gap-8">
                                <div className="flex flex-col items-center gap-2">
                                    <CustomOtpInput
                                        value={otp}
                                        onChange={setOtp}
                                        length={6}
                                        disabled={isVerifying}
                                    />
                                    {/* <p className="mt-4 text-sm text-gray-400 font-medium text-center">
                                        Please enter the characters carefully
                                    </p> */}
                                    <ResendTimer
                                        onResend={handleResendOtp}
                                        disabled={isVerifying || isResending}
                                        loading={isResending}
                                        seconds={60}
                                    />
                                </div>


                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="small"
                                    block
                                    loading={isVerifying}
                                    disabled={otp.length !== 6 || isVerifying}
                                    className={`
                    rounded-lg font-medium !p-5 flex items-center justify-center
                    ${otp.length !== 6 ? '!bg-gray-200 !text-gray-400 border-none' : '!bg-[#01491d] !text-white'}
                  `}
                                >
                                    {isVerifying ? "Verifying..." : "Verify & Sign In"}
                                </Button>

                                <div className="flex flex-col items-center gap-4">
                                    <Link
                                        to={ROUTES.LOGIN}
                                        className="text-xs !text-gray-400 font-semibold "
                                    >
                                        incorrect email? <span className="!text-green-600">Back to Login</span>
                                    </Link>

                                </div>
                            </form>
                        </div>
                    </motion.div>
                </Col>
            </div>
        </div>
    );
};

export default VerifyOtpPage;
