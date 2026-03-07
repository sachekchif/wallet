import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Row, Col } from "antd";
import AuthLayout from "./AuthLayout";
import { ROUTES } from "../../router/Router";
import CustomOtpInput from "../CustomInput/otpInput";
import ResendTimer from "./ResendTimer";

const OnboardingOTP = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async (otpValue: string) => {
    if (otpValue.length !== 6) return;
    setLoading(true);
    setError("");

    try {
      // Simulate OTP verification
      await new Promise(resolve => setTimeout(resolve, 1500));

      if (otpValue === "123456") { // Replace with actual OTP check
        localStorage.setItem('otp_verified', 'true');
        navigate(ROUTES.ONBOARDING_CREATE_ACCOUNT);
      } else {
        setError("Invalid OTP code. Please try again.");
      }
    } catch (err) {
      setError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      // Call resend OTP API
      await new Promise(resolve => setTimeout(resolve, 500));
      // Show success message or notification if needed
    } finally {
      setLoading(false);
    }
  };

  const email = localStorage.getItem('onboarding_email') || 'your email';

  return (
    <div className="h-screen !bg-white overflow-hidden p-2">
      <Row className="h-full">
        {/* Left Side - Reusable AuthLayout */}
        <Col xs={0} md={14} className="h-full">
          <AuthLayout
            title="Secure Your Account"
            subtitle="We've sent a verification code to ensure the security of your business account."
            showStats={false}
          >
            <></>
          </AuthLayout>
        </Col>

        {/* Right Side - OTP Form */}
        <Col xs={24} md={10} className="h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
          >
            <div className="text-center mb-10 w-full">
              <div className="w-20 h-20 rounded-2xl bg-green-50 flex items-center justify-center mx-auto mb-6 transition-transform hover:scale-105 duration-300">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Verify Your Email
              </h1>
              <p className="text-gray-500 text-lg mb-1">
                Enter the 6-digit code sent to
              </p>
              <p className="text-gray-900 font-bold text-lg">{email}</p>
            </div>

            <div className="w-full space-y-10">
              <div className="flex flex-col items-center">
                <CustomOtpInput
                  length={6}
                  value={otp}
                  onChange={setOtp}
                  onComplete={handleVerify}
                  disabled={loading}
                />
                <p className="mt-4 text-sm text-gray-400 font-medium text-center">
                  Check your inbox (and spam folder) for the code
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-center text-sm font-medium animate-shake">
                  {error}
                </div>
              )}

              <div className="space-y-6">
                <button
                  onClick={() => handleVerify(otp)}
                  disabled={loading || otp.length !== 6}
                  className={`
                    w-full h-14 rounded-xl transition-all font-bold text-lg shadow-lg
                    ${(loading || otp.length !== 6)
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:shadow-xl hover:scale-[1.02] active:scale-95 shadow-blue-500/20'}
                  `}
                >
                  {loading ? "Verifying..." : "Verify & Continue"}
                </button>

                <ResendTimer onResend={handleResendOtp} disabled={loading} seconds={60} />
              </div>

              <div className="pt-8 border-t border-gray-100">
                <p className="text-center text-gray-500 text-sm">
                  Need help?{" "}
                  <a href="mailto:support@stbwallets.com" className="text-blue-600 font-semibold hover:underline">
                    Contact Support
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </Col>
      </Row>
    </div>
  );
};

export default OnboardingOTP;