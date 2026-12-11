import { MdMenu, MdOutlineNotifications } from 'react-icons/md';

/**
 * TopBar Component
 * Sticky top navigation bar with mobile menu toggle, page heading,
 * notifications button, and admin profile badge.
 */
function TopBar({ title, subtitle, onOpenSidebar }) {
  return (
    <header className="bg-surface border-b border-border px-4 md:px-gutter-xl py-2.5 md:py-gutter-md sticky top-0 z-20">
      <div className="flex items-center justify-between gap-3">
        {/* Page Title & Subtitle */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring shrink-0"
          >
            <MdMenu className="text-[18px]" aria-hidden="true" />
          </button>

          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-[17px] md:text-[20px] leading-snug font-semibold text-on-surface truncate">
              {title}
            </h1>
            <p className="hidden sm:block font-body text-body-sm text-text-secondary truncate">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Notifications & Admin Profile */}
        <div className="flex items-center gap-2.5 md:gap-gutter-md shrink-0">
          <button
            type="button"
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded border border-border bg-surface text-text-secondary transition-colors duration-state-change ease-state-change hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring shrink-0"
          >
            <MdOutlineNotifications className="text-[18px] md:text-[20px]" aria-hidden="true" />
            <span
              className="w-2 h-2 rounded-full bg-muted-gold absolute top-1.5 right-1.5"
              aria-hidden="true"
            />
          </button>

          <div className="flex items-center gap-gutter-sm pl-2.5 md:pl-gutter-sm border-l border-border shrink-0">
            <div
              className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-dark-navy text-on-dark-navy border border-muted-gold flex items-center justify-center font-label text-label-sm shrink-0"
              aria-hidden="true"
            >
              AD
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-label text-label-md text-on-surface leading-tight">
                Admin
              </span>
              <span className="font-label text-label-sm text-text-secondary leading-tight">
                Registrar Office
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
