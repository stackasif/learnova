import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MdCheck,
  MdClose,
  MdOutlineCloudUpload,
  MdOutlineCheckCircle,
  MdOutlineDownload,
  MdOutlineRestartAlt,
  MdOutlineWarningAmber,
} from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import {
  DEFAULT_INSTITUTE_SETTINGS,
  INITIAL_ATTENDANCE,
  INITIAL_COURSES,
  INITIAL_STUDENTS,
  INITIAL_TRAINERS,
  STORAGE_KEYS,
} from '../../data/instituteData';
import { apiRequest } from '../../utils/api';
import { useStudents } from '../../context/studentContext';
import { useTrainers } from '../../context/trainerContext';
import { useCourses } from '../../context/courseContext';
import { useAttendance } from '../../context/attendanceContext';

// Read localStorage array safely for backup/import
function readLocalArray(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse error
  }
  return fallback;
}

/**
 * Settings Page
 * Beginner-friendly form to update institute profile in MongoDB,
 * import localStorage/demo data safely, and reset demo data.
 */
function Settings() {
  // State to open or close the sidebar on mobile screens
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // State to store all institute settings fields
  const [settings, setSettings] = useState(DEFAULT_INSTITUTE_SETTINGS);
  const [busyAction, setBusyAction] = useState(false);

  // State to show a notification message after saving/importing
  const [successMessage, setSuccessMessage] = useState('');

  // State to show or hide the Reset Demo Data confirmation modal
  const [showResetModal, setShowResetModal] = useState(false);

  const { refreshStudents } = useStudents();
  const { refreshTrainers } = useTrainers();
  const { refreshCourses } = useCourses();
  const { refreshAttendance } = useAttendance();

  // Load institute settings from MongoDB on page load
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await apiRequest('/settings');
        if (res?.data) {
          setSettings({
            ...DEFAULT_INSTITUTE_SETTINGS,
            ...res.data,
          });
        }
      } catch {
        // Keep default settings if request fails
      }
    }
    loadSettings();
  }, []);

  // Update a single input field inside the settings object
  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setSettings({
      ...settings,
      [fieldName]: fieldValue,
    });
  }

  // Save the institute settings object into MongoDB via PUT /api/settings
  async function handleSave(event) {
    event.preventDefault();

    try {
      setBusyAction(true);
      const res = await apiRequest('/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      if (res?.data) {
        setSettings({
          ...DEFAULT_INSTITUTE_SETTINGS,
          ...res.data,
        });
      }
      setSuccessMessage('Institute settings saved to MongoDB successfully.');
    } catch (error) {
      setSuccessMessage(error.message || 'Could not save settings.');
    } finally {
      setBusyAction(false);
    }
  }

  // Download a JSON backup of current localStorage data before migrating to MongoDB
  function handleExportLocalBackup() {
    const backupPayload = {
      exportedAt: new Date().toISOString(),
      trainers: readLocalArray(STORAGE_KEYS.trainers, INITIAL_TRAINERS),
      courses: readLocalArray(STORAGE_KEYS.courses, INITIAL_COURSES),
      students: readLocalArray(STORAGE_KEYS.students, INITIAL_STUDENTS),
      attendance: readLocalArray(STORAGE_KEYS.attendance, INITIAL_ATTENDANCE),
      settings,
    };

    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'learnova-local-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    setSuccessMessage('Local backup downloaded as learnova-local-backup.json.');
  }

  // Safely import localStorage (or default institute data) into MongoDB without overwriting existing records
  async function handleImportToMongoDB() {
    try {
      setBusyAction(true);
      const payload = {
        trainers: readLocalArray(STORAGE_KEYS.trainers, INITIAL_TRAINERS),
        courses: readLocalArray(STORAGE_KEYS.courses, INITIAL_COURSES),
        students: readLocalArray(STORAGE_KEYS.students, INITIAL_STUDENTS),
        attendance: readLocalArray(STORAGE_KEYS.attendance, INITIAL_ATTENDANCE),
        settings,
      };

      const res = await apiRequest('/settings/import', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      await Promise.all([
        refreshTrainers(),
        refreshCourses(),
        refreshStudents(),
        refreshAttendance(),
      ]);

      const counts = res.data || {};
      setSuccessMessage(
        `Imported to MongoDB: ${counts.trainersInserted || 0} trainers, ${counts.coursesInserted || 0} courses, ${counts.studentsInserted || 0} students, ${counts.attendanceInserted || 0} attendance records.`
      );
    } catch (error) {
      setSuccessMessage(error.message || 'Could not import data to MongoDB.');
    } finally {
      setBusyAction(false);
    }
  }

  // Reset only demo collections in MongoDB while preserving Institute Settings
  async function handleConfirmReset() {
    try {
      setBusyAction(true);
      await apiRequest('/settings/reset-demo', {
        method: 'POST',
        body: JSON.stringify({
          trainers: INITIAL_TRAINERS,
          courses: INITIAL_COURSES,
          students: INITIAL_STUDENTS,
          attendance: INITIAL_ATTENDANCE,
        }),
      });

      await Promise.all([
        refreshTrainers(),
        refreshCourses(),
        refreshStudents(),
        refreshAttendance(),
      ]);

      setShowResetModal(false);
      setSuccessMessage(
        'Demo data reset in MongoDB. Your Institute Settings were preserved.'
      );
    } catch (error) {
      setShowResetModal(false);
      setSuccessMessage(error.message || 'Could not reset demo data.');
    } finally {
      setBusyAction(false);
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

          {/* Data Migration & Backup Section */}
          <section className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">
                MongoDB Data Migration &amp; Backup
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Export a backup of your localStorage data first, then safely import Trainers,
                Courses, Students, and Attendance into MongoDB without overwriting existing records.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                disabled={busyAction}
                onClick={handleExportLocalBackup}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-border bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle disabled:opacity-50"
              >
                <MdOutlineDownload className="text-[18px]" aria-hidden="true" />
                <span>Export Local Backup</span>
              </button>

              <button
                type="button"
                disabled={busyAction}
                onClick={handleImportToMongoDB}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover disabled:opacity-50"
              >
                <MdOutlineCloudUpload className="text-[18px] text-muted-gold" aria-hidden="true" />
                <span>{busyAction ? 'Working...' : 'Import Data to MongoDB'}</span>
              </button>
            </div>
          </section>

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
