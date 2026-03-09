import { useState } from "react";
import { Button } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import CustomOtpInput from "../CustomInput/OtpInput";
import ResendTimer from "../Auth/ResendTimer";

interface OnboardingOtpProps {
    email: string;
    onVerify: (otp: string) => void;
    loading: boolean;
    onBack: () => void;
}

const OnboardingOtp = ({ email, onVerify, loading, onBack }: OnboardingOtpProps) => {
    const [otp, setOtp] = useState("");

    return (
        <div className="w-full">
            <div className="mb-8 text-center">
                <button
                    onClick={onBack}
                    className="flex items-center text-gray-500 hover:text-green-700 transition-colors mt-6 group"
                >
                    <ArrowLeftOutlined className="mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back
                </button>
                <h2 className="text-gray-800 text-2xl font-medium mb-1">
                    Verify Your Email
                </h2>
                <p className="text-gray-500">
                    Enter the 6-digit code sent to <span className="font-semibold text-gray-800">{email}</span>
                </p>
            </div>

            <div className="flex flex-col items-center gap-8">
                <CustomOtpInput
                    length={6}
                    value={otp}
                    onChange={setOtp}
                    onComplete={onVerify}
                    disabled={loading}
                />

                <div className="w-full space-y-6">
                    <Button
                        type="primary"
                        size="large"
                        block
                        loading={loading}
                        disabled={otp.length !== 6}
                        onClick={() => onVerify(otp)}
                        className="rounded-lg font-medium !bg-[#01491d] !text-white !p-6"
                    >
                        {loading ? "Verifying..." : "Verify OTP"}
                    </Button>

                    <ResendTimer
                        onResend={() => { }}
                        disabled={loading}
                        seconds={60}
                    />
                    {/* <p className="text-sm text-gray-400 font-medium text-center">
                        Check your inbox (and spam folder) for the code
                    </p> */}
                </div>

            </div>
        </div>
    );
};

export default OnboardingOtp;
