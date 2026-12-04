import { useState } from 'react';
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
  MdOutlineScience,
  MdOutlineAccountBalance,
  MdOutlineEdit,
  MdOutlineDelete,
} from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

const SUMMARY_CARDS = [
  {
    label: 'Total Courses',
    value: '24',
    icon: MdOutlineMenuBook,
  },
  {
    label: 'Active Courses',
    value: '20',
    icon: MdOutlineCheckCircle,
  },
  {
    label: 'Total Enrolled Students',
    value: '1,250',
    icon: MdOutlineSchool,
  },
];

const COURSES_DATA = [
  {
    name: 'Computer Science',
    id: 'CRS-001',
    category: 'Technology',
    duration: '3 Years',
    enrolled: '320 students',
    status: 'Active',
    icon: MdOutlineComputer,
  },
  {
    name: 'Business Administration',
    id: 'CRS-002',
    category: 'Management',
    duration: '3 Years',
    enrolled: '250 students',
    status: 'Active',
    icon: MdOutlineBusinessCenter,
  },
  {
    name: 'Data Analytics',
    id: 'CRS-003',
    category: 'Technology',
    duration: '2 Years',
    enrolled: '180 students',
    status: 'Active',
    icon: MdOutlineAnalytics,
  },
  {
    name: 'Mathematics',
    id: 'CRS-004',
    category: 'Science',
    duration: '3 Years',
    enrolled: '200 students',
    status: 'Active',
    icon: MdOutlineCalculate,
  },
  {
    name: 'Physics',
    id: 'CRS-005',
    category: 'Science',
    duration: '3 Years',
    enrolled: '150 students',
    status: 'Inactive',
    icon: MdOutlineScience,
  },
  {
    name: 'Commerce',
    id: 'CRS-006',
    category: 'Management',
    duration: '3 Years',
    enrolled: '150 students',
    status: 'Active',
    icon: MdOutlineAccountBalance,
  },
];

/**
 * CourseManagement Page
 * Converted from the Google Stitch Course Management design into React JSX + Tailwind CSS.
 */
function CourseManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Courses"
          subtitle="Manage and organize all academic courses in one place."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Main Course Management Content */}
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto"
        >
          {/* Page Header */}
          <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                Course Management
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Manage and organize all academic courses in one place.
              </p>
            </div>

            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdAdd className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>Add New Course</span>
            </button>
          </section>

          {/* Three Compact Statistics Cards */}
          <section
            aria-label="Course summary statistics"
            className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"
          >
            {SUMMARY_CARDS.map((card) => {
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
            aria-label="Search and filter courses"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by course name or ID</span>
                <MdSearch
                  aria-hidden="true"
                  className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
                />
                <input
                  type="search"
                  placeholder="Search by course name or ID..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by category</span>
                  <select className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring">
                    <option value="">All Categories</option>
                    <option value="technology">Technology</option>
                    <option value="management">Management</option>
                    <option value="science">Science</option>
                  </select>
                </label>

                <label className="flex items-center">
                  <span className="sr-only">Filter by status</span>
                  <select className="w-full sm:w-40 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring">
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
              </div>
            </div>
          </section>

          {/* Courses Data Table & Pagination */}
          <section
            aria-label="Courses directory"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-off-white border-b border-border">
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course Name
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Course ID
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Category
                    </th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary">
                      Duration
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
                  {COURSES_DATA.map((course) => {
                    const CourseIcon = course.icon;
                    return (
                      <tr
                        key={course.id}
                        className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                      >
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
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                          {course.id}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface">
                          {course.category}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                          {course.duration}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface tabular-nums">
                          {course.enrolled}
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              course.status === 'Active'
                                ? 'bg-success-surface text-on-success-surface'
                                : 'bg-surface-muted text-text-secondary'
                            }`}
                          >
                            {course.status}
                          </span>
                        </td>
                        <td className="px-gutter-md py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-gutter-xs">
                            <button
                              type="button"
                              aria-label={`Edit ${course.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                            >
                              <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${course.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-error hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                            >
                              <MdOutlineDelete className="text-[18px]" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md px-gutter-lg py-gutter-md border-t border-border bg-surface">
              <p className="font-body text-body-sm text-text-secondary tabular-nums">
                Showing 1–6 of 24 courses.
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
                <button
                  type="button"
                  className="w-8 h-8 rounded border border-border bg-surface text-on-surface font-label text-label-sm tabular-nums hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  4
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
    </div>
  );
}

export default CourseManagement;
