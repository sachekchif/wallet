import { useEffect } from "react";
import { CheckCircleFilled, CloseCircleFilled } from "@ant-design/icons";

interface PasswordStrengthIndicatorProps {
    password: string;
    onValidityChange?: (isValid: boolean) => void;
}

const PasswordStrengthIndicator = ({ password, onValidityChange }: PasswordStrengthIndicatorProps) => {
    const rules = [
        {
            id: 'length',
            label: "At least 8 characters",
            test: (pw: string) => pw.length >= 8
        },
        {
            id: 'uppercase',
            label: "At least one uppercase letter",
            test: (pw: string) => /[A-Z]/.test(pw)
        },
        {
            id: 'lowercase',
            label: "At least one lowercase letter",
            test: (pw: string) => /[a-z]/.test(pw)
        },
        {
            id: 'number',
            label: "At least one number",
            test: (pw: string) => /[0-9]/.test(pw)
        },
        {
            id: 'special',
            label: "At least one special character (@$!%*?&)",
            test: (pw: string) => /[@$!%*?&]/.test(pw)
        },
    ];

    const results = rules.map(rule => ({
        ...rule,
        isValid: rule.test(password || "")
    }));

    const validCount = results.filter(r => r.isValid).length;
    const isAllValid = validCount === rules.length;

    useEffect(() => {
        if (onValidityChange) {
            onValidityChange(isAllValid);
        }
    }, [isAllValid, onValidityChange]);

    const getStrengthInfo = () => {
        if (!password) return { label: "Too Short", color: "#d9d9d9", segments: 0 };
        if (validCount <= 2) return { label: "Weak", color: "#ff4d4f", segments: 1 };
        if (validCount <= 4) return { label: "Medium", color: "#faad14", segments: 3 };
        if (validCount === 5) return { label: "Strong", color: "#52c41a", segments: 5 };
        return { label: "Weak", color: "#ff4d4f", segments: 1 };
    };

    const strength = getStrengthInfo();

    return (
        <div className="w-[280px] p-2">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span
                        className="flex items-center justify-center w-5 h-5 rounded-full text-white text-[10px] font-bold"
                        style={{ backgroundColor: strength.color }}
                    >
                        {strength.label === "Strong" ? "✓" : "!"}
                    </span>
                    <span className="text-sm font-bold text-gray-700">{strength.label}</span>
                </div>

                <div className="flex gap-1 flex-1 max-w-[120px] ml-4">
                    {[1, 2, 3, 4, 5].map((seg) => (
                        <div
                            key={seg}
                            className="h-1 flex-1 rounded-full transition-all duration-300"
                            style={{
                                backgroundColor: seg <= strength.segments ? strength.color : '#e5e7eb'
                            }}
                        />
                    ))}
                </div>
            </div>

            <div className="space-y-2.5">
                {results.map((rule) => (
                    <div key={rule.id} className="flex items-center gap-2">
                        {rule.isValid ? (
                            <CheckCircleFilled className="text-green-500 text-[11px]" />
                        ) : (
                            <CloseCircleFilled className="text-gray-300 text-[11px]" />
                        )}
                        <span className={`text-xs transition-colors duration-300 ${rule.isValid ? 'text-gray-600 font-medium' : 'text-gray-400'}`}>
                            {rule.label}
                        </span>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 italic text-[10px] text-gray-400">
                Secure passwords protect your developer account and API keys.
            </div>
        </div>
    );
};

export default PasswordStrengthIndicator;
