import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdAdd,
  MdOutlineMenuBook,
  MdOutlineCheckCircle,
  MdOutlineSchool,
  MdSearch,
  MdOutlineComputer,
  MdOutlineBusinessCenter,
  MdOutlineAnalytics,
  MdOutlineCalculate,
  MdOutlineEdit,
  MdOutlineDelete,
  MdClose,
  MdOutlineWarningAmber,
} from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import Pagination from '../../components/common/Pagination';
import { useCourses } from '../../context/courseContext';
import { useStudents } from '../../context/studentContext';
import { useTrainers } from '../../context/trainerContext';
import { getCourseTrainerNames } from '../../utils/courseHelpers';

const ITEMS_PER_PAGE = 5;

const ICON_MAP = {
  computer: MdOutlineComputer,
  business: MdOutlineBusinessCenter,
  analytics: MdOutlineAnalytics,
  calculate: MdOutlineCalculate,
  book: MdOutlineMenuBook,
};

/**
 * CourseManagement Page
 * Beginner-friendly course directory with live trainer names, live student counts,
 * search, filters, pagination, and safe course deletion.
 */
function CourseManagement() {
  // UI states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [localMessage, setLocalMessage] = useState('');

  // Search, filter, and pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const location = useLocation();
  const navigate = useNavigate();

  // Read live data from Contexts
  const { courses, departments, deleteCourse } = useCourses();
  const { students, markStudentsCourseRemoved } = useStudents();
  const { trainers } = useTrainers();

  const successMessage = localMessage || location.state?.successMessage || '';
  const activeCount = courses.filter((course) => course.status === 'Active').length;

  // Helper: count how many students are enrolled in a course
  function getCourseEnrolledCount(courseId) {
    return students.filter((student) => student.courseId === courseId).length;
  }

  // Helper: find all trainer names assigned to a course
  function getAssignedTrainerText(course) {
    const names = getCourseTrainerNames(course, trainers);
    if (names.length === 0) {
      return null;
    }
    return names.join(', ');
  }

  // Calculate total enrolled students across all courses
  let totalEnrolled = 0;
  for (let i = 0; i < courses.length; i += 1) {
    totalEnrolled += getCourseEnrolledCount(courses[i].id);
  }

  const summaryCards = [
    { label: 'Total Courses', value: String(courses.length), icon: MdOutlineMenuBook },
    { label: 'Active Courses', value: String(activeCount), icon: MdOutlineCheckCircle },
    {
      label: 'Total Enrolled Students',
      value: totalEnrolled.toLocaleString('en-US'),
      icon: MdOutlineSchool,
    },
  ];

  // Filter courses by search text, department, and status
  const query = searchQuery.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      !query ||
      course.name.toLowerCase().includes(query) ||
      course.code.toLowerCase().includes(query) ||
      course.id.toLowerCase().includes(query);

    const matchesDepartment =
      !selectedDepartment || course.department === selectedDepartment;
    const matchesStatus = !selectedStatus || course.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Calculate which courses to show on the current page
  const hasActiveFilters = Boolean(searchQuery || selectedDepartment || selectedStatus);
  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedCourses = filteredCourses.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset all filters and go back to page 1
  function handleClearFilters() {
    setSearchQuery('');
    setSelectedDepartment('');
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

  let enrolledInCourseToDelete = 0;
  if (courseToDelete) {
    enrolledInCourseToDelete = getCourseEnrolledCount(courseToDelete.id);
  }

  // Safely delete the course while preserving enrolled students and attendance history
  async function handleConfirmDelete() {
    if (!courseToDelete) return;

    try {
      await deleteCourse(courseToDelete.id);

      if (enrolledInCourseToDelete > 0) {
        markStudentsCourseRemoved(courseToDelete.id, courseToDelete.name);
        setLocalMessage(
          `Course "${courseToDelete.name}" (${courseToDelete.id}) deleted. ${enrolledInCourseToDelete} enrolled student(s) preserved and marked for review.`
        );
      } else {
        setLocalMessage(
          `Course "${courseToDelete.name}" (${courseToDelete.id}) deleted successfully.`
        );
      }
    } catch (error) {
      setLocalMessage(error.message || 'Failed to delete course.');
    } finally {
      setCourseToDelete(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Courses"
          subtitle="Manage and organize all training institute courses in one place."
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
                Course Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Manage and organize all institute courses across departments.
              </p>
            </div>

            <Link
              to="/courses/add"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdAdd className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>Add New Course</span>
            </Link>
          </section>

          {/* 3 Summary Cards */}
          <section
            aria-label="Course summary statistics"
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
            aria-label="Search and filter courses"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by course name or code</span>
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
                  placeholder="Search by course name or code..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by department</span>
                  <select
                    value={selectedDepartment}
                    onChange={(event) => {
                      setSelectedDepartment(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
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
                  <span className="sr-only">Filter by status</span>
                  <select
                    value={selectedStatus}
                    onChange={(event) => {
                      setSelectedStatus(event.target.value);
                      setCurrentPage(1);
                    }}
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

          {/* Courses Table & Pagination */}
          <section
            aria-label="Courses directory"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-off-white border-b border-border">
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course ID
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course Code
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course Name
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Department
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Assigned Trainer
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Duration
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Fee
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Enrolled Students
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
                  {paginatedCourses.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-gutter-md py-8 text-center">
                        <div className="flex flex-col items-center gap-gutter-sm">
                          <p className="font-body text-body-sm text-text-secondary">
                            {hasActiveFilters
                              ? 'No courses match your current search or filter criteria.'
                              : 'No course records found.'}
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
                    paginatedCourses.map((course) => {
                      const CourseIcon = ICON_MAP[course.iconKey] || MdOutlineMenuBook;
                      const liveEnrolled = getCourseEnrolledCount(course.id);
                      const trainerName = getAssignedTrainerText(course);

                      let studentWord = 'students';
                      if (liveEnrolled === 1) {
                        studentWord = 'student';
                      }

                      let statusBadgeClass = 'bg-surface-muted text-text-secondary';
                      if (course.status === 'Active') {
                        statusBadgeClass = 'bg-success-surface text-on-success-surface';
                      }

                      return (
                        <tr
                          key={course.id}
                          className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                        >
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {course.id}
                          </td>
                          <td className="px-gutter-md py-3.5 font-label text-label-sm text-on-surface tabular-nums whitespace-nowrap">
                            {course.code}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex items-center gap-gutter-sm">
                              <span
                                className="w-8 h-8 rounded bg-off-white border border-border flex items-center justify-center shrink-0"
                                aria-hidden="true"
                              >
                                <CourseIcon className="text-muted-gold text-[18px]" />
                              </span>
                              <span className="font-label text-label-md text-on-surface">
                                {course.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                            {course.department}
                          </td>
                          <td className="px-gutter-md py-3.5 whitespace-nowrap">
                            {trainerName ? (
                              <span className="font-body text-body-sm text-on-surface">
                                {trainerName}
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-off-white border border-muted-gold font-label text-label-sm text-on-surface">
                                Not Assigned Yet
                              </span>
                            )}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {course.duration}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface tabular-nums whitespace-nowrap">
                            ₹{Number(course.fee || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface tabular-nums whitespace-nowrap">
                            {liveEnrolled} {studentWord}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass}`}
                            >
                              {course.status}
                            </span>
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-gutter-xs">
                              <Link
                                to={`/courses/edit/${course.id}`}
                                aria-label={`Edit ${course.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                              >
                                <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setCourseToDelete(course)}
                                aria-label={`Delete ${course.name}`}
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
              totalItems={filteredCourses.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="courses"
            />
          </section>
        </motion.main>
      </div>

      {/* Safe Course Deletion Confirmation Dialog */}
      {courseToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-course-title"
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
                  id="delete-course-title"
                  className="font-headline text-title-md text-on-surface"
                >
                  Delete Course?
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Are you sure you want to delete{' '}
                  <span className="font-label text-on-surface">{courseToDelete.name}</span>?
                </p>
                {enrolledInCourseToDelete > 0 && (
                  <p className="font-body text-body-sm text-on-surface bg-off-white border border-muted-gold rounded p-2.5 mt-1">
                    <strong>{enrolledInCourseToDelete}</strong>{' '}
                    {enrolledInCourseToDelete === 1 ? 'student is' : 'students are'} currently
                    enrolled in this course. Their student records and attendance history will{' '}
                    <strong>not</strong> be deleted — they will be preserved and marked as{' '}
                    <strong>Course Removed</strong> for review.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-sm pt-gutter-md border-t border-border">
              <button
                type="button"
                onClick={() => setCourseToDelete(null)}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-error text-on-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2"
              >
                Delete Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseManagement;
