import { useForm } from "react-hook-form";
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
import { TbMail } from "react-icons/tb";
import { useForgotPasswordMutation } from "../../store/api/authApi";
import { ROUTES } from "../../router/Router";
import { InputField } from "../../components/CustomInput/InputField";


interface ForgotPasswordFormValues {
    email: string;
}

const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    const [api, contextHolder] = notification.useNotification();
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const {
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<ForgotPasswordFormValues>({
        mode: "onChange",
    });

    const onSubmit = async (data: ForgotPasswordFormValues) => {
        try {
            await forgotPassword(data).unwrap();

            api.success({
                message: "OTP Sent",
                description: "Please check your email for the reset instructions.",
                placement: "topRight",
            });

            setTimeout(() => {
                // Pass the email to the reset-password page
                navigate("/reset-password", { state: { email: data.email } });
            }, 1500);
        } catch (error: any) {
            api.error({
                message: "Request Failed",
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
                                    Forgot Password
                                </h2>
                                <p className="text-gray-500">
                                    Enter your email address to reset your password.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full gap-6">
                                <InputField
                                    control={control}
                                    name="email"
                                    label="Email Address"
                                    rules={{
                                        required: "Email is required",
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: "Invalid email address"
                                        }
                                    }}
                                    errors={errors.email}
                                    placeholder="your@company.com"
                                    className="!border !border-gray-700 rounded-xl px-6 h-12 focus:border-blue-500 flex items-center bg-transparent"
                                    prefix={<TbMail className="text-gray-500 mr-2 text-lg" />}
                                />

                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="small"
                                    block
                                    loading={isLoading}
                                    className="rounded-lg font-medium !bg-[#01491d] !p-5 flex items-center"
                                >
                                    {isLoading ? "Sending OTP..." : "Send OTP"}
                                </Button>

                                <div className="text-center text-xs">
                                    <Link
                                        to={ROUTES.LOGIN}
                                        className="!text-gray-400 font-semibold cursor-pointer hover:underline"
                                    >
                                        remember your password? <span className="!text-green-700 underline">Back to Login </span>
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

export default ForgotPasswordPage;
