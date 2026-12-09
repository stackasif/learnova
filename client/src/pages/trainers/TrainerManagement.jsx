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
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import Pagination from '../../components/common/Pagination';
import { useTrainers } from '../../context/trainerContext';
import { useCourses } from '../../context/courseContext';

const ITEMS_PER_PAGE = 5;

/**
 * TrainerManagement Page
 * Beginner-friendly trainer directory with live Assigned Courses,
 * multi-department badges, search, filters, pagination, and delete modal.
 */
function TrainerManagement() {
  // UI states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trainerToDelete, setTrainerToDelete] = useState(null);
  const [localMessage, setLocalMessage] = useState('');

  // Search, filter, and pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const location = useLocation();
  const navigate = useNavigate();

  // Read live data from TrainerContext and CourseContext
  const { trainers, deleteTrainer } = useTrainers();
  const { courses, departments } = useCourses();

  const successMessage = localMessage || location.state?.successMessage || '';

  // Count Active and Inactive trainers for summary cards
  const activeCount = trainers.filter((trainer) => trainer.status === 'Active').length;
  const inactiveCount = trainers.filter((trainer) => trainer.status === 'Inactive').length;

  const summaryCards = [
    { label: 'Total Trainers', value: String(trainers.length), icon: MdOutlinePerson },
    { label: 'Active Trainers', value: String(activeCount), icon: MdOutlineCheckCircle },
    { label: 'Inactive Trainers', value: String(inactiveCount), icon: MdOutlinePauseCircle },
  ];

  // Filter trainers by search text, department, and status
  const query = searchQuery.trim().toLowerCase();
  const filteredTrainers = trainers.filter((trainer) => {
    const matchesSearch =
      !query ||
      trainer.name.toLowerCase().includes(query) ||
      trainer.id.toLowerCase().includes(query) ||
      trainer.email.toLowerCase().includes(query);

    let trainerDepts = [];
    if (Array.isArray(trainer.departments)) {
      trainerDepts = trainer.departments;
    }
    const matchesDepartment =
      !selectedDepartment || trainerDepts.includes(selectedDepartment);

    const matchesStatus = !selectedStatus || trainer.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Calculate which trainers to show on the current page
  const hasActiveFilters = Boolean(searchQuery || selectedDepartment || selectedStatus);
  const totalPages = Math.max(1, Math.ceil(filteredTrainers.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedTrainers = filteredTrainers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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

  // Delete the selected trainer after confirmation
  function handleConfirmDelete() {
    if (!trainerToDelete) return;
    deleteTrainer(trainerToDelete.id);
    setLocalMessage(
      `Trainer "${trainerToDelete.name}" (${trainerToDelete.id}) deleted successfully.`
    );
    setTrainerToDelete(null);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Trainers"
          subtitle="Manage and organize all institute trainers in one place."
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
                Trainer Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Manage and organize all institute trainers and their assigned courses.
              </p>
            </div>

            <Link
              to="/trainers/add"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdAdd className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>Add New Trainer</span>
            </Link>
          </section>

          {/* 3 Summary Cards */}
          <section
            aria-label="Trainer summary statistics"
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
            aria-label="Search and filter trainers"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by trainer name, ID, or email</span>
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
                  placeholder="Search by trainer name, ID, or email..."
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

          {/* Trainers Table & Pagination */}
          <section
            aria-label="Trainers directory"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-off-white border-b border-border">
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Trainer ID
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Name
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Email
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Phone
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Department(s)
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Assigned Courses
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
                  {paginatedTrainers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-gutter-md py-8 text-center">
                        <div className="flex flex-col items-center gap-gutter-sm">
                          <p className="font-body text-body-sm text-text-secondary">
                            {hasActiveFilters
                              ? 'No trainers match your current search or filter criteria.'
                              : 'No trainer records found.'}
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
                    paginatedTrainers.map((trainer) => {
                      // Find all courses assigned to this trainer
                      const assignedCourses = courses.filter(
                        (course) => course.trainerId === trainer.id
                      );

                      let trainerDepts = [];
                      if (Array.isArray(trainer.departments)) {
                        trainerDepts = trainer.departments;
                      }

                      let statusBadgeClass = 'bg-surface-muted text-text-secondary';
                      if (trainer.status === 'Active') {
                        statusBadgeClass = 'bg-success-surface text-on-success-surface';
                      }

                      return (
                        <tr
                          key={trainer.id}
                          className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                        >
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {trainer.id}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex items-center gap-gutter-sm">
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${trainer.avatarStyle}`}
                                aria-hidden="true"
                              >
                                {trainer.initials}
                              </span>
                              <div className="flex flex-col">
                                <span className="font-label text-label-md text-on-surface whitespace-nowrap">
                                  {trainer.name}
                                </span>
                                {trainer.specialization && (
                                  <span className="font-body text-label-sm text-text-secondary">
                                    {trainer.specialization}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary">
                            {trainer.email}
                          </td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums whitespace-nowrap">
                            {trainer.phone}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex flex-wrap gap-1">
                              {trainerDepts.map((dept) => (
                                <span
                                  key={dept}
                                  className="inline-flex items-center px-2 py-0.5 rounded bg-off-white border border-border font-label text-label-sm text-on-surface whitespace-nowrap"
                                >
                                  {dept}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            {assignedCourses.length === 0 ? (
                              <span className="font-body text-label-sm text-text-muted">
                                No courses assigned
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1 max-w-xs">
                                {assignedCourses.map((course) => (
                                  <span
                                    key={course.id}
                                    className="inline-flex items-center px-2 py-0.5 rounded bg-surface-muted font-label text-label-sm text-on-surface"
                                  >
                                    {course.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass}`}
                            >
                              {trainer.status}
                            </span>
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-gutter-xs">
                              <Link
                                to={`/trainers/edit/${trainer.id}`}
                                aria-label={`Edit ${trainer.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                              >
                                <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setTrainerToDelete(trainer)}
                                aria-label={`Delete ${trainer.name}`}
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
              totalItems={filteredTrainers.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="trainers"
            />
          </section>
        </motion.main>
      </div>

      {/* Delete Confirmation Dialog */}
      {trainerToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-trainer-title"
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
                  id="delete-trainer-title"
                  className="font-headline text-title-md text-on-surface"
                >
                  Delete Trainer?
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Are you sure you want to delete{' '}
                  <span className="font-label text-on-surface">{trainerToDelete.name}</span>?
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-sm pt-gutter-md border-t border-border">
              <button
                type="button"
                onClick={() => setTrainerToDelete(null)}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-error text-on-error font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2"
              >
                Delete Trainer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrainerManagement;
