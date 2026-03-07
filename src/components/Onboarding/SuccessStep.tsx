import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "antd";
import { ROUTES } from "../../router/Router";

const SuccessStep = () => {
    const navigate = useNavigate();

    // Star positions for the background animation
    const stars = [
        { top: '10%', left: '20%', size: 4 },
        { top: '15%', right: '15%', size: 6 },
        { top: '60%', left: '10%', size: 5 },
        { bottom: '20%', right: '25%', size: 4 },
        { top: '40%', right: '10%', size: 5 },
    ];

    return (
        <div className="w-full text-center py-8">
            <div className="relative inline-block mb-10">
                {/* Animated Stars */}
                {stars.map((star, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: [0, 1, 0.5, 1], scale: [0, 1, 0.8, 1] }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: i * 0.4,
                            ease: "easeInOut"
                        }}
                        className="absolute text-yellow-400"
                        style={{ ...star }}
                    >
                        <svg width={star.size * 3} height={star.size * 3} viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                    </motion.div>
                ))}

                {/* Main Success Icon Container */}
                <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="relative z-10"
                >
                    <div className="w-32 h-32 rounded-full bg-[#E6F7F0] flex items-center justify-center mx-auto relative">
                        {/* Outer Glow */}
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="absolute inset-0 rounded-full bg-teal-100/50 -z-10"
                        />

                        {/* Main Teal Circle */}
                        <div className="w-20 h-20 rounded-full bg-[#10B981] flex items-center justify-center shadow-lg">
                            <motion.svg
                                width="40"
                                height="40"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 0.5, duration: 0.8 }}
                            >
                                <polyline points="20 6 9 17 4 12" />
                            </motion.svg>
                        </div>
                    </div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <h1 className="text-4xl font-extrabold text-[#01491d] mb-4">
                    Onboarding Successful!
                </h1>

                <p className="text-gray-500 text-lg mb-10 max-w-sm mx-auto leading-relaxed">
                    Welcome to the Sunmec developer ecosystem. Your account is ready for action.
                </p>

                <Button
                    type="primary"
                    size="large"
                    block
                    onClick={() => navigate(ROUTES.LOGIN)}
                    className="rounded-xl font-bold h-14 !bg-[#01491d] hover:!bg-[#023114] border-none shadow-lg"
                >
                    Get Started Now
                </Button>
            </motion.div>
        </div>
    );
};

export default SuccessStep;
