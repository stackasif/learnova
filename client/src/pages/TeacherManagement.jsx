import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdAdd,
  MdOutlinePerson,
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
import { useTeachers } from '../context/teacherContext';

/**
 * TeacherManagement Page
 * Displays teacher records from TeacherContext (synced with localStorage),
 * with search, department/status filters, edit navigation, and delete confirmation.
 */
function TeacherManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState(null);
  const [localMessage, setLocalMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const { teachers, deleteTeacher } = useTeachers();

  const successMessage = localMessage || location.state?.successMessage || '';
  const activeCount = teachers.filter((teacher) => teacher.status === 'Active').length;
  const inactiveCount = teachers.filter((teacher) => teacher.status === 'Inactive').length;

  const summaryCards = [
    {
      label: 'Total Teachers',
      value: String(teachers.length),
      icon: MdOutlinePerson,
    },
    {
      label: 'Active Teachers',
      value: String(activeCount),
      icon: MdOutlineCheckCircle,
    },
    {
      label: 'Inactive Teachers',
      value: String(inactiveCount),
      icon: MdOutlinePauseCircle,
    },
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTeachers = teachers.filter((teacher) => {
    const matchesSearch =
      !normalizedQuery ||
      teacher.name.toLowerCase().includes(normalizedQuery) ||
      teacher.id.toLowerCase().includes(normalizedQuery) ||
      teacher.email.toLowerCase().includes(normalizedQuery);

    const matchesDepartment =
      !selectedDepartment || teacher.department === selectedDepartment;
    const matchesStatus = !selectedStatus || teacher.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const hasActiveFilters = Boolean(searchQuery || selectedDepartment || selectedStatus);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('');
    setSelectedStatus('');
  };

  const dismissNotification = () => {
    setLocalMessage('');
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  };

  const handleConfirmDelete = () => {
    if (!teacherToDelete) return;
    deleteTeacher(teacherToDelete.id);
    setLocalMessage(
      `Teacher "${teacherToDelete.name}" (${teacherToDelete.id}) deleted successfully.`
    );
    setTeacherToDelete(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Teachers"
          subtitle="Manage and organize all teaching staff in one place."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Main Teacher Management Content */}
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
                Teacher Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Manage and organize all teaching staff in one place.
              </p>
            </div>

            <Link
              to="/teachers/add"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdAdd className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>Add New Teacher</span>
            </Link>
          </section>

          {/* Three Compact Statistics Cards */}
          <section
            aria-label="Teacher summary statistics"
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
            aria-label="Search and filter teachers"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by teacher name, ID, or email</span>
                <MdSearch
                  aria-hidden="true"
                  className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by teacher name, ID, or email..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by department</span>
                  <select
                    value={selectedDepartment}
                    onChange={(event) => setSelectedDepartment(event.target.value)}
                    className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">All Departments</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Physics">Physics</option>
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

          {/* Teachers Data Table & Pagination */}
          <section
            aria-label="Teachers directory"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-off-white border-b border-border">
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Teacher
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Teacher ID
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Department
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Email
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Joining Date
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
                  {filteredTeachers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-gutter-md py-8 text-center">
                        <div className="flex flex-col items-center gap-gutter-sm">
                          <p className="font-body text-body-sm text-text-secondary">
                            {hasActiveFilters
                              ? 'No teachers match your current search or filter criteria.'
                              : 'No teacher records found.'}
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
                    filteredTeachers.map((teacher) => (
                      <tr
                        key={teacher.id}
                        className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                      >
                        <td className="px-gutter-md py-3.5">
                          <div className="flex items-center gap-gutter-sm">
                            <span
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${teacher.avatarStyle}`}
                              aria-hidden="true"
                            >
                              {teacher.initials}
                            </span>
                            <span className="font-label text-label-md text-on-surface">
                              {teacher.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                          {teacher.id}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface">
                          {teacher.department}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary">
                          {teacher.email}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                          {teacher.date}
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              teacher.status === 'Active'
                                ? 'bg-success-surface text-on-success-surface'
                                : 'bg-surface-muted text-text-secondary'
                            }`}
                          >
                            {teacher.status}
                          </span>
                        </td>
                        <td className="px-gutter-md py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-gutter-xs">
                            <Link
                              to={`/teachers/edit/${teacher.id}`}
                              aria-label={`Edit ${teacher.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                            >
                              <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setTeacherToDelete(teacher)}
                              aria-label={`Delete ${teacher.name}`}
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
                {filteredTeachers.length === 0
                  ? `Showing 0 of ${teachers.length} teachers.`
                  : `Showing 1–${filteredTeachers.length} of ${teachers.length} teachers.`}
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
                  className="w-8 h-8 rounded border border-border bg-surface text-on-surface font-label text-label-sm tabular-nums hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  8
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
      {teacherToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-teacher-title"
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
                  id="delete-teacher-title"
                  className="font-headline text-title-md text-on-surface"
                >
                  Delete Teacher?
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Are you sure you want to delete this teacher? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-sm pt-gutter-md border-t border-border">
              <button
                type="button"
                onClick={() => setTeacherToDelete(null)}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-error text-on-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2"
              >
                Delete Teacher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherManagement;
