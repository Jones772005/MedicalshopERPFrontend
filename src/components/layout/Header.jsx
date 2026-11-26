import { useState, useRef, useEffect } from 'react';
import { User, Sun, Moon, LogOut, Settings, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import NotificationDropdown from './NotificationDropdown';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSidebar } from '../../context/SidebarContext';
import { usePharmacyBranding } from '../../context/SettingsContext';
import { resolvePageTitle } from '../../utils/pageTitles';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isCollapsed, toggle, openMobile } = useSidebar();
  const { name: pharmacyName } = usePharmacyBranding();
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  const { title: pageTitle, Icon } = resolvePageTitle(location.pathname, pharmacyName);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white dark:bg-[#1E2226] border-b border-[#E2E8F0] dark:border-[#343A40] h-15 flex items-center gap-3 px-4 sticky top-0 z-10 transition-colors">

      {/* ── Mobile hamburger (< lg only) ──────────────────────── */}
      <button
        onClick={openMobile}
        className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-[#64748B] dark:text-[#A1AAB5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171] transition-colors flex-shrink-0 cursor-pointer"
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* ── Desktop sidebar panel toggle (lg+) ───────────────── */}
      <button
        onClick={toggle}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="hidden lg:flex items-center justify-center w-9 h-9 rounded-lg text-[#991B1B] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#252A30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#991B1B] focus-visible:ring-offset-1 transition-colors duration-150 flex-shrink-0 cursor-pointer"
      >
        {isCollapsed
          ? <PanelLeftOpen  className="h-[18px] w-[18px]" />
          : <PanelLeftClose className="h-[18px] w-[18px]" />
        }
      </button>

      {/* ── Current page title & icon ───────────────────────────────── */}
      <div className="flex flex-1 items-center gap-2.5 min-w-0">
        {Icon && (
          <span className="w-8 h-8 rounded-lg bg-[#FEF2F2] dark:bg-[#991B1B]/20 border border-[#FECACA] dark:border-[#991B1B]/30 flex items-center justify-center flex-shrink-0">
            <Icon className="w-4 h-4 text-[#991B1B] dark:text-[#F87171]" />
          </span>
        )}
        <h1 className="text-[16px] sm:text-[17px] font-semibold text-[#1C2024] dark:text-[#F5F5F5] truncate leading-none">
          {pageTitle}
        </h1>
      </div>

      {/* ── Right-side controls ───────────────────────────────── */}
      <div className="flex items-center gap-3 sm:gap-5 flex-shrink-0">

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="relative inline-flex items-center justify-center w-14 h-7 rounded-full bg-[#F1F5F9] dark:bg-[#141619] border border-[#E2E8F0] dark:border-[#343A40] transition-colors focus:outline-none focus:ring-2 focus:ring-[#991B1B] focus:ring-offset-2 dark:focus:ring-offset-[#1E2226] cursor-pointer"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <span className="sr-only">Toggle theme</span>
          <span
            className={`absolute left-1 flex items-center justify-center w-5 h-5 rounded-full bg-white dark:bg-[#1E2226] border border-[#E2E8F0] dark:border-[#343A40] shadow-sm transform transition-transform duration-200 ease-in-out ${theme === 'dark' ? 'translate-x-7' : 'translate-x-0'}`}
          >
            {theme === 'dark'
              ? <Moon className="w-3 h-3 text-[#F87171]" />
              : <Sun  className="w-3 h-3 text-[#F59E0B]" />
            }
          </span>
        </button>

        <NotificationDropdown />

        {/* Profile menu */}
        <div
          className="flex items-center gap-3 border-l border-[#E2E8F0] dark:border-[#343A40] pl-4 relative"
          ref={profileMenuRef}
        >
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-[#1C2024] dark:text-[#F5F5F5] leading-none">{currentUser?.name}</p>
            <p className="text-xs text-[#64748B] dark:text-[#A1AAB5] mt-1 font-semibold">{currentUser?.role}</p>
            <p className="text-[10px] text-[#94A3B8] dark:text-[#7C8591] mt-0.5">{currentUser?.email}</p>
          </div>

          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="h-9 w-9 rounded-full bg-[#FEF2F2] dark:bg-[#252A30] flex items-center justify-center text-[#991B1B] dark:text-[#F87171] focus:outline-none focus:ring-2 focus:ring-[#991B1B] border border-[#FECACA] dark:border-[#343A40] transition-colors cursor-pointer"
          >
            <User className="h-5 w-5" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-12 mt-2 w-48 bg-white dark:bg-[#1E2226] rounded-lg shadow-lg py-1 border border-[#E2E8F0] dark:border-[#343A40] z-50">
              <div className="px-4 py-2 border-b border-[#E2E8F0] dark:border-[#343A40] sm:hidden">
                <p className="text-sm font-medium text-[#1C2024] dark:text-[#F5F5F5]">{currentUser?.name}</p>
                <p className="text-xs text-[#64748B] dark:text-[#A1AAB5] font-semibold">{currentUser?.role}</p>
                <p className="text-[10px] text-[#94A3B8] dark:text-[#7C8591]">{currentUser?.email}</p>
              </div>

              <button
                onClick={() => { setShowProfileMenu(false); navigate('/profile'); }}
                className="w-full text-left px-4 py-2 text-sm text-[#1C2024] dark:text-[#F5F5F5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171] flex items-center transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 mr-2" /> My Profile
              </button>

              <button
                onClick={() => { setShowProfileMenu(false); navigate('/settings'); }}
                className="w-full text-left px-4 py-2 text-sm text-[#1C2024] dark:text-[#F5F5F5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171] flex items-center transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4 mr-2" /> Settings
              </button>

              <div className="border-t border-gray-100 dark:border-slate-700 my-1" />

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center"
              >
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
