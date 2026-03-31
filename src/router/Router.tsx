
import { createBrowserRouter } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Loader from '../components/Loader';
import AppLayout from '../components/AppLayout';
import { RiCustomerService2Fill, RiCustomerService2Line, RiDashboardHorizontalFill } from 'react-icons/ri';
import { FaCode, FaPaperPlane, FaRegPaperPlane } from 'react-icons/fa6';

import { FiSettings, FiFileText } from 'react-icons/fi';
import ProtectedRoutes from '../Utils/ProtectedRoutes';

interface AuthStatus {
  authToken: string | null;
  onboarded: boolean;
}

export const checkAuthStatus = (): AuthStatus => {
  const userStr = sessionStorage.getItem("user");
  if (!userStr) return { authToken: null, onboarded: false };

  try {
    const user = JSON.parse(userStr);
    // Assuming the user object has these properties or we can infer them
    return {
      authToken: user.data?.token || user.token || "present",
      onboarded: true // Adjust logic if there is a specific onboarded flag
    };
  } catch (e) {
    return { authToken: null, onboarded: false };
  }
};

const preloadComponent = (factory: () => Promise<any>) => {
  const LazyComponent = lazy(factory);
  return {
    LazyComponent,
    preload: factory,
  };
};

const LoginPage = preloadComponent(() => import('../pages/Login'));
const ForgotPasswordPage = preloadComponent(() => import('../pages/ForgotPassword'));
const ResetPasswordPage = preloadComponent(() => import('../pages/ResetPassword'));
const VerifyOtpPage = preloadComponent(() => import('../pages/VerifyOtp'));
const Dashboard = preloadComponent(() => import('../pages/Dashboard/newInterface'));
const AllCustomers = preloadComponent(() => import('../pages/Dashboard/AllCustomers'));
const CustomerDetails = preloadComponent(() => import('../pages/Dashboard/CustomerDetails'));
const Transactions = preloadComponent(() => import('../pages/Transactions'));
const Logs = preloadComponent(() => import('../pages/SystemLogs'));
const Settings = preloadComponent(() => import('../pages/ProfileSettings'));
const DeveloperTools = preloadComponent(() => import('../pages/DeveloperTools'));
const OnboardingPage = preloadComponent(() => import('../pages/Onboarding'));
const KYCOnboardingPage = preloadComponent(() => import('../pages/KYCOnboarding'));
const TransactionDetails = preloadComponent(() => import('../pages/Transactions/TransactionDetails'));
const NotFoundPage = preloadComponent(() => import('../pages/NotFoundPage'));
const ErrorPage = lazy(() => import('../pages/ErrorPage'));

export const routeConfig = [
  {
    path: '/login',
    element: (
      <Suspense fallback={<Loader />}>
        <LoginPage.LazyComponent />
      </Suspense>
    ),
    errorElement: (
      <Suspense fallback={<Loader />}>
        <ErrorPage />
      </Suspense>
    ),
    hideFromSidebar: true
  },
  {
    path: '/forgot-password',
    element: (
      <Suspense fallback={<Loader />}>
        <ForgotPasswordPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true
  },
  {
    path: '/reset-password',
    element: (
      <Suspense fallback={<Loader />}>
        <ResetPasswordPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true
  },
  {
    path: '/verify-otp',
    element: (
      <Suspense fallback={<Loader />}>
        <VerifyOtpPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true
  },
  {
    path: '/onboarding',
    element: (
      <Suspense fallback={<Loader />}>
        <OnboardingPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true
  },
  {
    path: '/kyc',
    element: (
      <Suspense fallback={<Loader />}>
        <KYCOnboardingPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true
  },
  {
    path: '/',
    element: (
      <ProtectedRoutes>
        <AppLayout />
      </ProtectedRoutes>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<Loader />}>
            <Dashboard.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: 'Dashboard',
          icon: <RiDashboardHorizontalFill className="text-lg" />,
          activeIcon: <RiDashboardHorizontalFill className="text-lg" />,
          section: 'main'
        }
      },
      {

        path: '/customers',
        element: (
          <Suspense fallback={<Loader />}>
            <AllCustomers.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: 'All Customers',
          icon: <RiCustomerService2Line className="text-lg" />,
          activeIcon: <RiCustomerService2Fill className="text-lg" />,
          section: 'main'
        }
      },
      {
        path: '/customers/:id',
        element: (
          <Suspense fallback={<Loader />}>
            <CustomerDetails.LazyComponent />
          </Suspense>
        ),
        hideFromSidebar: true
      },
      // {
      //   path: '/integrations/active',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <AllMerchants.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'Active Integrations',
      //     icon: <RiCustomerService2Line className="text-lg" />,
      //     activeIcon: <RiCustomerService2Fill className="text-lg" />,
      //     section: 'main'
      //   }
      // },
      // {
      //   path: '/integrations/docs',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <IntegrationSettings.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'Integration Docs',
      //     icon: <HiOutlineDocumentReport className="text-lg" />,
      //     activeIcon: <HiDocumentReport className="text-lg" />,
      //     section: 'main'
      //   }
      // },
      {
        path: '/transactions',
        element: (
          <Suspense fallback={<Loader />}>
            <Transactions.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: 'Transactions',
          icon: <FaRegPaperPlane className="text-lg" />,
          activeIcon: <FaPaperPlane className="text-lg" />,
          section: 'main'
        }
      },
      {
        path: '/transactions/:id',
        element: (
          <Suspense fallback={<Loader />}>
            <TransactionDetails.LazyComponent />
          </Suspense>
        ),
        hideFromSidebar: true
      },
      // {
      //   path: '/api/management',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <ApiManagement.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'API Management',
      //     icon: <FiCode className="text-lg" />,
      //     activeIcon: <FiCode className="text-lg" />,
      //     section: 'main'
      //   }
      // },
      // {
      //   path: '/api/calls',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <ApiCalls.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'API Calls',
      //     icon: <FaRegPaperPlane className="text-lg" />,
      //     activeIcon: <FaPaperPlane className="text-lg" />,
      //     section: 'main'
      //   }
      // },
      // {
      //   path: '/support',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <Support.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'Support',
      //     icon: <FiHelpCircle className="text-lg" />,
      //     activeIcon: <FiHelpCircle className="text-lg" />,
      //     section: 'main'
      //   }
      // },
      {
        path: '/support/logs',
        element: (
          <Suspense fallback={<Loader />}>
            <Logs.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: 'Logs',
          icon: <FiFileText className="text-lg" />,
          activeIcon: <FiFileText className="text-lg" />,
          section: 'main'
        },
        hideFromSidebar: true
      },
      {
        path: '/settings',
        element: (
          <Suspense fallback={<Loader />}>
            <Settings.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: 'Settings',
          icon: <FiSettings className="text-lg" />,
          activeIcon: <FiSettings className="text-lg" />,
          section: 'main'
        }
      },
      {
        path: '/DEVS',
        element: (
          <Suspense fallback={<Loader />}>
            <DeveloperTools.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: 'DEVS',
          icon: <FaCode className="text-lg" />,
          activeIcon: <FiSettings className="text-lg" />,
          section: 'main'
        }
      }
    ]
  },
  {
    path: '*',
    element: (
      <Suspense fallback={<Loader />}>
        <NotFoundPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true
  }
];

// export const router = createBrowserRouter(routeConfig, { basename: "/STBWalletsMerchants/" });
export const router = createBrowserRouter(routeConfig);

export const ROUTES = {
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_OTP: '/verify-otp',
  HOME: '/',
  DASHBOARD: '/',
  ONBOARDING: '/onboarding',
  ONBOARDING_OTP: '/onboarding/otp',
  ONBOARDING_CREATE_ACCOUNT: '/onboarding/create-account',

  LOGS: '/support/logs',
  SETTINGS: '/settings',
  APP: '/',
};



export const getSidebarItems = () => {
  const sections: { [key: string]: any[] } = {};

  routeConfig.forEach(route => {
    if (route.children) {
      route.children.forEach(childRoute => {
        if (childRoute.sidebar && !('hideFromSidebar' in childRoute && childRoute.hideFromSidebar)) {
          const { section } = childRoute.sidebar;
          sections[section] = sections[section] || [];
          sections[section].push({
            ...childRoute.sidebar,
            path: childRoute.path || '/' // For index route
          });
        }
      });
    }
  });

  return Object.entries(sections).map(([section, items]) => ({
    section,
    items
  }));
};


