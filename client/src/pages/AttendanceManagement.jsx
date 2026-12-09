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
import Pagination from '../components/Pagination';
import { useAttendance } from '../context/attendanceContext';
import { useStudents } from '../context/studentContext';
import { useCourses } from '../context/courseContext';
import { useTrainers } from '../context/trainerContext';

const ITEMS_PER_PAGE = 5;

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
 * Captures immutable historical snapshots (student, course, department, trainer)
 * when marking attendance, prevents duplicate studentId+date records, and supports
 * Department, Course, Trainer, Status, Date, and Search filters.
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
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedTrainerId, setSelectedTrainerId] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-12-07');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { attendanceRecords, markAttendanceForDate, updateAttendanceStatus } = useAttendance();
  const { students } = useStudents();
  const { courses, departments } = useCourses();
  const { trainers } = useTrainers();

  // Resolve current enrollment snapshot for a student when marking attendance
  const getStudentSnapshot = (student) => {
    const course = student.courseId
      ? courses.find((c) => c.id === student.courseId) || null
      : null;
    const trainer =
      course && course.trainerId
        ? trainers.find((t) => t.id === course.trainerId) || null
        : null;

    return {
      courseId: course ? course.id : null,
      courseName: course ? course.name : student.legacyCourseName || 'Unassigned',
      department: course ? course.department : 'Unassigned',
      trainerId: trainer ? trainer.id : null,
      trainerName: !course
        ? 'Not Assigned Yet'
        : trainer
          ? trainer.name
          : 'Not Assigned Yet',
    };
  };

  // Summary cards calculated dynamically from AttendanceContext for the active date (or all records)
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

  const filterCourseOptions = selectedDepartment
    ? courses.filter((course) => course.department === selectedDepartment)
    : courses;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRecords = attendanceRecords.filter((record) => {
    const matchesSearch =
      !normalizedQuery ||
      record.studentName.toLowerCase().includes(normalizedQuery) ||
      record.studentId.toLowerCase().includes(normalizedQuery);

    const matchesDepartment =
      !selectedDepartment || record.department === selectedDepartment;
    const matchesCourse = !selectedCourseId || record.courseId === selectedCourseId;
    const matchesTrainer =
      !selectedTrainerId ||
      (selectedTrainerId === 'unassigned'
        ? !record.trainerId
        : record.trainerId === selectedTrainerId);
    const matchesDate = !selectedDate || record.date === selectedDate;
    const matchesStatus = !selectedStatus || record.status === selectedStatus;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesCourse &&
      matchesTrainer &&
      matchesDate &&
      matchesStatus
    );
  });

  const hasActiveFilters = Boolean(
    searchQuery ||
      selectedDepartment ||
      selectedCourseId ||
      selectedTrainerId ||
      selectedDate ||
      selectedStatus
  );
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRecords = filteredRecords.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('');
    setSelectedCourseId('');
    setSelectedTrainerId('');
    setSelectedDate('');
    setSelectedStatus('');
    setCurrentPage(1);
  };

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

    const entries = students.map((student) => {
      const snapshot = getStudentSnapshot(student);
      return {
        studentId: student.id,
        studentName: student.name,
        courseId: snapshot.courseId,
        courseName: snapshot.courseName,
        department: snapshot.department,
        trainerId: snapshot.trainerId,
        trainerName: snapshot.trainerName,
        status: draftStatuses[student.id] || 'Present',
        initials: student.initials,
        avatarStyle: student.avatarStyle,
      };
    });

    markAttendanceForDate(markDate, entries);
    setSelectedDate(markDate);
    setCurrentPage(1);
    setShowMarkPanel(false);
    setSuccessMessage(
      `Attendance saved for ${entries.length} students on ${formatDisplayDate(markDate)}.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Attendance"
          subtitle="Track and manage daily student attendance across courses and trainers."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto"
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

          {/* Page Header */}
          <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                Attendance Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Track daily attendance with preserved course and trainer history.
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

          {/* Mark Attendance Form Card */}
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
                    Select a date and mark Present, Absent, or Late for each enrolled student.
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
                          Department
                        </th>
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary">
                          Course
                        </th>
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary">
                          Assigned Trainer
                        </th>
                        <th scope="col" className="px-gutter-md py-2.5 font-label text-label-sm text-text-secondary text-right">
                          Attendance Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {students.map((student) => {
                        const snapshot = getStudentSnapshot(student);
                        return (
                          <tr key={student.id}>
                            <td className="px-gutter-md py-3 font-label text-label-md text-on-surface whitespace-nowrap">
                              {student.name}
                            </td>
                            <td className="px-gutter-md py-3 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                              {student.id}
                            </td>
                            <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface whitespace-nowrap">
                              {snapshot.department}
                            </td>
                            <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface">
                              {snapshot.courseName}
                            </td>
                            <td className="px-gutter-md py-3 font-body text-body-sm text-text-secondary whitespace-nowrap">
                              {snapshot.trainerName}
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
                        );
                      })}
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
            <div className="flex flex-col gap-gutter-md">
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
                    onChange={(event) => {
                      setSearchQuery(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search by student name or ID..."
                    className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm shrink-0">
                  <label className="flex items-center">
                    <span className="sr-only">Filter by department</span>
                    <select
                      value={selectedDepartment}
                      onChange={(event) => {
                        setSelectedDepartment(event.target.value);
                        setSelectedCourseId('');
                        setCurrentPage(1);
                      }}
                      className="w-full sm:w-44 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                    >
                      <option value="">All Departments</option>
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center">
                    <span className="sr-only">Filter by course</span>
                    <select
                      value={selectedCourseId}
                      onChange={(event) => {
                        setSelectedCourseId(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full sm:w-44 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                    >
                      <option value="">All Courses</option>
                      {filterCourseOptions.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center">
                    <span className="sr-only">Filter by trainer</span>
                    <select
                      value={selectedTrainerId}
                      onChange={(event) => {
                        setSelectedTrainerId(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full sm:w-44 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                    >
                      <option value="">All Trainers</option>
                      {trainers.map((trainer) => (
                        <option key={trainer.id} value={trainer.id}>
                          {trainer.name}
                        </option>
                      ))}
                      <option value="unassigned">Not Assigned Yet</option>
                    </select>
                  </label>

                  <label className="flex items-center">
                    <span className="sr-only">Filter by status</span>
                    <select
                      value={selectedStatus}
                      onChange={(event) => {
                        setSelectedStatus(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full sm:w-32 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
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
                      onChange={(event) => {
                        setSelectedDate(event.target.value);
                        setCurrentPage(1);
                      }}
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
                      Department
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Assigned Trainer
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
                  {paginatedRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-gutter-md py-8 text-center">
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
                    paginatedRecords.map((record) => {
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
                              <span className="font-label text-label-md text-on-surface whitespace-nowrap">
                                {record.studentName}
                              </span>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {record.studentId}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                            {record.department || 'Unassigned'}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface">
                            {record.courseName || record.course || 'Unassigned'}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary whitespace-nowrap">
                            {record.trainerName || 'Not Assigned Yet'}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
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

            <Pagination
              currentPage={safePage}
              totalItems={filteredRecords.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="records"
            />
          </section>
        </motion.main>
      </div>
    </div>
  );
}

export default AttendanceManagement;
