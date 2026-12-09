import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MdCheck,
  MdClose,
  MdOutlineCheckCircle,
  MdOutlineRestartAlt,
  MdOutlineWarningAmber,
} from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import { DEFAULT_INSTITUTE_SETTINGS, STORAGE_KEYS } from '../../data/instituteData';

// Read saved institute settings from localStorage when the page loads
function loadSavedSettings() {
  try {
    const savedText = localStorage.getItem(STORAGE_KEYS.settings);
    if (savedText) {
      const savedObject = JSON.parse(savedText);
      return {
        ...DEFAULT_INSTITUTE_SETTINGS,
        ...savedObject,
      };
    }
  } catch {
    // If reading fails, use the default institute settings
  }

  return DEFAULT_INSTITUTE_SETTINGS;
}

/**
 * Settings Page
 * Beginner-friendly form to update institute profile and safely reset demo data.
 */
function Settings() {
  // State to open or close the sidebar on mobile screens
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // State to store all institute settings fields
  const [settings, setSettings] = useState(loadSavedSettings());

  // State to show a green success message after saving
  const [successMessage, setSuccessMessage] = useState('');

  // State to show or hide the Reset Demo Data confirmation modal
  const [showResetModal, setShowResetModal] = useState(false);

  // Update a single input field inside the settings object
  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setSettings({
      ...settings,
      [fieldName]: fieldValue,
    });
  }

  // Save the institute settings object into localStorage
  function handleSave(event) {
    event.preventDefault();

    try {
      const settingsText = JSON.stringify(settings);
      localStorage.setItem(STORAGE_KEYS.settings, settingsText);
      setSuccessMessage('Institute settings saved successfully.');
    } catch {
      setSuccessMessage('Could not save settings in browser storage.');
    }
  }

  // Reset only demo records (Students, Trainers, Courses, Attendance)
  // Keep Institute Settings safe
  function handleConfirmReset() {
    try {
      localStorage.removeItem(STORAGE_KEYS.students);
      localStorage.removeItem(STORAGE_KEYS.trainers);
      localStorage.removeItem(STORAGE_KEYS.legacyTeachers);
      localStorage.removeItem(STORAGE_KEYS.courses);
      localStorage.removeItem(STORAGE_KEYS.attendance);
      localStorage.removeItem(STORAGE_KEYS.schemaVersion);
      window.location.reload();
    } catch {
      setShowResetModal(false);
      setSuccessMessage('Could not reset demo data.');
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Settings"
          subtitle="Manage institute profile and local demo storage."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl w-full mx-auto"
        >
          {/* Success Notification Banner */}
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

          {/* Page Heading */}
          <section className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface">Settings</h1>
            <p className="font-body text-body-md text-text-secondary">
              Configure your Learnova training institute details and demo records.
            </p>
          </section>

          {/* Institute Profile Form */}
          <form
            onSubmit={handleSave}
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
          >
            <fieldset className="flex flex-col">
              <legend className="sr-only">Institute Profile</legend>
              <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                Institute Profile
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Institute Name
                  </span>
                  <input
                    type="text"
                    name="instituteName"
                    value={settings.instituteName}
                    onChange={handleChange}
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Contact Email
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
                    Contact Phone
                  </span>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={settings.contactPhone}
                    onChange={handleChange}
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Website
                  </span>
                  <input
                    type="url"
                    name="website"
                    value={settings.website}
                    onChange={handleChange}
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-md text-on-surface">
                    Address
                  </span>
                  <input
                    type="text"
                    name="address"
                    value={settings.address}
                    onChange={handleChange}
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-md text-on-surface">
                    Institute Description
                  </span>
                  <textarea
                    name="description"
                    rows={3}
                    value={settings.description}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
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

          {/* Reset Demo Data Section */}
          <section className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">
                Reset Demo Data
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Restore default Students, Trainers, 23 Courses, and Attendance records. Your Institute Settings stay safe.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-error text-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error shrink-0"
            >
              <MdOutlineRestartAlt className="text-[18px]" aria-hidden="true" />
              <span>Reset Data</span>
            </button>
          </section>
        </motion.main>
      </div>

      {/* Confirmation Modal for Reset Demo Data */}
      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-demo-title"
          className="fixed inset-0 z-50 bg-dark-navy/50 flex items-center justify-center p-page-margin"
        >
          <div className="w-full max-w-md bg-surface border border-border rounded-md shadow-lg p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              <div
                className="w-10 h-10 rounded-full bg-error/10 text-error flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <MdOutlineWarningAmber className="text-[22px]" />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <h2
                  id="reset-demo-title"
                  className="font-headline text-title-md text-on-surface"
                >
                  Reset Demo Data?
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  All current Students, Trainers, Courses, and Attendance records will be replaced
                  with the default Learnova Training Institute demo data. Your Institute Settings
                  will not be deleted. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-sm pt-gutter-md border-t border-border">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-error text-on-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
