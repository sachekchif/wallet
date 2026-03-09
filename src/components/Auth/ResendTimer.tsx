import { useState, useEffect } from 'react';
import { Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

interface ResendTimerProps {
    onResend: () => void;
    seconds?: number;
    disabled?: boolean;
    loading?: boolean;
}

const ResendTimer = ({ onResend, seconds = 60, disabled: externalDisabled, loading }: ResendTimerProps) => {
    const [timeLeft, setTimeLeft] = useState(seconds);
    const [canResend, setCanResend] = useState(false);

    useEffect(() => {
        if (timeLeft <= 0) {
            setCanResend(true);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleResend = () => {
        setCanResend(false);
        setTimeLeft(seconds);
        onResend();
    };

    return (
        <div className="flex items-center justify-center gap-2 w-full">
            <div className="text-xs text-gray-500">
                {timeLeft > 0 ? (
                    <p>
                        Resend code in <span className="font-semibold text-green-600 font-mono w-8 inline-block">{timeLeft}s</span>
                    </p>
                ) : (
                    <p>Didn't receive the code?</p>
                )}
            </div>
            <Button
                type="link"
                onClick={handleResend}
                loading={loading}
                disabled={!canResend || externalDisabled || loading}
                icon={<ReloadOutlined className={!canResend ? 'opacity-50' : ''} />}
                className={`
          !p-0 !h-auto font-medium transition-all duration-200
          ${canResend ? '!text-green-600 hover:!text-green-700 underline underline-offset-4' : '!text-gray-400 cursor-not-allowed'}
        `}
            >
                Resend OTP
            </Button>
        </div>
    );
};

export default ResendTimer;
