import { useState, useEffect } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Topbar from './Layout/Navbar';
import Sidebar from './Layout/Sidebar';
import { logout } from '../Utils/auth';
import { useMode } from '../Utils/ModeContext';
import { StatusModal } from './common/StatusModal';
import { RootState } from '../store';
import { hideSessionExpired, showLogoutModal, hideLogoutModal } from '../store/slices/uiSlice';
import { FiLogOut, FiAlertTriangle } from 'react-icons/fi';
import { useFetchOrganizationKycQuery } from '../store/api/profileApi';
import { MdOutlineDocumentScanner } from 'react-icons/md';
import sunLogo from '../assets/images/sun.png';

const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(10);
  const [showKycModal, setShowKycModal] = useState<boolean>(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { sessionExpiredModal, logoutModal } = useSelector((state: RootState) => state.ui);

  useEffect(() => {
    console.log('AppLayout State Update:', {
      sessionExpiredOpen: sessionExpiredModal.open,
      logoutModalOpen: logoutModal.open
    });
  }, [sessionExpiredModal.open, logoutModal.open]);

  const handleLogoutClick = () => {
    dispatch(showLogoutModal());
  };

  const confirmLogout = () => {
    dispatch(hideLogoutModal());
    logout();
    navigate('/login');
  };

  const confirmSessionRedirect = () => {
    dispatch(hideSessionExpired());
    logout();
    navigate('/login');
  };

  useEffect(() => {
    let timer: any;
    if (sessionExpiredModal.open) {
      setCountdown(10);
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            confirmSessionRedirect();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [sessionExpiredModal.open]);

  const { isTest } = useMode();
  const { data: kycData, isSuccess: kycLoaded } = useFetchOrganizationKycQuery();

  useEffect(() => {
    // KYC Modal logic: Show if in TEST environment and KYC is incomplete
    // In LIVE environment, we don't show the modal even if KYC is incomplete
    if (isTest && kycLoaded) {
      const orgKycData = kycData?.data?.data || kycData?.data || kycData;

      // Basic check: if we don't have essential KYC data, show the modal
      const isIncomplete = !orgKycData || Object.keys(orgKycData).length === 0 || !orgKycData.tin;

      if (isIncomplete) {
        const hasSeen = sessionStorage.getItem('hasSeenKycModal');
        if (!hasSeen) {
          setShowKycModal(true);
          sessionStorage.setItem('hasSeenKycModal', 'true');
        }
      }
    }
  }, [isTest, kycLoaded, kycData]);

  const kycIconJSX = (
    <div className="flex items-center justify-center gap-4 relative">
      {/* Circle 1: User Business Info */}
      <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center border-2 border-amber-500 shadow-sm relative z-10">
        <MdOutlineDocumentScanner className="text-2xl text-amber-600" />
      </div>

      {/* Connection Arrow */}
      <div className="flex items-center mx-4">
      </div>

      {/* Circle 2: SunTrust Validation */}
      <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center border-2 border-green-200 shadow-sm relative z-10">
        <img src={sunLogo} alt="SunTrust" className="w-10 h-10 object-contain" />
      </div>

      {/* Background Decorative Line */}
      <div className="absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-amber-200 via-amber-300 to-transparent -z-0" />
    </div>
  );

  return (
    <div className={`flex flex-col h-screen bg-white ${isTest ? 'border-t-4 border-amber-500' : ''}`}>
      {/* Test Mode Banner */}
      {isTest && (
        <div className="bg-amber-100/80 backdrop-blur-sm border-b border-amber-200 px-4 py-1.5 flex items-center justify-center gap-2 z-50">
          <span className="text-amber-800 text-xs font-semibold tracking-wide uppercase">
            Test Environment
          </span>
          <span className="text-amber-700/80 text-xs ml-1 hidden sm:inline">
            - Your dashboard is currently using the test environment.
          </span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/70 !bg-opacity-70 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={handleLogoutClick} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} onLogout={handleLogoutClick} />
          <main className="flex-1 px-4 py-3 overflow-y-auto bg-white">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Logout Modal */}
      <StatusModal
        open={logoutModal.open}
        onClose={() => dispatch(hideLogoutModal())}
        title="Confirm Logout"
        description="Are you sure you want to log out of your account?"
        icon={<FiLogOut />}
        primaryButtonText="Log Out"
        onPrimaryAction={confirmLogout}
        secondaryButtonText="Cancel"
        onSecondaryAction={() => dispatch(hideLogoutModal())}
        color="#005d30" // SunTrust Green
      />

      {/* Session Expired Modal */}
      <StatusModal
        open={sessionExpiredModal.open}
        onClose={confirmSessionRedirect}
        title="Session Expired"
        description={`Your session has expired and for security reasons you would need to login again. Redirecting in ${countdown}s...`}
        icon={<FiAlertTriangle />}
        primaryButtonText="Reauthenticate"
        onPrimaryAction={confirmSessionRedirect}
        color="#D32F2F" // Alert Red
      />

      {/* Fallback Session Expired UI (in case Antd Modal is hidden/blocked) */}
      {sessionExpiredModal.open && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: '#D32F2F',
          color: 'white',
          padding: '10px',
          textAlign: 'center',
          zIndex: 10000,
          fontWeight: 'bold'
        }}>
          SESSION EXPIRED! <span style={{ marginLeft: '10px' }}>Please login again.</span>
          <button
            onClick={confirmSessionRedirect}
            style={{
              padding: '4px 12px',
              marginLeft: '15px',
              background: 'white',
              color: 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Login Again
          </button>
        </div>
      )}
      {/* KYC Completion Modal */}
      <StatusModal
        open={showKycModal}
        onClose={() => setShowKycModal(false)}
        title="Complete Your KYC"
        description="Please complete your KYC onboarding to activate your account and gain full access to all merchant features in the public environment."
        icon={kycIconJSX}
        isCustomIcon={true}
        primaryButtonText="Complete KYC"
        onPrimaryAction={() => {
          setShowKycModal(false);
          navigate('/kyc');
        }}
        secondaryButtonText="Not Now"
        onSecondaryAction={() => setShowKycModal(false)}
        color="#005924" // Amber
      />
    </div>
  );
};

export default AppLayout;
