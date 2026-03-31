import React, { useState, useRef, useEffect } from 'react';
import { Input, InputProps } from 'antd';

interface CustomOtpInputProps {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  inputProps?: InputProps;
  autoFocus?: boolean;
  disabled?: boolean;
}

const CustomOtpInput: React.FC<CustomOtpInputProps> = ({
  length = 6,
  value = '',
  onChange,
  onComplete,
  inputProps = {},
  autoFocus = true,
  disabled = false,
}) => {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (value !== undefined) {
      const newOtp = value.split('').slice(0, length);
      setOtp([...newOtp, ...Array(length - newOtp.length).fill('')]);
    }
  }, [value, length]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (disabled) return;
    const newValue = e.target.value;

    if (!/^[0-9]*$/.test(newValue)) return;

    const newOtp = [...otp];
    newOtp[index] = newValue.slice(-1);
    setOtp(newOtp);

    const joinedValue = newOtp.join('');
    onChange?.(joinedValue);

    if (newValue && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    if (joinedValue.length === length && onComplete) {
      onComplete(joinedValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (disabled) return;
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text/plain').toUpperCase();
    const filteredData = pasteData.replace(/[^0-9]/g, '').slice(0, length);

    const newOtp = [...otp];
    let lastFilledIndex = 0;
    for (let i = 0; i < filteredData.length; i++) {
      if (i < length) {
        newOtp[i] = filteredData[i];
        lastFilledIndex = i;
      }
    }

    setOtp(newOtp);
    const joinedValue = newOtp.join('');
    onChange?.(joinedValue);

    inputsRef.current[Math.min(lastFilledIndex + 1, length - 1)]?.focus();

    if (joinedValue.length === length && onComplete) {
      onComplete(joinedValue);
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {otp.map((digit, index) => (
        <Input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el ? (el.input as HTMLInputElement) : null;
          }}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          maxLength={1}
          autoFocus={autoFocus && index === 0}
          className={`
            !w-10 !h-10 sm:!w-12 sm:!h-12 !text-2xl !font-bold !text-center 
            !bg-white !border-2 !rounded-xl transition-all duration-200
            ${digit ? '!border-green-600 !bg-green-50/30' : '!border-gray-200'}
            focus:!border-blue-500 focus:!ring-4 focus:!ring-blue-100 focus:!bg-white
            disabled:!bg-gray-100 disabled:!border-gray-200 disabled:!text-gray-400 disabled:!cursor-not-allowed
          `}
          inputMode="numeric"
          pattern="\d*"
          type="tel"
          {...inputProps}
        />
      ))}
    </div>
  );
};

export default CustomOtpInput;