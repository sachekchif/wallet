import React, { useState, useEffect, KeyboardEvent, ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiChevronDown,
  FiHelpCircle,
  FiBell,
  FiSettings,
  FiPlus,
  FiGlobe,
  FiUser,
  FiLayout,
} from "react-icons/fi";
import { Drawer, Switch, Dropdown, Menu, Divider, Skeleton } from "antd";
import NotificationButton from "./notifications";
import { FaCode, FaServer } from "react-icons/fa6";
import {
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useMode } from "../../Utils/ModeContext"; // Import the context
import { useFetchProfileDetailsQuery } from "../../store/api/profileApi";



interface RightNavItem {
  key: string;
  name: string;
}

interface TopbarProps {
  onMenuClick: () => void;
  onLogout: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ onMenuClick, onLogout }) => {
  const { mode, toggleMode, isLive, isSwitching } = useMode();
  const { data: profileResponse, isLoading: isProfileLoading } = useFetchProfileDetailsQuery();
  const userInfo = profileResponse?.data?.userInfo;
  const profilePic = (userInfo as any)?.profilePicture || (userInfo as any)?.avatarUrl || "";

  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  const rightNavItems: RightNavItem[] = [
    { key: "mode", name: "Mode Switch" },
    { key: "help", name: "Help" },
    { key: "notification", name: "Notification" },
    { key: "settings", name: "Settings" },
    { key: "profile", name: "Profile" },
  ];

  const [visibleRightNavItems, setVisibleRightNavItems] = useState<string[]>(
    () => {
      try {
        const saved = localStorage.getItem("visibleRightNavItems");
        return saved ? JSON.parse(saved) : rightNavItems.map(item => item.key);
      } catch {
        return rightNavItems.map(item => item.key);
      }
    }
  );

  const navigate = useNavigate();

  // Mock notifications
  const notifications = [
    {
      id: 1,
      message: "New transaction received: $500",
      time: "2025-09-17 10:30 AM",
    },
    { id: 2, message: "API call limit reached", time: "2025-09-17 10:25 AM" },
  ];

  useEffect(() => {
    localStorage.setItem(
      "visibleRightNavItems",
      JSON.stringify(visibleRightNavItems)
    );
  }, [visibleRightNavItems]);

  const isVisible = (key: string) => visibleRightNavItems.includes(key);



  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleMode();
    }
  };

  const handleRightNavItemToggle = (key: string) => {
    setVisibleRightNavItems((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const helpMenu = (
    <Menu className="w-64">
      <Menu.Item key="description" disabled>
        <p className="text-sm text-gray-600">
          Merchant Wallet: Securely manage transactions, APIs, and integrations
          with Paystack.
        </p>
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="contact">
        <div className="text-sm">
          <p>Contact: +234 123 456 7890</p>
          <p>Email: support@merchantwallet.com</p>
        </div>
      </Menu.Item>
    </Menu>
  );

  const profileMenu = (
    <div className="w-56 bg-white rounded-lg shadow-lg border-b border-gray-200 overflow-hidden">
      {/* Profile Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="relative">
            {profilePic ? (
              <>
                <img
                  src={profilePic}
                  alt="Profile"
                  className="h-12 w-12 rounded-full border-2 border-white shadow-sm object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.classList.remove('hidden');
                    }
                  }}
                />
                <div className="h-12 w-12 rounded-full border-2 border-white shadow-sm bg-gray-200 flex items-center justify-center hidden">
                  <FiUser className="h-6 w-6 text-gray-500" />
                </div>
              </>
            ) : (
              <div className="h-12 w-12 rounded-full border-2 border-white shadow-sm bg-gray-200 flex items-center justify-center">
                <FiUser className="h-6 w-6 text-gray-500" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div className="flex-1 min-w-0">
            {isProfileLoading ? (
              <Skeleton active paragraph={false} title={{ width: '100%' }} className="mt-1" />
            ) : (
              <>
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {userInfo?.fullName || "User Name"}
                </p>
                <p className="text-xs text-gray-600 truncate">
                  {userInfo?.email || "user@example.com"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="p-2">
        <Menu
          mode="vertical"
          className="!border-0 !shadow-none bg-transparent"
          selectable={false}
        >
          <Menu.Item
            key="showProfile"
            icon={<UserOutlined className="text-gray-600" />}
            className="flex items-center !px-3 !py-2.5 !mb-1 text-gray-700 hover:!bg-blue-50 hover:!text-blue-600 rounded-lg transition-colors duration-200 !h-auto"
          >
            <span className="text-sm">Show Profile</span>
          </Menu.Item>
          <Menu.Item
            key="settings"
            icon={<SettingOutlined className="text-gray-600" />}
            className="flex items-center !px-3 !py-2.5 !mb-1 text-gray-700 hover:!bg-blue-50 hover:!text-blue-600 rounded-lg transition-colors duration-200 !h-auto"
          >
            <span className="text-sm">Settings</span>
          </Menu.Item>

          <Divider className="!my-2" />

          <Menu.Item
            key="signOut"
            icon={<LogoutOutlined className="text-red-500" />}
            className="flex items-center !px-3 !py-2.5 text-red-600 hover:!bg-red-50 rounded-lg transition-colors duration-200 !h-auto"
            onClick={onLogout}
          >
            <span className="text-sm font-medium">Sign out</span>
          </Menu.Item>
        </Menu>
      </div>
    </div>
  );

  // Define the valid keys as a union type
  type IconKey = 'mode' | 'help' | 'settings' | 'notification' | 'profile';

  // More type-safe version that only accepts valid keys
  const getItemIcon = (key: IconKey | string): ReactElement => {
    const icons: Record<IconKey, ReactElement> = {
      mode: <FiGlobe className="h-4 w-4" />,
      help: <FiHelpCircle className="h-4 w-4" />,
      settings: <FiSettings className="h-4 w-4" />,
      notification: <FiBell className="h-4 w-4" />,
      profile: <FiUser className="h-4 w-4" />,
    };

    return icons[key as IconKey] || <FiLayout className="h-4 w-4" />;
  };

  // Helper function to get descriptions
  const getItemDescription = (key: IconKey | string): string => {
    const descriptions: Record<IconKey, string> = {
      mode: 'Toggle between Test and Live environments',
      help: 'Access help documentation and support',
      settings: 'Manage your account and application settings',
      notification: 'View and manage your notifications',
      profile: 'Your profile and account information',
    };

    return descriptions[key as IconKey] || 'Navigation item';
  };

  const addMenu = (
    <div className="w-80 bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-base font-semibold text-gray-900">Header Items</h3>
        <p className="text-xs text-gray-500">Customize your navigation bar</p>
      </div>

      {/* Items List */}
      <div className="py-3 space-y-2 max-h-80 overflow-y-auto 
        [&::-webkit-scrollbar]:w-1.5
        [&::-webkit-scrollbar-track]:bg-gray-100
        [&::-webkit-scrollbar-thumb]:bg-gray-300
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb:hover]:bg-gray-400
        scrollbar-width: thin
        scrollbar-color: rgb(209 213 219) rgb(243 244 246)"
      >
        {rightNavItems.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors mx-2"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100">
                {getItemIcon(item.key)}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{item.name}</p>
                <p className="text-xs text-gray-500">{getItemDescription(item.key)}</p>
              </div>
            </div>

            <Switch
              checked={isVisible(item.key)}
              onChange={() => handleRightNavItemToggle(item.key)}
              className={isVisible(item.key) ? '!bg-blue-500' : ''}
              size="small"
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 rounded-b-lg">
        <p className="text-xs text-gray-500 text-center">
          Changes are saved automatically
        </p>
      </div>
    </div>
  );



  return (
    <nav className="bg-transparent border-b border-gray-200 text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Mobile menu button */}
          <button
            onClick={onMenuClick}
            className="p-2 rounded-md lg:hidden focus:outline-none focus:ring-2 focus:ring-gray-400 hover:bg-gray-100 transition-colors"
            aria-label="Toggle sidebar"
          >
            <FiMenu className="h-6 w-6 text-gray-700" />
          </button>

          <div className="flex items-center justify-between w-full">
            {/* Search Bar */}
            <div className="relative max-w-lg w-1/3 ml-4 lg:ml-0">

            </div>

            {/* Right Navigation Items */}
            <div className="flex items-center space-x-1 sm:space-x-3">
              {isVisible("mode") && (
                <div className="flex items-center gap-1.5 sm:gap-3 select-none bg-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-1 sm:gap-2">
                    {isLive ? (
                      <FaServer className="text-green-600 text-sm sm:text-base" />
                    ) : (
                      <FaCode className="text-gray-600 text-sm sm:text-base" />
                    )}
                    <span
                      className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wide transition-colors duration-300 ${isLive ? "text-green-600" : "text-gray-600"
                        }`}
                    >
                      {mode}
                    </span>
                  </div>

                  <div
                    className={`relative w-8 h-4 flex items-center rounded-full transition-colors duration-300 ease-in-out cursor-pointer ${isLive ? "bg-green-700" : "bg-gray-400"
                      } hover:opacity-90 focus:ring-2 focus:ring-blue-400 focus:outline-none ${isSwitching ? "opacity-50 cursor-not-allowed" : ""}`}
                    onClick={isSwitching ? undefined : toggleMode}
                    onKeyDown={isSwitching ? undefined : handleKeyDown}
                    role="switch"
                    aria-checked={isLive}
                    aria-label={`Switch to ${isLive ? "Test" : "Live"} mode`}
                    tabIndex={isSwitching ? -1 : 0}
                  >
                    <div
                      className={`absolute w-3 h-3 rounded-full bg-white shadow-lg transform transition-transform duration-300 ease-in-out flex items-center justify-center ${isLive ? "translate-x-4.5" : "translate-x-0.5"
                        }`}
                    >
                      {isSwitching && (
                        <svg className="animate-spin h-2.5 w-2.5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {isVisible("help") && (
                <Dropdown overlay={helpMenu} trigger={["click"]} placement="bottomRight">
                  <button
                    className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Help"
                  >
                    <FiHelpCircle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                  </button>
                </Dropdown>
              )}

              {isVisible("settings") && (
                <button
                  onClick={() => navigate("/settings")}
                  className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Settings"
                >
                  <FiSettings className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" />
                </button>
              )}

              {isVisible("notification") && <NotificationButton />}

              {isVisible("profile") && (
                <Dropdown overlay={profileMenu} trigger={["click"]} placement="bottomRight">
                  <button
                    className="flex items-center gap-1 sm:gap-2 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors"
                    aria-label="User menu"
                  >
                    {profilePic ? (
                      <>
                        <img
                          src={profilePic}
                          alt="Profile"
                          className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-gray-200 object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextElementSibling) {
                              e.currentTarget.nextElementSibling.classList.remove('hidden');
                            }
                          }}
                        />
                        <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-gray-200 bg-gray-200 flex items-center justify-center hidden">
                          <FiUser className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                        </div>
                      </>
                    ) : (
                      <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-gray-200 bg-gray-200 flex items-center justify-center">
                        <FiUser className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                      </div>
                    )}
                    <FiChevronDown className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
                  </button>
                </Dropdown>
              )}

              {/* Add Menu Button */}
              <Dropdown overlay={addMenu} trigger={["click"]} placement="bottomRight">
                <button
                  className="p-2 rounded-full bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors shadow-sm"
                  aria-label="Customize header"
                >
                  <FiPlus className="h-4 w-4 text-white" />
                </button>
              </Dropdown>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Drawer */}
      <Drawer
        title="Notifications"
        placement="right"
        onClose={() => setShowNotifications(false)}
        open={showNotifications}
        className="p-4"
        width={400}
      >
        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notif) => (
              <div key={notif.id} className="border-b border-gray-200 pb-3 last:border-b-0">
                <p className="text-sm text-gray-800">{notif.message}</p>
                <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-8">No notifications</p>
        )}
      </Drawer>
    </nav>
  );
};

export default Topbar;