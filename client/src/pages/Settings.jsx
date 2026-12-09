import { useState } from 'react';
import { motion } from 'framer-motion';
import { MdCheck, MdClose, MdOutlineCheckCircle, MdOutlineRestartAlt } from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

const SETTINGS_STORAGE_KEY = 'learnova_settings';

const DEFAULT_SETTINGS = {
  institutionName: 'Learnova',
  officeName: 'Registrar Office',
  contactEmail: 'admin@learnova.edu',
  academicTerm: '2026 Academic Term',
};

function loadSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }
  } catch {
    // Fallback to defaults if localStorage is unavailable
  }
  return DEFAULT_SETTINGS;
}

/**
 * Settings Page
 * Allows updating institutional profile preferences and resetting localStorage demo data.
 */
function Settings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState(loadSettings);
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (event) => {
    event.preventDefault();
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      setSuccessMessage('Institutional settings saved successfully.');
    } catch {
      setSuccessMessage('Unable to save settings in browser storage.');
    }
  };

  const handleResetDemoData = () => {
    try {
      localStorage.removeItem('learnova_students');
      localStorage.removeItem('learnova_teachers');
      localStorage.removeItem('learnova_courses');
      localStorage.removeItem('learnova_attendance');
      window.location.reload();
    } catch {
      setSuccessMessage('Unable to reset localStorage.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Settings"
          subtitle="Manage institutional profile and system preferences."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl w-full mx-auto"
        >
          {successMessage && (
            <div
              role="status"
              className="flex items-center justify-between gap-gutter-md px-gutter-md py-3 rounded-md bg-success-surface border border-on-success-surface/20 text-on-success-surface"
            >
              <div className="flex items-center gap-gutter-sm">
                <MdOutlineCheckCircle className="text-[20px] shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md">{successMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMessage('')}
                aria-label="Dismiss notification"
                className="inline-flex items-center justify-center w-7 h-7 rounded hover:bg-on-success-surface/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <MdClose className="text-[18px]" aria-hidden="true" />
              </button>
            </div>
          )}

          <section className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface">Settings</h1>
            <p className="font-body text-body-md text-text-secondary">
              Configure your Learnova institution details and local demo storage.
            </p>
          </section>

          <form
            onSubmit={handleSave}
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
          >
            <fieldset className="flex flex-col">
              <legend className="sr-only">Institutional Profile</legend>
              <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                Institutional Profile
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Institution Name
                  </span>
                  <input
                    type="text"
                    name="institutionName"
                    value={settings.institutionName}
                    onChange={handleChange}
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Administration Office
                  </span>
                  <input
                    type="text"
                    name="officeName"
                    value={settings.officeName}
                    onChange={handleChange}
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Admin Contact Email
                  </span>
                  <input
                    type="email"
                    name="contactEmail"
                    value={settings.contactEmail}
                    onChange={handleChange}
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Active Academic Term
                  </span>
                  <input
                    type="text"
                    name="academicTerm"
                    value={settings.academicTerm}
                    onChange={handleChange}
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>
              </div>
            </fieldset>

            <div className="pt-gutter-lg border-t border-border flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
              >
                <MdCheck className="text-muted-gold text-[18px]" aria-hidden="true" />
                <span>Save Settings</span>
              </button>
            </div>
          </form>

          {/* Local Demo Storage Reset */}
          <section className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">
                Reset Demo Data
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Restore initial sample Students, Teachers, Courses, and Attendance records in localStorage.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetDemoData}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-error text-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error shrink-0"
            >
              <MdOutlineRestartAlt className="text-[18px]" aria-hidden="true" />
              <span>Reset Data</span>
            </button>
          </section>
        </motion.main>
      </div>
    </div>
  );
}

export default Settings;
