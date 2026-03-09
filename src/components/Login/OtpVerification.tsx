import { useState } from "react";
import { Button, Typography, Space, Alert } from "antd";
import CustomOtpInput from "../CustomInput/OtpInput";
import ResendTimer from "../Auth/ResendTimer";

const { Text, Title } = Typography;

interface OtpVerificationProps {
  email: string;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  loading: boolean;
  error?: string;
}

const OtpVerification = ({
  email,
  onVerify,
  onResend,
  loading,
  error,
}: OtpVerificationProps) => {
  const [otp, setOtp] = useState("");

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (otp.length === 4) {
      onVerify(otp);
    }
  };

  return (
    <div className="w-full ">
      <div className="text-center mb-10">
        <Title level={2} className="!mb-2 !text-2xl !font-medium">
          Verification Code
        </Title>
        <Text type="secondary" className="text-lg">
          We've sent a 4-digit security code to {" "}
          <span className="text-gray-900">{email}</span>
        </Text>
        <div className="mt-1">
        </div>
      </div>

      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          className="!mb-8 !rounded-xl !border-red-100 !bg-red-50"
          closable
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col items-start">
          <CustomOtpInput
            value={otp}
            onChange={setOtp}
            onComplete={onVerify}
            length={4}
            disabled={loading}
          />
          <p className="mt-4 text-sm text-gray-400 font-medium">
            Please enter the characters carefully
          </p>
        </div>

        <Space direction="vertical" size="large" className="w-full items-start">
          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            disabled={otp.length !== 4}
            className={`
              rounded-lg font-medium !p-6 transition-colors duration-200
              ${(otp.length !== 4 || loading)
                ? '!bg-gray-200 !text-gray-400 !border-gray-200 !cursor-not-allowed'
                : '!bg-[#01491d] !text-white hover:!bg-[#013b17]'}
            `}
          >
            {loading ? "Verifying..." : "Verify & Sign In"}
          </Button>

          <div className="pt-4">
            <ResendTimer onResend={onResend} disabled={loading} seconds={30} />
          </div>
        </Space>
      </form>
    </div>
  );
};

export default OtpVerification;