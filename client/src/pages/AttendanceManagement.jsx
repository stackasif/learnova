import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MdOutlineSchool,
  MdOutlineCheckCircle,
  MdOutlineCancel,
  MdOutlineSchedule,
  MdSearch,
  MdOutlineEdit,
  MdCheck,
  MdClose,
  MdOutlineEventAvailable,
} from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useAttendance } from '../context/attendanceContext';
import { useStudents } from '../context/studentContext';

const STATUS_BADGE_CLASSES = {
  Present: 'bg-success-surface text-on-success-surface',
  Absent: 'bg-off-white border border-error text-error',
  Late: 'bg-off-white border border-muted-gold text-on-surface',
};

function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

/**
 * AttendanceManagement Page
 * Allows marking daily attendance for students from StudentContext,
 * editing existing records, filtering, and viewing dynamic summary counts.
 */
function AttendanceManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showMarkPanel, setShowMarkPanel] = useState(false);
  const [markDate, setMarkDate] = useState('2026-12-07');
  const [draftStatuses, setDraftStatuses] = useState({});
  const [editingKey, setEditingKey] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Table filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-12-07');
  const [selectedStatus, setSelectedStatus] = useState('');

  const { attendanceRecords, markAttendanceForDate, updateAttendanceStatus } = useAttendance();
  const { students } = useStudents();

  // Summary cards calculated dynamically from AttendanceContext for the active date (or all records if date cleared)
  const summarySource = selectedDate
    ? attendanceRecords.filter((record) => record.date === selectedDate)
    : attendanceRecords;

  const presentCount = summarySource.filter((record) => record.status === 'Present').length;
  const absentCount = summarySource.filter((record) => record.status === 'Absent').length;
  const lateCount = summarySource.filter((record) => record.status === 'Late').length;

  const summaryCards = [
    {
      label: selectedDate ? 'Marked Records' : 'Total Records',
      value: String(summarySource.length),
      icon: MdOutlineSchool,
      boxClass: 'bg-off-white',
      iconClass: 'text-muted-gold',
    },
    {
      label: 'Present',
      value: String(presentCount),
      icon: MdOutlineCheckCircle,
      boxClass: 'bg-success-surface',
      iconClass: 'text-on-success-surface',
    },
    {
      label: 'Absent',
      value: String(absentCount),
      icon: MdOutlineCancel,
      boxClass: 'bg-off-white',
      iconClass: 'text-error',
    },
    {
      label: 'Late',
      value: String(lateCount),
      icon: MdOutlineSchedule,
      boxClass: 'bg-off-white',
      iconClass: 'text-muted-gold',
    },
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRecords = attendanceRecords.filter((record) => {
    const matchesSearch =
      !normalizedQuery ||
      record.studentName.toLowerCase().includes(normalizedQuery) ||
      record.studentId.toLowerCase().includes(normalizedQuery);

    const matchesCourse = !selectedCourse || record.course === selectedCourse;
    const matchesDate = !selectedDate || record.date === selectedDate;
    const matchesStatus = !selectedStatus || record.status === selectedStatus;

    return matchesSearch && matchesCourse && matchesDate && matchesStatus;
  });

  const hasActiveFilters = Boolean(
    searchQuery || selectedCourse || selectedDate || selectedStatus
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCourse('');
    setSelectedDate('');
    setSelectedStatus('');
  };

  // Build initial draft map for the chosen markDate
  const openMarkAttendance = () => {
    const initialDraft = {};
    for (const student of students) {
      const existing = attendanceRecords.find(
        (record) => record.studentId === student.id && record.date === markDate
      );
      initialDraft[student.id] = existing ? existing.status : 'Present';
    }
    setDraftStatuses(initialDraft);
    setShowMarkPanel(true);
  };

  const handleMarkDateChange = (newDate) => {
    setMarkDate(newDate);
    const nextDraft = {};
    for (const student of students) {
      const existing = attendanceRecords.find(
        (record) => record.studentId === student.id && record.date === newDate
      );
      nextDraft[student.id] = existing ? existing.status : 'Present';
    }
    setDraftStatuses(nextDraft);
  };

  const handleSaveAttendance = (event) => {
    event.preventDefault();
    if (!markDate || students.length === 0) return;

    const entries = students.map((student) => ({
      studentId: student.id,
      studentName: student.name,
      course: student.course,
      status: draftStatuses[student.id] || 'Present',
      initials: student.initials,
      avatarStyle: student.avatarStyle,
    }));

    markAttendanceForDate(markDate, entries);
    setSelectedDate(markDate);
    setShowMarkPanel(false);
    setSuccessMessage(
      `Attendance saved for ${entries.length} students on ${formatDisplayDate(markDate)}.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Attendance"
          subtitle="Track and manage daily student attendance."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Main Attendance Management Content */}
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto"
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

          {/* Page Header */}
          <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                Attendance Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Track and manage daily student attendance.
              </p>
            </div>

            <button
              type="button"
              onClick={() => (showMarkPanel ? setShowMarkPanel(false) : openMarkAttendance())}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdOutlineEventAvailable className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>{showMarkPanel ? 'Close Attendance Form' : 'Mark Attendance'}</span>
            </button>
          </section>

          {/* Four Compact Statistics Cards */}
          <section
            aria-label="Daily attendance statistics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg"
          >
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.label}
                  className="bg-surface border border-border rounded-md shadow-sm px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-text-secondary">
                      {card.label}
                    </span>
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {card.value}
                    </span>
                  </div>
                  <div
                    className={`w-10 h-10 rounded border border-border flex items-center justify-center shrink-0 ${card.boxClass}`}
                    aria-hidden="true"
                  >
                    <Icon className={`text-[20px] ${card.iconClass}`} />
                  </div>
                </article>
              );
            })}
          </section>

          {/* Mark Attendance Form Card (Opened via Mark Attendance button) */}
          {showMarkPanel && (
            <form
              onSubmit={handleSaveAttendance}
              className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg flex flex-col gap-gutter-lg"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pb-gutter-md border-b border-border">
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-title text-title-md text-on-surface">
                    Mark Daily Attendance
                  </h2>
                  <p className="font-body text-body-sm text-text-secondary">
                    Select a date and mark Present, Absent, or Late for each student.
                  </p>
                </div>

                <label className="flex items-center gap-gutter-sm">
                  <span className="font-label text-label-sm text-on-surface">Date:</span>
                  <input
                    type="date"
                    value={markDate}
                    onChange={(event) => handleMarkDateChange(event.target.value)}
                    required
                    className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>
              </div>

              {students.length === 0 ? (
                <p className="font-body text-body-sm text-text-secondary">
                  No students available in Student Context to mark attendance.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-off-white border-b border-border">
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary">
                          Student
                        </th>
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary">
                          Student ID
                        </th>
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary">
                          Course
                        </th>
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary text-right">
                          Attendance Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {students.map((student) => (
                        <tr key={student.id}>
                          <td className="px-gutter-md py-3 font-label text-label-md text-on-surface">
                            {student.name}
                          </td>
                          <td className="px-gutter-md py-3 font-body text-body-sm text-text-secondary tabular-nums">
                            {student.id}
                          </td>
                          <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface">
                            {student.course}
                          </td>
                          <td className="px-gutter-md py-3 text-right">
                            <select
                              aria-label={`Attendance status for ${student.name}`}
                              value={draftStatuses[student.id] || 'Present'}
                              onChange={(event) =>
                                setDraftStatuses((prev) => ({
                                  ...prev,
                                  [student.id]: event.target.value,
                                }))
                              }
                              className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                            >
                              <option value="Present">Present</option>
                              <option value="Absent">Absent</option>
                              <option value="Late">Late</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowMarkPanel(false)}
                  className="px-gutter-md py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={students.length === 0}
                  className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover disabled:opacity-50"
                >
                  <MdCheck className="text-muted-gold text-[18px]" aria-hidden="true" />
                  <span>Save Attendance</span>
                </button>
              </div>
            </form>
          )}

          {/* Search and Filters Toolbar */}
          <section
            aria-label="Search and filter attendance"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col lg:flex-row lg:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by student name or ID</span>
                <MdSearch
                  aria-hidden="true"
                  className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by student name or ID..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by course</span>
                  <select
                    value={selectedCourse}
                    onChange={(event) => setSelectedCourse(event.target.value)}
                    className="w-full sm:w-44 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">All Courses</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Data Analytics">Data Analytics</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </label>

                <label className="flex items-center">
                  <span className="sr-only">Filter by status</span>
                  <select
                    value={selectedStatus}
                    onChange={(event) => setSelectedStatus(event.target.value)}
                    className="w-full sm:w-36 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">All Status</option>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Late">Late</option>
                  </select>
                </label>

                <label className="flex items-center">
                  <span className="sr-only">Filter by attendance date</span>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="w-full sm:w-40 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleClearFilters}
                  disabled={!hasActiveFilters}
                  className="px-3.5 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-sm transition-colors duration-state-change ease-state-change hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </section>

          {/* Attendance Data Table & Pagination */}
          <section
            aria-label="Daily attendance records"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-off-white border-b border-border">
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Student
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Student ID
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Date
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Status
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-gutter-md py-8 text-center">
                        <div className="flex flex-col items-center gap-gutter-sm">
                          <p className="font-body text-body-sm text-text-secondary">
                            No attendance records found for the selected filters.
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              onClick={handleClearFilters}
                              className="font-label text-label-sm text-on-surface underline hover:text-muted-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
                            >
                              Clear Filters
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => {
                      const rowKey = `${record.studentId}-${record.date}`;
                      const isEditing = editingKey === rowKey;

                      return (
                        <tr
                          key={rowKey}
                          className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                        >
                          <td className="px-gutter-md py-3.5">
                            <div className="flex items-center gap-gutter-sm">
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${record.avatarStyle}`}
                                aria-hidden="true"
                              >
                                {record.initials}
                              </span>
                              <span className="font-label text-label-md text-on-surface">
                                {record.studentName}
                              </span>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                            {record.studentId}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface">
                            {record.course}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                            {formatDisplayDate(record.date)}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            {isEditing ? (
                              <select
                                aria-label={`Update status for ${record.studentName}`}
                                value={record.status}
                                onChange={(event) => {
                                  updateAttendanceStatus(
                                    record.studentId,
                                    record.date,
                                    event.target.value
                                  );
                                  setEditingKey('');
                                  setSuccessMessage(
                                    `Updated ${record.studentName}'s attendance on ${formatDisplayDate(record.date)} to ${event.target.value}.`
                                  );
                                }}
                                className="px-2.5 py-1 rounded border border-focus-ring bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:ring-1 focus:ring-focus-ring"
                              >
                                <option value="Present">Present</option>
                                <option value="Absent">Absent</option>
                                <option value="Late">Late</option>
                              </select>
                            ) : (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                                  STATUS_BADGE_CLASSES[record.status]
                                }`}
                              >
                                {record.status}
                              </span>
                            )}
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setEditingKey(isEditing ? '' : rowKey)}
                              aria-label={`Edit attendance for ${record.studentName}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                            >
                              <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md px-gutter-lg py-gutter-md border-t border-border bg-surface">
              <p className="font-body text-body-sm text-text-secondary tabular-nums">
                {filteredRecords.length === 0
                  ? `Showing 0 of ${attendanceRecords.length} records.`
                  : `Showing 1–${filteredRecords.length} of ${attendanceRecords.length} records.`}
              </p>

              <nav aria-label="Pagination" className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  disabled
                  className="px-3 py-1.5 rounded border border-border bg-off-white text-text-secondary font-label text-label-sm disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                <button
                  type="button"
                  aria-current="page"
                  className="w-8 h-8 rounded bg-primary text-on-primary font-label text-label-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  1
                </button>

                <button
                  type="button"
                  disabled
                  className="px-3 py-1.5 rounded border border-border bg-off-white text-text-secondary font-label text-label-sm disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </footer>
          </section>
        </motion.main>
      </div>
    </div>
  );
}

export default AttendanceManagement;
