// src/pages/LoginPage.tsx
import { useForm } from "react-hook-form";
import { notification, Col } from "antd";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ApiStatusCard,
  IntegrationCard,
  LoginForm
} from "../../components/Login";
import developerIllustration from "../../assets/images/supermarket.jpg";
import integrationFlow from "../../assets/images/Africa-technology-IF.jpg";
import logo from "../../assets/images/sun.png";
import { useLoginMutation } from "../../store/api/authApi";
import { ROUTES } from "../../router/Router";

export interface LoginFormValues {
  email: string;
  password: string;
}


const LoginPage = () => {
  const navigate = useNavigate();
  const [api, contextHolder] = notification.useNotification();

  const [login, { isLoading: isLoggingIn }] = useLoginMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleLogin = async (data: LoginFormValues) => {
    try {
      const response = await login(data).unwrap();

      // Check for application-level errors returned with HTTP 200
      if (response.statusCode === "96") {
        api.error({
          message: "Login Failed",
          description: response.statusMessage || "Invalid Email or Password",
          placement: "topRight",
        });
        return;
      }

      if (response.statusCode !== "00" && response.statusCode !== undefined) {
        api.error({
          message: "Login Failed",
          description: response.statusMessage || "An error occurred during login",
          placement: "topRight",
        });
        return;
      }

      // Check for 2FA requirement
      if (response.data?.continuationId) {
        sessionStorage.setItem("continuationId", response.data.continuationId);
        sessionStorage.setItem("loginEmail", data.email);
        sessionStorage.setItem("loginPassword", data.password); // Store password for OTP resend re-auth

        api.info({
          message: "MFA Required",
          description: "Please verify your identity with the OTP sent to your email.",
          placement: "topRight",
        });

        await new Promise(resolve => setTimeout(resolve, 800));
        navigate(ROUTES.VERIFY_OTP);
        return;
      }

      // Store the entire response from the API for direct login
      sessionStorage.setItem("user", JSON.stringify(response));

      api.success({
        message: "Login Successful",
        description: "Welcome to Sunmec Developer Portal",
        placement: "topRight",
      });

      await new Promise(resolve => setTimeout(resolve, 1000));
      navigate("/");
    } catch (error: any) {
      // Handles actual HTTP errors or format failures
      const errorMessage = error?.status === 'FETCH_ERROR' 
        ? "Network error: Unable to connect to server. Please check your internet connection."
        : (error?.data?.statusMessage || error?.message || "Invalid credentials");

      api.error({
        message: "Login Failed",
        description: errorMessage,
        placement: "topRight",
      });
    }
  };

  const handleFormSubmit = handleSubmit(handleLogin);

  return (
    <div className="h-screen !bg-white overflow-hidden w-full">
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

        <Col className="w-full lg:w-[35%] h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <motion.div
            className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex w-full justify-center items-center  my-5 gap-3">
              <img
                src={logo}
                alt="Company Logo"
                className="w-20 h-20 object-contain bg-none"
              />
            </div>

            <LoginForm
              control={control}
              errors={errors}
              loading={isLoggingIn}
              onSubmit={handleFormSubmit}
              handleSubmit={handleSubmit}
            />
          </motion.div>
        </Col>
      </div>
    </div>
  );
};

export default LoginPage;