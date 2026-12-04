import { MdMenu, MdSearch, MdOutlineNotifications } from 'react-icons/md';

/**
 * TopBar Component
 * Sticky top navigation bar with mobile menu toggle, page heading,
 * global search input, notifications button, and admin profile badge.
 */
function TopBar({ title, subtitle, onOpenSidebar }) {
  return (
    <header className="bg-surface border-b border-border px-page-margin md:px-gutter-xl py-gutter-md sticky top-0 z-20">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        {/* Page Title & Subtitle */}
        <div className="flex items-start sm:items-center gap-gutter-md">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring shrink-0"
          >
            <MdMenu className="text-[20px]" aria-hidden="true" />
          </button>

          <div className="flex flex-col">
            <h1 className="font-headline text-[20px] leading-snug font-semibold text-on-surface">
              {title}
            </h1>
            <p className="font-body text-body-sm text-text-secondary">{subtitle}</p>
          </div>
        </div>

        {/* Search, Notifications & Admin Profile */}
        <div className="flex items-center justify-between md:justify-end gap-gutter-md">
          <label className="relative flex items-center flex-1 md:flex-initial md:w-64">
            <span className="sr-only">Search anything</span>
            <MdSearch
              aria-hidden="true"
              className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
            />
            <input
              type="search"
              placeholder="Search anything..."
              className="w-full pl-9 pr-3 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
            />
          </label>

          <button
            type="button"
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-text-secondary transition-colors duration-state-change ease-state-change hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring shrink-0"
          >
            <MdOutlineNotifications className="text-[20px]" aria-hidden="true" />
            <span
              className="w-2 h-2 rounded-full bg-muted-gold absolute top-1.5 right-1.5"
              aria-hidden="true"
            />
          </button>

          <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-border shrink-0">
            <div
              className="w-9 h-9 rounded-full bg-dark-navy text-on-dark-navy border border-muted-gold flex items-center justify-center font-label text-label-sm shrink-0"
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
