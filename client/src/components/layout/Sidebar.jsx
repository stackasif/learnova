import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import {
  MdOutlineDashboard,
  MdOutlineSchool,
  MdOutlinePerson,
  MdOutlineMenuBook,
  MdOutlineEventAvailable,
  MdOutlineSettings,
  MdOutlineLogout,
  MdClose,
} from 'react-icons/md';
import learnovaIcon from '../../assets/learnova-icon.png';

const NAV_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: MdOutlineDashboard, isRoute: true },
  { label: 'Students', href: '/students', icon: MdOutlineSchool, isRoute: true },
  { label: 'Courses', href: '/courses', icon: MdOutlineMenuBook, isRoute: true },
  { label: 'Trainers', href: '/trainers', icon: MdOutlinePerson, isRoute: true },
  { label: 'Attendance', href: '/attendance', icon: MdOutlineEventAvailable, isRoute: true },
];

/**
 * Sidebar Component
 * Fixed left navigation drawer on desktop, slide-over drawer on mobile/tablet.
 */
function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { logout } = useAuth();
  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-dark-navy/50 z-30 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Left Fixed Sidebar */}
      <aside
        aria-label="Primary Sidebar Navigation"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-dark-navy text-on-dark-navy flex flex-col justify-between p-gutter-lg transition-transform duration-surface-enter ease-surface-enter lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-xl">
          {/* Learnova Brand Header */}
          <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs pt-gutter-xs">
            <Link
              to="/dashboard"
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded"
            >
              <div className="w-8 h-8 rounded-md bg-white border border-muted-gold/80 flex items-center justify-center shrink-0 p-1 shadow-sm">
                <img
                  src={learnovaIcon}
                  alt="Learnova emblem"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-title text-[15px] font-semibold text-on-dark-navy tracking-tight">
                Learnova
              </span>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-text-on-dark-muted hover:text-on-dark-navy hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <MdClose className="text-[20px]" aria-hidden="true" />
            </button>
          </div>

          {/* Main Navigation Items */}
          <nav className="flex flex-col gap-gutter-xs" aria-label="Dashboard sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.isRoute &&
                (location.pathname === item.href ||
                  (item.href !== '/dashboard' && location.pathname.startsWith(item.href)));
              const baseClasses =
                'flex items-center gap-3 px-3 py-2 rounded font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring';
              const stateClasses = isActive
                ? 'bg-primary-hover text-on-dark-navy border-l-2 border-muted-gold'
                : 'text-text-on-dark-muted hover:bg-primary-hover hover:text-on-dark-navy';

              if (item.isRoute) {
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={onClose}
                    aria-current={isActive ? 'page' : undefined}
                    className={`${baseClasses} ${stateClasses}`}
                  >
                    <Icon
                      className={`text-[18px] ${isActive ? 'text-muted-gold' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className={`${baseClasses} ${stateClasses}`}
                >
                  <Icon className="text-[18px]" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Navigation */}
        <div className="flex flex-col gap-gutter-xs pt-gutter-md border-t border-primary-hover">
          <Link
            to="/settings"
            onClick={onClose}
            aria-current={location.pathname === '/settings' ? 'page' : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
              location.pathname === '/settings'
                ? 'bg-primary-hover text-on-dark-navy border-l-2 border-muted-gold'
                : 'text-text-on-dark-muted hover:bg-primary-hover hover:text-on-dark-navy'
            }`}
          >
            <MdOutlineSettings
              className={`text-[18px] ${
                location.pathname === '/settings' ? 'text-muted-gold' : ''
              }`}
              aria-hidden="true"
            />
            <span>Settings</span>
          </Link>

          <Link
            to="/login"
            onClick={() => {
              logout();
              if (onClose) onClose();
            }}
            className="flex items-center gap-3 px-3 py-2 rounded text-text-on-dark-muted font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-primary-hover hover:text-on-dark-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <MdOutlineLogout className="text-[18px]" aria-hidden="true" />
            <span>Logout</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
