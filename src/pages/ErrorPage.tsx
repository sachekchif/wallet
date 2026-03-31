import React from 'react';
import { useRouteError, useNavigate } from 'react-router-dom';
import { Button, Result } from 'antd';
import { motion } from 'framer-motion';

const ErrorPage: React.FC = () => {
    const error: any = useRouteError();
    const navigate = useNavigate();

    console.error('Route error details:', error);

    const is404 = error?.status === 404;

    return (
        <div className="h-screen w-full flex items-center justify-center bg-gray-50 p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-8 md:p-12"
            >
                <Result
                    status={is404 ? "404" : "500"}
                    title={is404 ? "404" : "Oops! Something went wrong"}
                    subTitle={
                        <div className="mt-4">
                            <p className="text-gray-600 text-lg mb-2">
                                {is404 
                                    ? "The page you are looking for does not exist." 
                                    : "An unexpected error occurred in the application."}
                            </p>
                            {error?.message && (
                                <code className="block bg-gray-100 p-3 rounded-lg text-sm text-red-500 font-mono mt-4 text-left overflow-auto max-h-40">
                                    {error.message}
                                </code>
                            )}
                        </div>
                    }
                    extra={[
                        <Button 
                            type="primary" 
                            key="console" 
                            size="large"
                            onClick={() => navigate('/')}
                            className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 border-none font-bold text-lg"
                        >
                            Return Home
                        </Button>,
                        <Button 
                            key="buy" 
                            size="large"
                            onClick={() => window.location.reload()}
                            className="h-12 px-8 rounded-xl border-2 border-gray-200 font-bold text-lg"
                        >
                            Retry
                        </Button>,
                    ]}
                />
            </motion.div>
        </div>
    );
};

export default ErrorPage;
