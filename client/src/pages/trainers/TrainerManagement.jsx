import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MdAdd,
  MdClose,
  MdGridView,
  MdMenuBook,
  MdOutlineCheckCircle,
  MdOutlineDelete,
  MdOutlineEdit,
  MdOutlinePauseCircle,
  MdOutlinePerson,
  MdOutlineWarningAmber,
  MdPersonSearch,
  MdSearch,
  MdTableRows,
  MdVisibility,
} from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import Pagination from '../../components/common/Pagination';
import { useTrainers } from '../../context/trainerContext';
import { useCourses } from '../../context/courseContext';
import { getCourseTrainerIds } from '../../utils/courseHelpers';

// Number of trainers to display per page in Table view
const ITEMS_PER_PAGE = 5;

// Helper function to get a trainer's departments as an array
function getTrainerDepartments(trainer) {
  if (Array.isArray(trainer.departments) && trainer.departments.length > 0) {
    return trainer.departments;
  }
  if (trainer.department) {
    return [trainer.department];
  }
  return [];
}

// Helper function to get all courses assigned to a specific trainer
function getTrainerCourses(trainerId, coursesList) {
  const assigned = [];
  for (let i = 0; i < coursesList.length; i += 1) {
    const trainerIds = getCourseTrainerIds(coursesList[i]);
    if (trainerIds.includes(trainerId)) {
      assigned.push(coursesList[i]);
    }
  }
  return assigned;
}

export default function TrainerManagement() {
  // Mobile sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Search, filter, view mode, and pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer, delete modal, and notification states
  const [drawerTrainer, setDrawerTrainer] = useState(null);
  const [trainerToDelete, setTrainerToDelete] = useState(null);
  const [localMessage, setLocalMessage] = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  // Read live trainers and courses from React Context
  const { trainers, deleteTrainer } = useTrainers();
  const { courses, departments } = useCourses();

  // Show success message from Add/Edit page or local delete action
  const successMessage = localMessage || location.state?.successMessage || '';

  // Count Active and Inactive trainers for KPI cards
  let activeCount = 0;
  let inactiveCount = 0;
  for (let i = 0; i < trainers.length; i += 1) {
    if (trainers[i].status === 'Active') {
      activeCount += 1;
    } else {
      inactiveCount += 1;
    }
  }

  // Filter trainers by search text (name, ID, email, or assigned course), department, and status
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTrainers = [];

  for (let i = 0; i < trainers.length; i += 1) {
    const trainer = trainers[i];
    const trainerDepts = getTrainerDepartments(trainer);
    const assignedCourses = getTrainerCourses(trainer.id, courses);

    // Check if search query matches name, ID, email, or any assigned course name
    let matchesCourse = false;
    for (let j = 0; j < assignedCourses.length; j += 1) {
      if (assignedCourses[j].name.toLowerCase().includes(normalizedQuery)) {
        matchesCourse = true;
        break;
      }
    }

    const matchesSearch =
      !normalizedQuery ||
      trainer.name.toLowerCase().includes(normalizedQuery) ||
      trainer.id.toLowerCase().includes(normalizedQuery) ||
      trainer.email.toLowerCase().includes(normalizedQuery) ||
      matchesCourse;

    if (!matchesSearch) {
      continue;
    }

    // Check department filter
    if (selectedDepartment && !trainerDepts.includes(selectedDepartment)) {
      continue;
    }

    // Check status filter
    if (selectedStatus && trainer.status !== selectedStatus) {
      continue;
    }

    filteredTrainers.push(trainer);
  }

  // Calculate pagination values for Table view
  const totalPages = Math.max(1, Math.ceil(filteredTrainers.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedTrainers = filteredTrainers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset all search and filter controls
  function handleClearFilters() {
    setSearchQuery('');
    setSelectedDepartment('');
    setSelectedStatus('');
    setCurrentPage(1);
  }

  // Dismiss the success banner
  function handleDismissBanner() {
    setLocalMessage('');
    if (location.state?.successMessage) {
      navigate('/trainers', { replace: true, state: {} });
    }
  }

  // Confirm and delete the selected trainer
  async function handleConfirmDelete() {
    if (!trainerToDelete) {
      return;
    }
    try {
      await deleteTrainer(trainerToDelete.id);
      setLocalMessage(
        `Trainer "${trainerToDelete.name}" (${trainerToDelete.id}) deleted successfully.`
      );
    } catch (error) {
      setLocalMessage(error.message || 'Failed to delete trainer.');
    } finally {
      setTrainerToDelete(null);
    }
  }

  // Helper to render up to 2 course pills + "+N more" button
  function renderAssignedCourses(trainer, assignedCourses) {
    if (assignedCourses.length === 0) {
      return (
        <span className="font-body text-body-sm text-text-muted italic">
          No courses assigned
        </span>
      );
    }

    const visibleCourses = assignedCourses.slice(0, 2);
    const remainingCount = assignedCourses.length - visibleCourses.length;

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {visibleCourses.map((course) => (
          <span
            key={course.id}
            title={course.name}
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-muted text-on-surface font-body text-label-sm max-w-[180px] truncate"
          >
            {course.name}
          </span>
        ))}
        {remainingCount > 0 ? (
          <button
            type="button"
            onClick={() => setDrawerTrainer(trainer)}
            title={`View all ${assignedCourses.length} assigned courses`}
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface border border-border text-on-surface hover:bg-primary hover:text-on-primary font-body text-label-sm whitespace-nowrap transition-colors"
          >
            +{remainingCount} more
          </button>
        ) : null}
      </div>
    );
  }

  // Assigned courses for the currently open slide-over drawer
  const drawerCourses = drawerTrainer ? getTrainerCourses(drawerTrainer.id, courses) : [];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          title="Trainers"
          subtitle="Manage and organize all institute trainers in one place."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-page-margin md:p-gutter-lg flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
          {/* Success Notification Banner */}
          {successMessage ? (
            <div
              role="status"
              className="flex items-center justify-between gap-3 bg-success-surface border border-on-success-surface/20 text-on-success-surface rounded-md px-4 py-3"
            >
              <div className="flex items-center gap-2 font-body text-body-sm font-medium">
                <MdOutlineCheckCircle className="w-5 h-5 shrink-0" />
                <span>{successMessage}</span>
              </div>
              <button
                type="button"
                onClick={handleDismissBanner}
                aria-label="Dismiss notification"
                className="p-1 rounded hover:bg-on-success-surface/10"
              >
                <MdClose className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {/* Page Title & Add Button */}
          <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-on-surface">
                Trainer Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Manage and organize all institute trainers and their assigned courses.
              </p>
            </div>

            <Link
              to="/trainers/add"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors whitespace-nowrap"
            >
              <MdAdd className="w-5 h-5" />
              <span>Add New Trainer</span>
            </Link>
          </section>

          {/* KPI Summary Row (3 Cards) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4" aria-label="Trainer statistics">
            <article className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-text-secondary">Total Trainers</span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {trainers.length}
                </span>
              </div>
              <div className="w-10 h-10 rounded bg-muted-gold/15 text-on-surface flex items-center justify-center shrink-0">
                <MdOutlinePerson className="w-5 h-5 text-muted-gold" />
              </div>
            </article>

            <article className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-text-secondary">Active Trainers</span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {activeCount}
                </span>
              </div>
              <div className="w-10 h-10 rounded bg-muted-gold/15 text-on-surface flex items-center justify-center shrink-0">
                <MdOutlineCheckCircle className="w-5 h-5 text-muted-gold" />
              </div>
            </article>

            <article className="bg-surface border border-border rounded-md p-5 flex items-center justify-between shadow-sm">
              <div className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-text-secondary">Inactive Trainers</span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {inactiveCount}
                </span>
              </div>
              <div className="w-10 h-10 rounded bg-muted-gold/15 text-on-surface flex items-center justify-center shrink-0">
                <MdOutlinePauseCircle className="w-5 h-5 text-muted-gold" />
              </div>
            </article>
          </section>

          {/* Search, Filter & View Switcher Bar */}
          <section className="bg-surface border border-border rounded-md p-4 flex flex-col lg:flex-row lg:items-center gap-3 shadow-sm">
            <div className="relative flex-1">
              <MdSearch className="w-5 h-5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by trainer name, ID, email, or course..."
                className="w-full pl-10 pr-3 py-2 rounded bg-off-white border border-border text-on-surface placeholder:text-text-muted font-body text-body-sm focus:bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedDepartment}
                onChange={(e) => {
                  setSelectedDepartment(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by department"
                className="pl-3 pr-8 py-2 rounded bg-surface border border-border text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-focus-ring"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by status"
                className="pl-3 pr-8 py-2 rounded bg-surface border border-border text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-focus-ring"
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <button
                type="button"
                onClick={handleClearFilters}
                className="px-3.5 py-2 rounded bg-surface border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle transition-colors whitespace-nowrap"
              >
                Clear Filters
              </button>

              {/* View Mode Toggle (Table vs Cards) */}
              <div
                className="inline-flex rounded border border-border bg-off-white p-0.5 ml-auto"
                role="group"
                aria-label="View mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-pressed={viewMode === 'table'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors ${
                    viewMode === 'table'
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-text-secondary hover:text-on-surface'
                  }`}
                >
                  <MdTableRows className="w-4 h-4" />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-text-secondary hover:text-on-surface'
                  }`}
                >
                  <MdGridView className="w-4 h-4" />
                  <span>Cards</span>
                </button>
              </div>
            </div>
          </section>

          {/* Table View */}
          {viewMode === 'table' ? (
            <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle">
                      <th className="px-4 py-3.5 font-label text-label-md text-text-secondary whitespace-nowrap">
                        Trainer
                      </th>
                      <th className="px-4 py-3.5 font-label text-label-md text-text-secondary whitespace-nowrap">
                        Contact
                      </th>
                      <th className="px-4 py-3.5 font-label text-label-md text-text-secondary whitespace-nowrap">
                        Department(s)
                      </th>
                      <th className="px-4 py-3.5 font-label text-label-md text-text-secondary whitespace-nowrap">
                        Assigned Courses
                      </th>
                      <th className="px-4 py-3.5 font-label text-label-md text-text-secondary whitespace-nowrap">
                        Status
                      </th>
                      <th className="px-4 py-3.5 font-label text-label-md text-text-secondary text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {paginatedTrainers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-5 py-12 text-center">
                          <div className="flex flex-col items-center gap-2 text-text-muted">
                            <MdPersonSearch className="w-7 h-7" />
                            <p className="font-body text-body-md">
                              No trainers match your current search or filters.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedTrainers.map((trainer) => {
                        const trainerDepts = getTrainerDepartments(trainer);
                        const assignedCourses = getTrainerCourses(trainer.id, courses);
                        const isActive = trainer.status === 'Active';

                        return (
                          <tr
                            key={trainer.id}
                            className="hover:bg-off-white/70 transition-colors"
                          >
                            {/* Trainer Avatar + Name + ID */}
                            <td className="px-4 py-4 align-middle max-w-[230px]">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm shrink-0">
                                  {trainer.initials}
                                </div>
                                <div className="flex flex-col min-w-0">
                                  <span className="font-title text-title-md text-on-surface truncate">
                                    {trainer.name}
                                  </span>
                                  <span className="font-mono text-label-sm text-text-muted tabular-nums">
                                    {trainer.id}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Email + Phone */}
                            <td className="px-4 py-4 align-middle">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-body text-body-sm text-on-surface">
                                  {trainer.email}
                                </span>
                                <span className="font-body text-body-sm text-text-muted tabular-nums">
                                  {trainer.phone}
                                </span>
                              </div>
                            </td>

                            {/* Department(s) */}
                            <td className="px-4 py-4 align-middle">
                              <div className="flex flex-wrap gap-1.5">
                                {trainerDepts.map((dept) => (
                                  <span
                                    key={dept}
                                    className="inline-flex items-center px-2.5 py-1 rounded bg-off-white border border-border text-on-surface font-body text-label-sm whitespace-nowrap"
                                  >
                                    {dept}
                                  </span>
                                ))}
                              </div>
                            </td>

                            {/* Assigned Courses (Max 2 + "+N more" Drawer Trigger) */}
                            <td className="px-4 py-4 align-middle max-w-[250px]">
                              {renderAssignedCourses(trainer, assignedCourses)}
                            </td>

                            {/* Status Pill */}
                            <td className="px-4 py-4 align-middle">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${
                                  isActive
                                    ? 'bg-success-surface text-on-success-surface'
                                    : 'bg-surface-subtle border border-border text-text-secondary'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isActive ? 'bg-on-success-surface' : 'bg-text-muted'
                                  }`}
                                />
                                <span>{trainer.status}</span>
                              </span>
                            </td>

                            {/* Action Buttons (View Courses, Edit, Delete) */}
                            <td className="px-4 py-4 align-middle text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDrawerTrainer(trainer)}
                                  aria-label={`View all courses for ${trainer.name}`}
                                  title={`View all courses (${assignedCourses.length})`}
                                  className="w-8 h-8 rounded inline-flex items-center justify-center text-text-secondary hover:bg-surface-muted hover:text-on-surface transition-colors"
                                >
                                  <MdVisibility className="w-4 h-4" />
                                </button>
                                <Link
                                  to={`/trainers/edit/${trainer.id}`}
                                  aria-label={`Edit ${trainer.name}`}
                                  title="Edit trainer"
                                  className="w-8 h-8 rounded inline-flex items-center justify-center text-text-secondary hover:bg-surface-muted hover:text-on-surface transition-colors"
                                >
                                  <MdOutlineEdit className="w-4 h-4" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setTrainerToDelete(trainer)}
                                  aria-label={`Delete ${trainer.name}`}
                                  title="Delete trainer"
                                  className="w-8 h-8 rounded inline-flex items-center justify-center text-text-secondary hover:bg-error/10 hover:text-error transition-colors"
                                >
                                  <MdOutlineDelete className="w-4 h-4" />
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
          ) : (
            /* Card Grid View */
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
              {filteredTrainers.length === 0 ? (
                <div className="col-span-full bg-surface border border-border rounded-md p-8 text-center font-body text-body-md text-text-muted">
                  No trainers match your current search or filters.
                </div>
              ) : (
                filteredTrainers.map((trainer) => {
                  const trainerDepts = getTrainerDepartments(trainer);
                  const assignedCourses = getTrainerCourses(trainer.id, courses);
                  const isActive = trainer.status === 'Active';

                  return (
                    <article
                      key={trainer.id}
                      className="h-full bg-surface border border-border rounded-md p-5 flex flex-col justify-between gap-4 shadow-sm"
                    >
                      <div className="flex flex-col gap-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                              {trainer.initials}
                            </div>
                            <div className="flex flex-col">
                              <h3 className="font-title text-title-md text-on-surface">
                                {trainer.name}
                              </h3>
                              <span className="font-mono text-label-sm text-text-muted tabular-nums">
                                {trainer.id}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
                              isActive
                                ? 'bg-success-surface text-on-success-surface'
                                : 'bg-surface-subtle border border-border text-text-secondary'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? 'bg-on-success-surface' : 'bg-text-muted'
                              }`}
                            />
                            <span>{trainer.status}</span>
                          </span>
                        </div>

                        {trainer.specialization ? (
                          <p className="font-body text-body-sm text-text-secondary">
                            {trainer.specialization}
                          </p>
                        ) : null}

                        <div className="flex flex-col gap-0.5 text-body-sm text-text-secondary">
                          <span>{trainer.email}</span>
                          <span className="tabular-nums">{trainer.phone}</span>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <span className="font-label text-label-sm text-text-muted">
                            Assigned Courses ({assignedCourses.length})
                          </span>
                          {renderAssignedCourses(trainer, assignedCourses)}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {trainerDepts.map((dept) => (
                            <span
                              key={dept}
                              className="px-2 py-0.5 rounded bg-off-white border border-border font-body text-label-sm text-on-surface"
                            >
                              {dept}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setDrawerTrainer(trainer)}
                            className="font-label text-label-sm text-primary hover:underline px-2 py-1"
                          >
                            View all
                          </button>
                          <Link
                            to={`/trainers/edit/${trainer.id}`}
                            aria-label={`Edit ${trainer.name}`}
                            className="w-7 h-7 rounded inline-flex items-center justify-center text-text-secondary hover:bg-surface-muted hover:text-on-surface"
                          >
                            <MdOutlineEdit className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setTrainerToDelete(trainer)}
                            aria-label={`Delete ${trainer.name}`}
                            className="w-7 h-7 rounded inline-flex items-center justify-center text-text-secondary hover:bg-error/10 hover:text-error"
                          >
                            <MdOutlineDelete className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          )}
        </main>
      </div>

      {/* Slide-Over Drawer: All Assigned Courses for a Trainer */}
      {drawerTrainer ? (
        <>
          <div
            className="fixed inset-0 z-40 bg-dark-navy/40"
            onClick={() => setDrawerTrainer(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-trainer-name"
            className="fixed top-0 right-0 z-50 w-full max-w-md h-full bg-surface border-l border-border p-6 flex flex-col justify-between gap-6 shadow-xl overflow-y-auto"
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                    {drawerTrainer.initials}
                  </div>
                  <div className="flex flex-col">
                    <h2 id="drawer-trainer-name" className="font-headline text-title-md text-on-surface">
                      {drawerTrainer.name}
                    </h2>
                    <span className="font-mono text-label-sm text-text-muted">
                      {drawerTrainer.id}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerTrainer(null)}
                  aria-label="Close course details"
                  className="w-8 h-8 rounded inline-flex items-center justify-center text-text-secondary hover:bg-surface-subtle hover:text-on-surface"
                >
                  <MdClose className="w-5 h-5" />
                </button>
              </div>

              {drawerTrainer.specialization ? (
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-text-muted">Specialization</span>
                  <p className="font-body text-body-sm text-on-surface">
                    {drawerTrainer.specialization}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-text-muted">
                    Assigned Courses
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-muted text-on-surface font-label text-label-sm tabular-nums">
                    {drawerCourses.length} {drawerCourses.length === 1 ? 'course' : 'courses'}
                  </span>
                </div>

                {drawerCourses.length === 0 ? (
                  <p className="font-body text-body-sm text-text-muted py-4 text-center border border-dashed border-border rounded">
                    No courses currently assigned to this trainer.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {drawerCourses.map((course, idx) => (
                      <li
                        key={course.id}
                        className="px-3.5 py-2.5 rounded bg-off-white border border-border flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MdMenuBook className="w-4 h-4 text-text-secondary shrink-0" />
                          <span className="font-body text-body-sm text-on-surface truncate">
                            {course.name}
                          </span>
                        </div>
                        <span className="font-mono text-label-sm text-text-muted tabular-nums shrink-0">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-end gap-2">
              <Link
                to={`/trainers/edit/${drawerTrainer.id}`}
                className="px-4 py-2 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle"
              >
                Edit Trainer
              </Link>
              <button
                type="button"
                onClick={() => setDrawerTrainer(null)}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
              >
                Close
              </button>
            </div>
          </aside>
        </>
      ) : null}

      {/* Delete Confirmation Modal */}
      {trainerToDelete ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-trainer-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-navy/50 p-4"
        >
          <div className="w-full max-w-md bg-surface border border-border rounded-md p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-error/10 text-error flex items-center justify-center shrink-0">
                <MdOutlineWarningAmber className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 id="delete-trainer-title" className="font-headline text-title-md text-on-surface">
                  Delete Trainer?
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Are you sure you want to delete{' '}
                  <strong className="text-on-surface">{trainerToDelete.name}</strong>? This action
                  cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setTrainerToDelete(null)}
                className="px-4 py-2 rounded border border-border text-on-surface font-label text-label-md hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                Delete Trainer
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
