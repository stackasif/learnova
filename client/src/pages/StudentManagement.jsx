import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdAdd,
  MdOutlineSchool,
  MdOutlineCheckCircle,
  MdOutlinePauseCircle,
  MdSearch,
  MdOutlineEdit,
  MdOutlineDelete,
  MdClose,
  MdOutlineWarningAmber,
} from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useStudents } from '../context/studentContext';

/**
 * StudentManagement Page
 * Displays student records from StudentContext (synced with localStorage).
 */
function StudentManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [localMessage, setLocalMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { students, deleteStudent } = useStudents();

  const successMessage = localMessage || location.state?.successMessage || '';
  const activeCount = students.filter((student) => student.status === 'Active').length;
  const inactiveCount = students.filter((student) => student.status === 'Inactive').length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      !normalizedQuery ||
      student.name.toLowerCase().includes(normalizedQuery) ||
      student.id.toLowerCase().includes(normalizedQuery) ||
      student.email.toLowerCase().includes(normalizedQuery);

    const matchesCourse = !selectedCourse || student.course === selectedCourse;
    const matchesStatus = !selectedStatus || student.status === selectedStatus;

    return matchesSearch && matchesCourse && matchesStatus;
  });

  const hasActiveFilters = Boolean(searchQuery || selectedCourse || selectedStatus);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCourse('');
    setSelectedStatus('');
  };

  const summaryCards = [
    {
      label: 'Total Students',
      value: String(students.length),
      icon: MdOutlineSchool,
    },
    {
      label: 'Active Students',
      value: String(activeCount),
      icon: MdOutlineCheckCircle,
    },
    {
      label: 'Inactive Students',
      value: String(inactiveCount),
      icon: MdOutlinePauseCircle,
    },
  ];

  const dismissNotification = () => {
    setLocalMessage('');
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  };

  const handleConfirmDelete = () => {
    if (!studentToDelete) return;
    deleteStudent(studentToDelete.id);
    setLocalMessage(
      `Student "${studentToDelete.name}" (${studentToDelete.id}) deleted successfully.`
    );
    setStudentToDelete(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Students"
          subtitle="Manage and organize all student records in one place."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Main Student Management Content */}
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
                onClick={dismissNotification}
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
                Student Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Manage and organize all student records in one place.
              </p>
            </div>

            <Link
              to="/students/add"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdAdd className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>Add New Student</span>
            </Link>
          </section>

          {/* Three Compact Statistics Cards */}
          <section
            aria-label="Student summary statistics"
            className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"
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
                    className="w-10 h-10 rounded bg-off-white border border-border flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Icon className="text-muted-gold text-[20px]" />
                  </div>
                </article>
              );
            })}
          </section>

          {/* Search and Filters Toolbar */}
          <section
            aria-label="Search and filter students"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by name, student ID, or email</span>
                <MdSearch
                  aria-hidden="true"
                  className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by name, student ID, or email..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by course</span>
                  <select
                    value={selectedCourse}
                    onChange={(event) => setSelectedCourse(event.target.value)}
                    className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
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
                    className="w-full sm:w-40 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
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

          {/* Students Data Table & Pagination */}
          <section
            aria-label="Students directory"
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
                      Email
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Enrollment Date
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
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-gutter-md py-8 text-center">
                        <div className="flex flex-col items-center gap-gutter-sm">
                          <p className="font-body text-body-sm text-text-secondary">
                            {hasActiveFilters
                              ? 'No students match your current search or filter criteria.'
                              : 'No student records found.'}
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
                    filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                    >
                      <td className="px-gutter-md py-3.5">
                        <div className="flex items-center gap-gutter-sm">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${student.avatarStyle}`}
                            aria-hidden="true"
                          >
                            {student.initials}
                          </span>
                          <span className="font-label text-label-md text-on-surface">
                            {student.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                        {student.id}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface">
                        {student.course}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary">
                        {student.email}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                        {student.date}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            student.status === 'Active'
                              ? 'bg-success-surface text-on-success-surface'
                              : 'bg-surface-muted text-text-secondary'
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-gutter-xs">
                          <Link
                            to={`/students/edit/${student.id}`}
                            aria-label={`Edit ${student.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                          >
                            <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setStudentToDelete(student)}
                            aria-label={`Delete ${student.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-error hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                          >
                            <MdOutlineDelete className="text-[18px]" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md px-gutter-lg py-gutter-md border-t border-border bg-surface">
              <p className="font-body text-body-sm text-text-secondary tabular-nums">
                {filteredStudents.length === 0
                  ? `Showing 0 of ${students.length} students.`
                  : `Showing 1–${filteredStudents.length} of ${students.length} students.`}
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
                  className="w-8 h-8 rounded border border-border bg-surface text-on-surface font-label text-label-sm tabular-nums hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  2
                </button>
                <button
                  type="button"
                  className="w-8 h-8 rounded border border-border bg-surface text-on-surface font-label text-label-sm tabular-nums hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  3
                </button>
                <span className="px-1.5 font-body text-body-sm text-text-secondary" aria-hidden="true">
                  …
                </span>
                <button
                  type="button"
                  className="px-2.5 h-8 rounded border border-border bg-surface text-on-surface font-label text-label-sm tabular-nums hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  209
                </button>

                <button
                  type="button"
                  className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface font-label text-label-sm hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  Next
                </button>
              </nav>
            </footer>
          </section>
        </motion.main>
      </div>

      {/* Delete Confirmation Dialog */}
      {studentToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-student-title"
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
                  id="delete-student-title"
                  className="font-headline text-title-md text-on-surface"
                >
                  Delete Student?
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Are you sure you want to delete this student? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-sm pt-gutter-md border-t border-border">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-error text-on-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2"
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentManagement;
