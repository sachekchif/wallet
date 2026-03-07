import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FiLogOut, FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';
import { getSidebarItems } from '../../router/Router';
import logo from "../../assets/images/sun.png";

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
}

interface SidebarSection {
  section: string;
  items: SidebarItem[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onLogout }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const sidebarSections: SidebarSection[] = getSidebarItems();

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <aside
      className={`fixed border-r border-gray-200 inset-y-0 left-0 z-30 bg-white text-white px-4 py-3 transform ${
        isOpen ? 'translate-x-0 m-1 rounded-md' : '-translate-x-full'
      } ${
        isCollapsed ? 'w-24' : 'w-62'
      } lg:translate-x-0 lg:static lg:inset-0 transition-all duration-300 ease-in-out flex flex-col`}
    >
      {/* Header */}
      <div className={`flex items-center mb-6 ${isCollapsed ? 'justify-center' : ''}`}>
        <img 
          src={logo} 
          alt="Merchant Wallet Logo" 
          className="h-10 w-10 p-2 rounded-full bg-white transition-all duration-300" 
        />
        {!isCollapsed && (
          <span className="text-md text-gray-800 font-bold whitespace-nowrap ml-4">
            Merchant Wallet
          </span>
        )}
      </div>

      {/* Navigation - Scrollable */}
      <nav className="flex-1 overflow-y-auto">
        {sidebarSections.map((section) => (
          <div key={section.section}>
            {/* Section Title - Hide when collapsed */}
            {!isCollapsed && section.section && (
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 py-2">
                {section.section}
              </h3>
            )}
            <ul className="space-y-2">
              {section.items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center transition-colors duration-200 ${
                        isActive 
                          ? 'bg-green-800 text-white' 
                          : isCollapsed 
                            ? 'bg-white text-black' 
                            : 'text-black'
                      } ${
                        isCollapsed 
                          ? 'justify-center rounded-full w-10 h-10 mx-auto' 
                          : 'p-2 rounded-md hover:bg-gray-300'
                      }`
                    }
                    aria-label={item.name}
                    onClick={onClose}
                  >
                    {({ isActive }) => (
                      <>
                        <div className={`flex items-center justify-center ${
                          isCollapsed ? 'text-sm' : ''
                        }`}>
                          {isActive ? item.activeIcon : item.icon}
                        </div>
                        {!isCollapsed && (
                          <span className="ml-3 whitespace-nowrap text-[13px] font-medium">{item.name}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer with Logout and Collapse Button */}
      <div className={`mt-auto border-t border-gray-300 pt-4 gap-2 w-full ${
        isCollapsed ? 'flex flex-col items-center' : 'flex'
      }`}>
        {/* Logout Button */}
        <button
          onClick={onLogout}
          className={`flex items-center transition-colors duration-200 hover:bg-gray-300 hover:text-black ${
            isCollapsed 
              ? ' text-black justify-center rounded-full w-10 h-10' 
              : 'text-black p-2 rounded-md w-full'
          }`}
          aria-label="Logout"
        >
          <FiLogOut className={`${isCollapsed ? 'text-xl' : 'h-5 w-5'}`} />
          {!isCollapsed && <span className="ml-3 whitespace-nowrap text-xs font-medium">Logout</span>}
        </button>

        {/* Collapse Button */}
        <button
          onClick={toggleSidebar}
          className={`flex items-center transition-colors duration-200 hover:bg-gray-300 hover:text-black ${
            isCollapsed 
              ? ' text-black justify-center rounded-full w-10 h-10 mt-2' 
              : 'text-black p-2 rounded-full'
          }`}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <FiChevronsRight className="text-xl" />
          ) : (
            <FiChevronsLeft className="h-5 w-5" />
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;