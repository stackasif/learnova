import { useState } from 'react';
import {
  MdCalendarToday,
  MdCancel,
  MdCheckCircle,
  MdEdit,
  MdEventAvailable,
  MdFilterListOff,
  MdSchedule,
  MdSearch,
} from 'react-icons/md';
import Pagination from '../../components/common/Pagination';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import { useAttendance } from '../../context/attendanceContext';
import { useCourses } from '../../context/courseContext';
import { useStudents } from '../../context/studentContext';
import { useTrainers } from '../../context/trainerContext';
import { getCourseTrainerIds, getCourseTrainerNames } from '../../utils/courseHelpers';

// Number of attendance rows to show per page
const ITEMS_PER_PAGE = 5;

// Helper function to get badge colors for each attendance status
function getStatusBadgeClass(status) {
  if (status === 'Present') {
    return 'bg-success-surface text-on-success-surface';
  }
  if (status === 'Absent') {
    return 'bg-off-white border border-error text-error';
  }
  return 'bg-off-white border border-muted-gold text-on-surface';
}

// Helper function to format YYYY-MM-DD date into readable text (e.g. "Dec 07, 2026")
function formatDisplayDate(isoDate) {
  if (!isoDate) {
    return '—';
  }
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export default function AttendanceManagement() {
  // Read attendance, student, course, and trainer data from React Context
  const { attendanceRecords, markAttendanceForDate, updateAttendanceStatus } = useAttendance();
  const { students } = useStudents();
  const { courses, departments } = useCourses();
  const { trainers } = useTrainers();

  // Sidebar open/close state for mobile screens
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [selectedCourseId, setSelectedCourseId] = useState('All Courses');
  const [selectedTrainerId, setSelectedTrainerId] = useState('All Trainers');
  const [selectedStatus, setSelectedStatus] = useState('All Status');
  const [selectedDate, setSelectedDate] = useState('2026-12-07');
  const [currentPage, setCurrentPage] = useState(1);

  // State for the "Mark Attendance" panel
  const [showMarkPanel, setShowMarkPanel] = useState(false);
  const [markDate, setMarkDate] = useState('2026-12-07');
  const [draftStatuses, setDraftStatuses] = useState({});

  // State for inline editing of an existing attendance row
  const [editingKey, setEditingKey] = useState(null);
  const [editingStatus, setEditingStatus] = useState('Present');

  // State for showing a success message after saving
  const [successMessage, setSuccessMessage] = useState('');

  // Helper function to get a student's current course, department, and trainer info
  function getStudentSnapshot(student) {
    // Find the student's course
    let matchedCourse = null;
    for (let i = 0; i < courses.length; i += 1) {
      if (courses[i].id === student.courseId) {
        matchedCourse = courses[i];
        break;
      }
    }

    // Find the trainers assigned to that course
    const assignedTrainerIds = getCourseTrainerIds(matchedCourse);
    const assignedTrainerNames = getCourseTrainerNames(matchedCourse, trainers);

    // Determine course name, department, and trainer name
    let courseName = 'Unassigned';
    if (matchedCourse) {
      courseName = matchedCourse.name;
    } else if (student.legacyCourseName) {
      courseName = student.legacyCourseName;
    }

    let department = 'Unassigned';
    if (matchedCourse) {
      department = matchedCourse.department;
    }

    const trainerId = assignedTrainerIds[0] || null;
    const trainerName =
      assignedTrainerNames.length > 0 ? assignedTrainerNames.join(', ') : 'Not Assigned Yet';

    return {
      courseId: student.courseId || null,
      courseName,
      department,
      trainerId,
      trainerName,
    };
  }

  // Build courses list for the Course filter dropdown (filtered by selected department)
  const availableCourses = [];
  for (let i = 0; i < courses.length; i += 1) {
    if (
      selectedDepartment === 'All Departments' ||
      courses[i].department === selectedDepartment
    ) {
      availableCourses.push(courses[i]);
    }
  }

  // Calculate summary card numbers (for the selected date, or all records if date is cleared)
  const summarySource = [];
  for (let i = 0; i < attendanceRecords.length; i += 1) {
    if (!selectedDate || attendanceRecords[i].date === selectedDate) {
      summarySource.push(attendanceRecords[i]);
    }
  }

  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  for (let i = 0; i < summarySource.length; i += 1) {
    if (summarySource[i].status === 'Present') {
      presentCount += 1;
    } else if (summarySource[i].status === 'Absent') {
      absentCount += 1;
    } else if (summarySource[i].status === 'Late') {
      lateCount += 1;
    }
  }

  // Filter attendance records based on search, department, course, trainer, status, and date
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredRecords = [];

  for (let i = 0; i < attendanceRecords.length; i += 1) {
    const record = attendanceRecords[i];

    // Check search text (student name or student ID)
    const nameMatch = (record.studentName || '').toLowerCase().includes(normalizedSearch);
    const idMatch = (record.studentId || '').toLowerCase().includes(normalizedSearch);
    if (normalizedSearch && !nameMatch && !idMatch) {
      continue;
    }

    // Check department filter
    if (selectedDepartment !== 'All Departments' && record.department !== selectedDepartment) {
      continue;
    }

    // Check course filter
    if (selectedCourseId !== 'All Courses' && record.courseId !== selectedCourseId) {
      continue;
    }

    // Check trainer filter
    if (selectedTrainerId === 'unassigned') {
      if (record.trainerId) {
        continue;
      }
    } else if (selectedTrainerId !== 'All Trainers' && record.trainerId !== selectedTrainerId) {
      continue;
    }

    // Check status filter
    if (selectedStatus !== 'All Status' && record.status !== selectedStatus) {
      continue;
    }

    // Check date filter
    if (selectedDate && record.date !== selectedDate) {
      continue;
    }

    filteredRecords.push(record);
  }

  // Sort filtered records so newest dates appear first
  filteredRecords.sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return (a.studentName || '').localeCompare(b.studentName || '');
  });

  // Calculate pagination values
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedRecords = filteredRecords.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Load existing statuses for a given date into the Mark Attendance form
  function loadDraftForDate(dateValue) {
    const initialDraft = {};
    for (let i = 0; i < students.length; i += 1) {
      const student = students[i];
      let existingStatus = 'Present';

      // Look for an already saved attendance record for this student and date
      for (let j = 0; j < attendanceRecords.length; j += 1) {
        if (
          attendanceRecords[j].studentId === student.id &&
          attendanceRecords[j].date === dateValue
        ) {
          existingStatus = attendanceRecords[j].status;
          break;
        }
      }

      initialDraft[student.id] = existingStatus;
    }
    setDraftStatuses(initialDraft);
  }

  // Open the Mark Attendance panel
  function openMarkAttendance() {
    const targetDate = selectedDate || '2026-12-07';
    setMarkDate(targetDate);
    loadDraftForDate(targetDate);
    setShowMarkPanel(true);
  }

  // Change the date inside the Mark Attendance panel
  function handleMarkDateChange(newDate) {
    setMarkDate(newDate);
    loadDraftForDate(newDate);
  }

  // Save all students' attendance for markDate via backend API
  async function handleSaveAttendance(event) {
    event.preventDefault();
    if (!markDate) {
      return;
    }

    const entries = [];
    for (let i = 0; i < students.length; i += 1) {
      const student = students[i];
      const snapshot = getStudentSnapshot(student);
      entries.push({
        studentId: student.id,
        studentName: student.name,
        courseId: snapshot.courseId,
        courseName: snapshot.courseName,
        department: snapshot.department,
        trainerId: snapshot.trainerId,
        trainerName: snapshot.trainerName,
        status: draftStatuses[student.id] || 'Present',
      });
    }

    try {
      await markAttendanceForDate(markDate, entries);
      setSelectedDate(markDate);
      setShowMarkPanel(false);
      setCurrentPage(1);
      setSuccessMessage(`Attendance saved for ${formatDisplayDate(markDate)}.`);
    } catch (error) {
      setSuccessMessage(error.message || 'Failed to save attendance.');
    }
  }

  // Start editing a single attendance record inline
  function handleStartEdit(record) {
    setEditingKey(`${record.studentId}-${record.date}`);
    setEditingStatus(record.status);
  }

  // Save the edited status for a single attendance record via backend API
  async function handleSaveInlineEdit(record) {
    try {
      await updateAttendanceStatus(record.studentId, record.date, editingStatus, record._id);
      setEditingKey(null);
      setSuccessMessage(`Updated attendance for ${record.studentName} (${formatDisplayDate(record.date)}).`);
    } catch (error) {
      setSuccessMessage(error.message || 'Failed to update attendance.');
    }
  }

  // Reset all search and filter controls
  function handleClearFilters() {
    setSearchQuery('');
    setSelectedDepartment('All Departments');
    setSelectedCourseId('All Courses');
    setSelectedTrainerId('All Trainers');
    setSelectedStatus('All Status');
    setSelectedDate('');
    setCurrentPage(1);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          title="Attendance Management"
          subtitle="Track daily batch attendance, filter by course or trainer, and preserve historical records"
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
          {/* Success Notification Banner */}
          {successMessage ? (
            <div className="bg-success-surface text-on-success-surface border border-on-success-surface/20 rounded-md px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-body-sm font-medium">
                <MdCheckCircle className="w-5 h-5 shrink-0" />
                <span>{successMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMessage('')}
                className="text-label-sm font-medium hover:underline"
              >
                Dismiss
              </button>
            </div>
          ) : null}

          {/* Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-label-sm text-text-muted">
                  {selectedDate ? 'Marked Records' : 'Total Records'}
                </p>
                <p className="text-headline-md text-on-surface mt-1">{summarySource.length}</p>
              </div>
              <div className="w-11 h-11 rounded-md bg-surface-muted flex items-center justify-center text-primary">
                <MdEventAvailable className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-label-sm text-text-muted">Present</p>
                <p className="text-headline-md text-on-success-surface mt-1">{presentCount}</p>
              </div>
              <div className="w-11 h-11 rounded-md bg-success-surface flex items-center justify-center text-on-success-surface">
                <MdCheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-label-sm text-text-muted">Absent</p>
                <p className="text-headline-md text-error mt-1">{absentCount}</p>
              </div>
              <div className="w-11 h-11 rounded-md bg-off-white border border-error/20 flex items-center justify-center text-error">
                <MdCancel className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-label-sm text-text-muted">Late</p>
                <p className="text-headline-md text-on-surface mt-1">{lateCount}</p>
              </div>
              <div className="w-11 h-11 rounded-md bg-off-white border border-muted-gold/40 flex items-center justify-center text-muted-gold">
                <MdSchedule className="w-6 h-6" />
              </div>
            </div>
          </section>

          {/* Mark Attendance Panel (Shown when user clicks "Mark Attendance") */}
          {showMarkPanel ? (
            <section className="bg-surface border border-border rounded-md shadow-sm p-5 md:p-6">
              <form onSubmit={handleSaveAttendance} className="flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <h2 className="text-title-md text-on-surface">Mark Daily Attendance</h2>
                    <p className="text-body-sm text-text-muted">
                      Each record saves a snapshot of the student&apos;s current course and trainer.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label htmlFor="mark-date" className="text-label-md text-text-secondary">
                      Date:
                    </label>
                    <input
                      id="mark-date"
                      type="date"
                      value={markDate}
                      onChange={(e) => handleMarkDateChange(e.target.value)}
                      required
                      className="rounded border border-border px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                    />
                  </div>
                </div>

                {students.length === 0 ? (
                  <p className="text-body-sm text-text-muted py-4 text-center">
                    No students found. Add students first to mark attendance.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border bg-surface-subtle text-label-sm text-text-secondary">
                          <th className="py-3 px-4 font-semibold">Student</th>
                          <th className="py-3 px-4 font-semibold">Course &amp; Department</th>
                          <th className="py-3 px-4 font-semibold">Trainer</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border text-body-sm">
                        {students.map((student) => {
                          const snapshot = getStudentSnapshot(student);
                          const currentDraft = draftStatuses[student.id] || 'Present';

                          return (
                            <tr key={student.id} className="hover:bg-off-white/60">
                              <td className="py-3 px-4">
                                <div className="font-medium text-on-surface">{student.name}</div>
                                <div className="text-label-sm text-text-muted">{student.id}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="text-on-surface">{snapshot.courseName}</div>
                                <div className="text-label-sm text-text-muted">{snapshot.department}</div>
                              </td>
                              <td className="py-3 px-4 text-text-secondary">{snapshot.trainerName}</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  {['Present', 'Absent', 'Late'].map((option) => {
                                    const isSelected = currentDraft === option;
                                    let buttonClass = 'bg-surface border-border text-text-secondary hover:bg-surface-subtle';
                                    if (isSelected && option === 'Present') {
                                      buttonClass = 'bg-success-surface border-on-success-surface text-on-success-surface font-semibold';
                                    } else if (isSelected && option === 'Absent') {
                                      buttonClass = 'bg-off-white border-error text-error font-semibold';
                                    } else if (isSelected && option === 'Late') {
                                      buttonClass = 'bg-off-white border-muted-gold text-on-surface font-semibold';
                                    }

                                    return (
                                      <button
                                        key={option}
                                        type="button"
                                        onClick={() =>
                                          setDraftStatuses((prev) => ({
                                            ...prev,
                                            [student.id]: option,
                                          }))
                                        }
                                        className={`px-3 py-1 rounded border text-label-sm transition-colors ${buttonClass}`}
                                      >
                                        {option}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowMarkPanel(false)}
                    className="px-4 py-2 rounded border border-border text-label-md text-text-secondary hover:bg-surface-subtle"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={students.length === 0}
                    className="px-5 py-2 rounded bg-primary text-on-primary text-label-md hover:bg-primary-hover disabled:opacity-50"
                  >
                    Save Attendance
                  </button>
                </div>
              </form>
            </section>
          ) : null}

          {/* Search, Filters & Attendance Records Table */}
          <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden">
            {/* Toolbar Header */}
            <div className="p-5 border-b border-border flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-title-md text-on-surface">Attendance Records</h2>
                  <p className="text-body-sm text-text-muted">
                    Showing {filteredRecords.length} of {attendanceRecords.length} saved records
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openMarkAttendance}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-label-md hover:bg-primary-hover transition-colors"
                >
                  <MdCalendarToday className="w-4 h-4" />
                  <span>Mark Attendance</span>
                </button>
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                {/* Search Input */}
                <div className="relative lg:col-span-2">
                  <MdSearch className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search by student name or ID..."
                    className="w-full pl-9 pr-3 py-2 rounded border border-border text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                  />
                </div>

                {/* Department Filter */}
                <select
                  value={selectedDepartment}
                  onChange={(e) => {
                    setSelectedDepartment(e.target.value);
                    setSelectedCourseId('All Courses');
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by Department"
                  className="rounded border border-border px-3 py-2 text-body-sm text-on-surface bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                >
                  <option value="All Departments">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                {/* Course Filter */}
                <select
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by Course"
                  className="rounded border border-border px-3 py-2 text-body-sm text-on-surface bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                >
                  <option value="All Courses">All Courses</option>
                  {availableCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>

                {/* Trainer Filter */}
                <select
                  value={selectedTrainerId}
                  onChange={(e) => {
                    setSelectedTrainerId(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by Trainer"
                  className="rounded border border-border px-3 py-2 text-body-sm text-on-surface bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                >
                  <option value="All Trainers">All Trainers</option>
                  {trainers.map((trainer) => (
                    <option key={trainer.id} value={trainer.id}>
                      {trainer.name}
                    </option>
                  ))}
                  <option value="unassigned">Not Assigned Yet</option>
                </select>

                {/* Status & Date Filter Row */}
                <div className="flex gap-2">
                  <select
                    value={selectedStatus}
                    onChange={(e) => {
                      setSelectedStatus(e.target.value);
                      setCurrentPage(1);
                    }}
                    aria-label="Filter by Status"
                    className="w-full rounded border border-border px-2.5 py-2 text-body-sm text-on-surface bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                  >
                    <option value="All Status">All Status</option>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Late">Late</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="filter-date" className="text-label-sm text-text-secondary">
                    Date:
                  </label>
                  <input
                    id="filter-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="rounded border border-border px-3 py-1.5 text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 text-label-sm text-text-secondary hover:text-on-surface px-3 py-1.5 rounded border border-border hover:bg-surface-subtle transition-colors"
                >
                  <MdFilterListOff className="w-4 h-4" />
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>

            {/* Attendance Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle text-label-sm text-text-secondary">
                    <th className="py-3.5 px-5 font-semibold">Student</th>
                    <th className="py-3.5 px-5 font-semibold">Course &amp; Department</th>
                    <th className="py-3.5 px-5 font-semibold">Trainer</th>
                    <th className="py-3.5 px-5 font-semibold">Date</th>
                    <th className="py-3.5 px-5 font-semibold">Status</th>
                    <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-body-sm">
                  {paginatedRecords.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-10 px-5 text-center text-text-muted">
                        No attendance records match your current filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedRecords.map((record) => {
                      const rowKey = `${record.studentId}-${record.date}`;
                      const isEditing = editingKey === rowKey;

                      return (
                        <tr key={rowKey} className="hover:bg-off-white/60 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="font-medium text-on-surface">{record.studentName}</div>
                            <div className="text-label-sm text-text-muted">{record.studentId}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="text-on-surface">{record.courseName || '—'}</div>
                            <div className="text-label-sm text-text-muted">
                              {record.department || '—'}
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-text-secondary">
                            {record.trainerName || 'Not Assigned Yet'}
                          </td>
                          <td className="py-3.5 px-5 text-text-secondary whitespace-nowrap">
                            {formatDisplayDate(record.date)}
                          </td>
                          <td className="py-3.5 px-5">
                            {isEditing ? (
                              <select
                                value={editingStatus}
                                onChange={(e) => setEditingStatus(e.target.value)}
                                aria-label={`Edit status for ${record.studentName}`}
                                className="rounded border border-border px-2.5 py-1 text-body-sm text-on-surface bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
                              >
                                <option value="Present">Present</option>
                                <option value="Absent">Absent</option>
                                <option value="Late">Late</option>
                              </select>
                            ) : (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm ${getStatusBadgeClass(
                                  record.status
                                )}`}
                              >
                                {record.status}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            {isEditing ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSaveInlineEdit(record)}
                                  className="px-3 py-1 rounded bg-primary text-on-primary text-label-sm hover:bg-primary-hover"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingKey(null)}
                                  className="px-3 py-1 rounded border border-border text-label-sm text-text-secondary hover:bg-surface-subtle"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(record)}
                                title="Edit Status"
                                className="inline-flex items-center gap-1 text-label-sm text-primary hover:text-primary-hover p-1.5 rounded hover:bg-surface-muted transition-colors"
                              >
                                <MdEdit className="w-4 h-4" />
                                <span>Edit</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <Pagination
              currentPage={safeCurrentPage}
              totalItems={filteredRecords.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="records"
            />
          </section>
        </main>
      </div>
    </div>
  );
}
