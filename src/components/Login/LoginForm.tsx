// @ts-nocheck
import { Button } from "antd";
import { useNavigate, Link } from "react-router-dom";
import {
  MailOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { InputField } from "../CustomInput/InputField";
import { ROUTES } from "../../router/Router";
import { MdOutlineLock } from "react-icons/md";
import { TbMail } from "react-icons/tb";


interface LoginFormProps {
  control: any;
  errors: any;
  loading: boolean;
  onSubmit: () => void;
  handleSubmit: any;
}

const LoginForm = ({
  control,
  errors,
  loading,
  onSubmit,
  handleSubmit,
}: LoginFormProps) => {
  const navigate = useNavigate();
  return (
    <>
      <div className="text-center w-full mb-8">
        <h2 className="text-gray-800 text-3xl font-medium mb-1">
          Login to your account
        </h2>
        <p className="text-gray-500">
          Welcome back, enter your details to access your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full gap-6">
        <div>
          <div className="flex flex-col gap-2">
            <InputField
              control={control}
              name="email"
              label="Email Address"
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              }}
              errors={errors.email}
              placeholder="your@company.com"
              className="!border !border-gray-700 rounded-xl px-6 h-12 focus:border-blue-500 flex items-center"
              inputClassName="bg-transparent"
              prefix={<TbMail className="text-gray-500 mr-2 text-lg" />}
            />

            <InputField
              control={control}
              name="password"
              label="Password"
              isPassword={true}
              rules={{
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              }}
              errors={errors.password}
              placeholder="••••••••"
              className="!border !border-gray-700 rounded-xl px-6 h-12 focus:border-blue-500 flex items-center"
              inputClassName="bg-transparent"
              prefix={<MdOutlineLock className="text-gray-500 mr-2" />}
            />
          </div>

          <div className="flex justify-end items-center">
            <Link to={ROUTES.FORGOT_PASSWORD} className="!text-green-700 font-medium text-xs">
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          size="medium"
          block
          loading={loading}
          className="rounded-lg font-medium !bg-[#01491d] !p-5 flex items-center"
        >
          {loading ? "Signing in..." : "Login"}
        </Button>

        <div className="text-center text-xs">
          <p className="text-gray-600">
            Don't have an account?{" "}
            <span
              onClick={() => navigate(ROUTES.ONBOARDING)}
              className="text-green-700 font-semibold cursor-pointer hover:underline"
            >
              Sign up
            </span>
          </p>
        </div>
      </form>


    </>
  );
};

export default LoginForm;
