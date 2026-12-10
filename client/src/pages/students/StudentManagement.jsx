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
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import Pagination from '../../components/common/Pagination';
import { useStudents } from '../../context/studentContext';
import { useCourses } from '../../context/courseContext';
import { useTrainers } from '../../context/trainerContext';
import { getCourseTrainerNames } from '../../utils/courseHelpers';

const ITEMS_PER_PAGE = 5;

/**
 * StudentManagement Page
 * Beginner-friendly student directory with search, filters, pagination, and delete modal.
 */
function StudentManagement() {
  // UI states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [localMessage, setLocalMessage] = useState('');

  // Search, filter, and pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const location = useLocation();
  const navigate = useNavigate();

  // Read live data from Contexts
  const { students, deleteStudent } = useStudents();
  const { courses, departments } = useCourses();
  const { trainers } = useTrainers();

  const successMessage = localMessage || location.state?.successMessage || '';

  // Count Active and Inactive students for summary cards
  const activeCount = students.filter((student) => student.status === 'Active').length;
  const inactiveCount = students.filter((student) => student.status === 'Inactive').length;

  const summaryCards = [
    { label: 'Total Students', value: String(students.length), icon: MdOutlineSchool },
    { label: 'Active Students', value: String(activeCount), icon: MdOutlineCheckCircle },
    { label: 'Inactive Students', value: String(inactiveCount), icon: MdOutlinePauseCircle },
  ];

  // Helper: find course, department, and trainer names for a student
  function getStudentDetails(student) {
    let course = null;
    if (student.courseId) {
      course = courses.find((item) => item.id === student.courseId) || null;
    }

    let courseName = student.legacyCourseName || 'Unassigned';
    let department = 'Pending Review';
    let trainerName = 'Pending Review';

    if (course) {
      courseName = course.name;
      department = course.department;
      const assignedNames = getCourseTrainerNames(course, trainers);
      trainerName = assignedNames.length > 0 ? assignedNames.join(', ') : 'Not Assigned Yet';
    }

    const needsReview = !course || Boolean(student.migrationStatus);
    const reviewLabel = student.migrationStatus || (!course ? 'Needs Review' : null);

    return { courseName, department, trainerName, needsReview, reviewLabel };
  }

  // Filter Course dropdown options by the chosen department
  let courseDropdownList = courses;
  if (selectedDepartment) {
    courseDropdownList = courses.filter(
      (course) => course.department === selectedDepartment
    );
  }

  // Filter students based on search text, department, course, and status
  const query = searchQuery.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    const details = getStudentDetails(student);

    const matchesSearch =
      !query ||
      student.name.toLowerCase().includes(query) ||
      student.id.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query);

    const matchesDepartment =
      !selectedDepartment || details.department === selectedDepartment;
    const matchesCourse = !selectedCourseId || student.courseId === selectedCourseId;
    const matchesStatus = !selectedStatus || student.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesCourse && matchesStatus;
  });

  // Calculate which students to show on the current page
  const hasActiveFilters = Boolean(
    searchQuery || selectedDepartment || selectedCourseId || selectedStatus
  );
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset all filters and go back to page 1
  function handleClearFilters() {
    setSearchQuery('');
    setSelectedDepartment('');
    setSelectedCourseId('');
    setSelectedStatus('');
    setCurrentPage(1);
  }

  // Hide the green notification banner
  function dismissNotification() {
    setLocalMessage('');
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }

  // Delete the selected student after user confirms in the modal
  async function handleConfirmDelete() {
    if (!studentToDelete) return;
    try {
      await deleteStudent(studentToDelete.id);
      setLocalMessage(
        `Student "${studentToDelete.name}" (${studentToDelete.id}) deleted successfully.`
      );
    } catch (error) {
      setLocalMessage(error.message || 'Failed to delete student.');
    } finally {
      setStudentToDelete(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Students"
          subtitle="Manage and organize all student enrollments in one place."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto"
        >
          {/* Success Notification */}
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
                Manage and organize all student enrollments across institute courses.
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

          {/* 3 Summary Cards */}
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

          {/* Search & Filters */}
          <section
            aria-label="Search and filter students"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col lg:flex-row lg:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by name, student ID, or email</span>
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
                  placeholder="Search by name, student ID, or email..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-md shrink-0">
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
                    className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">All Courses</option>
                    {courseDropdownList.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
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
                    className="w-full sm:w-36 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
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

          {/* Students Table & Pagination */}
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
                      Department
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Assigned Trainer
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
                  {paginatedStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-gutter-md py-8 text-center">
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
                    paginatedStudents.map((student) => {
                      const details = getStudentDetails(student);
                      let statusBadgeClass = 'bg-surface-muted text-text-secondary';
                      if (student.status === 'Active') {
                        statusBadgeClass = 'bg-success-surface text-on-success-surface';
                      }

                      return (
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
                              <div className="flex flex-col">
                                <span className="font-label text-label-md text-on-surface whitespace-nowrap">
                                  {student.name}
                                </span>
                                <span className="font-body text-label-sm text-text-secondary">
                                  {student.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {student.id}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                            {details.department === 'Pending Review' ? (
                              <span className="text-text-muted">Pending Review</span>
                            ) : (
                              details.department
                            )}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-body text-body-sm text-on-surface">
                                {details.courseName}
                              </span>
                              {details.needsReview && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-off-white border border-muted-gold font-label text-label-sm text-on-surface whitespace-nowrap">
                                  {details.reviewLabel}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary whitespace-nowrap">
                            {details.trainerName}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {student.date}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass}`}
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
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={safePage}
              totalItems={filteredStudents.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="students"
            />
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
