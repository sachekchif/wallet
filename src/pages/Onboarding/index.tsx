import { useState, useEffect } from "react";
import { notification, Col } from "antd";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ROUTES } from "../../router/Router";
import {
    useRegisterMutation,
    useValidateOtpMutation,
    useFinalOnboardingMutation
} from "../../store/api/authApi";

// Assets
import developerIllustration from "../../assets/images/supermarket.jpg";
import integrationFlow from "../../assets/images/Africa-technology-IF.jpg";
import logo from "../../assets/images/sun.png";

// Components (These will be created next)
import OnboardingForm from "../../components/Onboarding/OnboardingForm";
import OnboardingOtp from "../../components/Onboarding/OnboardingOtp";
import AccountDetailsForm from "../../components/Onboarding/AccountDetailsForm";
import SuccessStep from "../../components/Onboarding/SuccessStep";
import { ApiStatusCard, IntegrationCard } from "../../components/Login";

type OnboardingStep = 'start' | 'otp' | 'details' | 'success';

interface OnboardingData {
    organizationName: string;
    email: string;
    continuationId?: string;
    firstName?: string;
    lastName?: string;
    password?: string;
}

const OnboardingPage = () => {
    const navigate = useNavigate();
    const [api, contextHolder] = notification.useNotification();
    const [step, setStep] = useState<OnboardingStep>('start');
    const [onboardingData, setOnboardingData] = useState<OnboardingData>({
        organizationName: "",
        email: "",
    });
    const [register, { isLoading: isRegistering }] = useRegisterMutation();
    const [validateOtp, { isLoading: isVerifyingOtp }] = useValidateOtpMutation();
    const [finalOnboarding, { isLoading: isFinalizing }] = useFinalOnboardingMutation();

    // Persistence Logic
    useEffect(() => {
        const savedProgress = sessionStorage.getItem("onboarding_progress");
        if (savedProgress) {
            try {
                const { step: savedStep, data: savedData } = JSON.parse(savedProgress);
                if (savedStep && savedStep !== 'success') {
                    setStep(savedStep);
                    setOnboardingData(savedData);
                }
            } catch (e) {
                console.error("Failed to restore onboarding progress", e);
            }
        }
    }, []);

    useEffect(() => {
        if (step !== 'start' && step !== 'success') {
            sessionStorage.setItem("onboarding_progress", JSON.stringify({
                step,
                data: onboardingData
            }));
        }
    }, [step, onboardingData]);

    const handleBackToStart = () => {
        sessionStorage.removeItem("onboarding_progress");
        setOnboardingData({
            organizationName: "",
            email: "",
        });
        setStep('start');
    };

    const handleStartSubmit = async (data: { organizationName: string; email: string }) => {
        try {
            const response = await register(data).unwrap();

            if (response.statusCode !== "00") {
                api.error({
                    message: "Registration Failed",
                    description: response.statusMessage || "Email already taken or invalid details.",
                    placement: "topRight",
                });
                return;
            }

            setOnboardingData(prev => ({
                ...prev,
                ...data
            }));
            setStep('otp');
            api.success({
                message: "OTP Sent",
                description: "A verification code has been sent to your business email.",
                placement: "topRight",
            });
        } catch (error: any) {
            api.error({
                message: "Error",
                description: error.data?.statusMessage || "Failed to connect to registration service.",
            });
        }
    };

    const handleOtpVerify = async (otp: string) => {
        try {
            const response = await validateOtp({ email: onboardingData.email, otp }).unwrap();

            if (response.statusCode === "00") {
                setOnboardingData(prev => ({
                    ...prev,
                    continuationId: response.data.continuationId
                }));
                setStep('details');
                api.success({
                    message: "Email Verified",
                    description: "Please complete your account details.",
                });
            } else {
                api.error({
                    message: "Verification Failed",
                    description: response.statusMessage || "The OTP entered is incorrect.",
                    placement: "topRight",
                });
            }
        } catch (error: any) {
            const errorMessage = error?.status === 'FETCH_ERROR' 
                ? "Network error: Unable to connect to server. Please check your internet connection."
                : (error.data?.statusMessage || "The OTP entered is incorrect.");
                
            api.error({
                message: "Verification Failed",
                description: errorMessage,
                placement: "topRight",
            });
        }
    };

    const handleDetailsSubmit = async (data: any) => {
        try {
            if (!onboardingData.continuationId) {
                throw new Error("Continuation session not found. Please restart.");
            }

            const response = await finalOnboarding({
                continuationId: onboardingData.continuationId,
                fullName: `${data.firstName} ${data.lastName}`,
                password: data.password
            }).unwrap();

            if ((response as any).statusCode && (response as any).statusCode !== "00") {
                api.error({
                    message: "Submission Failed",
                    description: (response as any).statusMessage || "Failed to save details.",
                    placement: "topRight",
                });
                return;
            }

            setOnboardingData(prev => ({ ...prev, ...data }));

            // Store the entire response from the API for automatic login
            sessionStorage.setItem("user", JSON.stringify(response));

            setStep('success');
            sessionStorage.removeItem("onboarding_progress");
        } catch (error: any) {
            api.error({
                message: "Error",
                description: error.data?.statusMessage || error.message || "Failed to create account. Please try again.",
            });
        }
    };

    return (
        <div className="h-screen !bg-white overflow-hidden">
            {contextHolder}
            <div className="flex h-full w-full">
                <Col className="relative h-full hidden lg:block lg:w-[65%] bg-gray-950">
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

                {/* Right Side - Step-based Onboarding Forms */}
                <Col className="w-full lg:w-[35%] h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
                    <motion.div
                        className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="flex flex-col items-center w-full my-5 gap-3">
                            <img
                                src={logo}
                                alt="Company Logo"
                                className="w-20 h-20 object-contain bg-none"
                            />
                        </div>

                        <AnimatePresence mode="wait">
                            {step === 'start' && (
                                <motion.div
                                    key="start"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="w-full"
                                >
                                    <OnboardingForm
                                        onSubmit={handleStartSubmit}
                                        loading={isRegistering}
                                    />
                                    <div className="text-center mt-6">
                                        <p className="text-gray-600">
                                            Already have an account?{" "}
                                            <span
                                                onClick={() => navigate(ROUTES.LOGIN)}
                                                className="text-green-700 font-semibold cursor-pointer hover:underline"
                                            >
                                                Sign in
                                            </span>
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {step === 'otp' && (
                                <motion.div
                                    key="otp"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="w-full"
                                >
                                    <OnboardingOtp
                                        email={onboardingData.email}
                                        onVerify={handleOtpVerify}
                                        loading={isVerifyingOtp}
                                        onBack={handleBackToStart}
                                    />
                                </motion.div>
                            )}

                            {step === 'details' && (
                                <motion.div
                                    key="details"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="w-full"
                                >
                                    <AccountDetailsForm
                                        onSubmit={handleDetailsSubmit}
                                        loading={isFinalizing}
                                        onBack={handleBackToStart}
                                    />
                                </motion.div>
                            )}

                            {step === 'success' && (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="w-full"
                                >
                                    <SuccessStep />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </Col>
            </div>
        </div>
    );
};

export default OnboardingPage;
