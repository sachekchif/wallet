import React, { useState, useEffect, ReactElement } from "react";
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
import { Switch, Dropdown, Menu, Divider, Skeleton } from "antd";
import { FaCode, FaServer } from "react-icons/fa6";
import {
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useMode } from "../../Utils/ModeContext";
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

  useEffect(() => {
    localStorage.setItem(
      "visibleRightNavItems",
      JSON.stringify(visibleRightNavItems)
    );
  }, [visibleRightNavItems]);

  const isVisible = (key: string) => visibleRightNavItems.includes(key);

  const handleRightNavItemToggle = (key: string) => {
    setVisibleRightNavItems((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const helpMenu = (
    <Menu className="w-64">
      <Menu.Item key="description" disabled>
        <p className="text-sm text-gray-600">
          Merchant Wallet: Securely manage transactions, APIs, and integrations.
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

      <div className="p-2">
        <Menu mode="vertical" className="!border-0 !shadow-none bg-transparent" selectable={false}>
          <Menu.Item
            key="showProfile"
            icon={<UserOutlined className="text-gray-600" />}
            className="flex items-center !px-3 !py-2.5 !mb-1 text-gray-700 hover:!bg-blue-50 hover:!text-blue-600 rounded-lg transition-colors duration-200 !h-auto"
            onClick={() => navigate("/settings")}
          >
            <span className="text-sm">Show Profile</span>
          </Menu.Item>
          <Menu.Item
            key="settings"
            icon={<SettingOutlined className="text-gray-600" />}
            className="flex items-center !px-3 !py-2.5 !mb-1 text-gray-700 hover:!bg-blue-50 hover:!text-blue-600 rounded-lg transition-colors duration-200 !h-auto"
            onClick={() => navigate("/settings")}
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

  const getItemIcon = (key: string): ReactElement => {
    const icons: Record<string, ReactElement> = {
      mode: <FiGlobe className="h-4 w-4" />,
      help: <FiHelpCircle className="h-4 w-4" />,
      settings: <FiSettings className="h-4 w-4" />,
      notification: <FiBell className="h-4 w-4" />,
      profile: <FiUser className="h-4 w-4" />,
    };
    return icons[key] || <FiLayout className="h-4 w-4" />;
  };

  const getItemDescription = (key: string): string => {
    const descriptions: Record<string, string> = {
      mode: 'Toggle between Test and Live environments',
      help: 'Access help documentation and support',
      settings: 'Manage your account and application settings',
      notification: 'View and manage your notifications',
      profile: 'Your profile and account information',
    };
    return descriptions[key] || 'Navigation item';
  };

  const addMenu = (
    <div className="w-80 bg-white rounded-lg shadow-lg border border-gray-200">
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-base font-semibold text-gray-900">Header Items</h3>
        <p className="text-xs text-gray-500">Customize your navigation bar</p>
      </div>
      <div className="py-3 space-y-2 max-h-80 overflow-y-auto">
        {rightNavItems.map((item) => (
          <div key={item.key} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors mx-2">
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
              size="small"
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <nav className="bg-transparent border-b border-gray-200 text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-md lg:hidden focus:outline-none focus:ring-2 focus:ring-gray-400 hover:bg-gray-100 transition-colors"
          >
            <FiMenu className="h-6 w-6 text-gray-700" />
          </button>
          <div className="flex items-center justify-between w-full">
            <div className="relative max-w-lg w-1/3 ml-4 lg:ml-0" />
            <div className="flex items-center space-x-1 sm:space-x-3">
              {isVisible("mode") && (
                <div className="flex items-center gap-1.5 sm:gap-3 select-none bg-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-1 sm:gap-2">
                    {isLive ? <FaServer className="text-green-600 text-sm sm:text-base" /> : <FaCode className="text-gray-600 text-sm sm:text-base" />}
                    <span className={`text-[10px] sm:text-xs font-semibold uppercase transition-colors ${isLive ? "text-green-600" : "text-gray-600"}`}>
                      {mode}
                    </span>
                  </div>
                  <div
                    className={`relative w-8 h-4 flex items-center rounded-full transition-colors cursor-pointer ${isLive ? "bg-green-700" : "bg-gray-400"} ${isSwitching ? "opacity-50" : ""}`}
                    onClick={isSwitching ? undefined : toggleMode}
                    role="switch"
                  >
                    <div className={`absolute w-3 h-3 rounded-full bg-white shadow transform transition-transform ${isLive ? "translate-x-4.5" : "translate-x-0.5"}`} />
                  </div>
                </div>
              )}
              {isVisible("help") && (
                <Dropdown overlay={helpMenu} trigger={["click"]} placement="bottomRight">
                  <button className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <FiHelpCircle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                  </button>
                </Dropdown>
              )}
              {isVisible("settings") && (
                <button
                  onClick={() => navigate("/settings")}
                  className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FiSettings className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" />
                </button>
              )}
              {/* Notification hidden as requested */}
              {/* {isVisible("notification") && <NotificationButton />} */}
              {isVisible("profile") && (
                <Dropdown overlay={profileMenu} trigger={["click"]} placement="bottomRight">
                  <button className="flex items-center gap-1 sm:gap-2 p-1 rounded-full hover:bg-gray-100 transition-colors">
                    {profilePic ? (
                      <img src={profilePic} alt="Profile" className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-gray-200 object-cover" />
                    ) : (
                      <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-gray-200 bg-gray-200 flex items-center justify-center">
                        <FiUser className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                      </div>
                    )}
                    <FiChevronDown className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
                  </button>
                </Dropdown>
              )}
              <Dropdown overlay={addMenu} trigger={["click"]} placement="bottomRight">
                <button className="p-2 rounded-full bg-green-600 hover:bg-green-700 transition-colors shadow-sm">
                  <FiPlus className="h-4 w-4 text-white" />
                </button>
              </Dropdown>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Topbar;
