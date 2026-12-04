import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdAdd,
  MdOutlineSchool,
  MdOutlineCheckCircle,
  MdOutlinePauseCircle,
  MdSearch,
  MdOutlineEdit,
  MdOutlineDelete,
} from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

const SUMMARY_CARDS = [
  {
    label: 'Total Students',
    value: '1,250',
    icon: MdOutlineSchool,
  },
  {
    label: 'Active Students',
    value: '1,180',
    icon: MdOutlineCheckCircle,
  },
  {
    label: 'Inactive Students',
    value: '70',
    icon: MdOutlinePauseCircle,
  },
];

const STUDENTS_DATA = [
  {
    initials: 'AM',
    name: 'Aarav Mehta',
    id: 'LRN-2026-001',
    course: 'Computer Science',
    email: 'aarav.mehta@learnova.edu',
    date: 'Jan 15, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'PS',
    name: 'Priya Sharma',
    id: 'LRN-2026-002',
    course: 'Business Administration',
    email: 'priya.sharma@learnova.edu',
    date: 'Feb 03, 2026',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'RV',
    name: 'Rahul Verma',
    id: 'LRN-2026-003',
    course: 'Data Analytics',
    email: 'rahul.verma@learnova.edu',
    date: 'Feb 18, 2026',
    status: 'Inactive',
    avatarStyle: 'bg-muted-gold text-on-muted-gold',
  },
  {
    initials: 'AS',
    name: 'Ananya Singh',
    id: 'LRN-2026-004',
    course: 'Computer Science',
    email: 'ananya.singh@learnova.edu',
    date: 'Mar 10, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'RG',
    name: 'Rohan Gupta',
    id: 'LRN-2026-005',
    course: 'Mathematics',
    email: 'rohan.gupta@learnova.edu',
    date: 'Apr 04, 2026',
    status: 'Inactive',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'SP',
    name: 'Sneha Patel',
    id: 'LRN-2026-006',
    course: 'Business Administration',
    email: 'sneha.patel@learnova.edu',
    date: 'May 22, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
];

/**
 * StudentManagement Page
 * Converted from the Google Stitch Student Management design into React JSX + Tailwind CSS.
 */
function StudentManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
            aria-label="Search and filter students"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by name or student ID</span>
                <MdSearch
                  aria-hidden="true"
                  className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
                />
                <input
                  type="search"
                  placeholder="Search by name or student ID..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by course</span>
                  <select className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring">
                    <option value="">All Courses</option>
                    <option value="cs">Computer Science</option>
                    <option value="ba">Business Administration</option>
                    <option value="da">Data Analytics</option>
                    <option value="math">Mathematics</option>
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
                  {STUDENTS_DATA.map((student) => (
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
                          <button
                            type="button"
                            aria-label={`Edit ${student.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                          >
                            <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${student.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-error hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                          >
                            <MdOutlineDelete className="text-[18px]" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md px-gutter-lg py-gutter-md border-t border-border bg-surface">
              <p className="font-body text-body-sm text-text-secondary tabular-nums">
                Showing 1–6 of 1,250 students.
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
    </div>
  );
}

export default StudentManagement;
