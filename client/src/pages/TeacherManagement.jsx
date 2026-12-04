import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MdAdd,
  MdOutlinePerson,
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
    label: 'Total Teachers',
    value: '48',
    icon: MdOutlinePerson,
  },
  {
    label: 'Active Teachers',
    value: '42',
    icon: MdOutlineCheckCircle,
  },
  {
    label: 'Inactive Teachers',
    value: '6',
    icon: MdOutlinePauseCircle,
  },
];

const TEACHERS_DATA = [
  {
    initials: 'AS',
    name: 'Amit Sharma',
    id: 'TCH-001',
    department: 'Computer Science',
    email: 'amit.sharma@learnova.edu',
    date: 'Aug 12, 2022',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'NV',
    name: 'Neha Verma',
    id: 'TCH-002',
    department: 'Mathematics',
    email: 'neha.verma@learnova.edu',
    date: 'Jan 19, 2023',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'RS',
    name: 'Rahul Singh',
    id: 'TCH-003',
    department: 'Commerce',
    email: 'rahul.singh@learnova.edu',
    date: 'Jun 05, 2023',
    status: 'Inactive',
    avatarStyle: 'bg-muted-gold text-on-muted-gold',
  },
  {
    initials: 'PG',
    name: 'Priya Gupta',
    id: 'TCH-004',
    department: 'Physics',
    email: 'priya.gupta@learnova.edu',
    date: 'Nov 14, 2023',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'AK',
    name: 'Ankit Kumar',
    id: 'TCH-005',
    department: 'Computer Science',
    email: 'ankit.kumar@learnova.edu',
    date: 'Mar 02, 2024',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'SP',
    name: 'Sneha Patel',
    id: 'TCH-006',
    department: 'Mathematics',
    email: 'sneha.patel@learnova.edu',
    date: 'Sep 21, 2024',
    status: 'Inactive',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
];

/**
 * TeacherManagement Page
 * Converted from the Google Stitch Teacher Management design into React JSX + Tailwind CSS.
 */
function TeacherManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 shrink-0"
            >
              <MdAdd className="text-muted-gold text-[20px]" aria-hidden="true" />
              <span>Add New Teacher</span>
            </button>
          </section>

          {/* Three Compact Statistics Cards */}
          <section
            aria-label="Teacher summary statistics"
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
            aria-label="Search and filter teachers"
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-md"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-gutter-md">
              <label className="relative flex items-center flex-1">
                <span className="sr-only">Search by teacher name or ID</span>
                <MdSearch
                  aria-hidden="true"
                  className="text-text-muted absolute left-3 pointer-events-none text-[18px]"
                />
                <input
                  type="search"
                  placeholder="Search by teacher name or ID..."
                  className="w-full pl-9 pr-3.5 py-2 rounded border border-border bg-off-white text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:bg-surface focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <label className="flex items-center">
                  <span className="sr-only">Filter by department</span>
                  <select className="w-full sm:w-48 px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring">
                    <option value="">All Departments</option>
                    <option value="cs">Computer Science</option>
                    <option value="math">Mathematics</option>
                    <option value="commerce">Commerce</option>
                    <option value="physics">Physics</option>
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
                  {TEACHERS_DATA.map((teacher) => (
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
                          <button
                            type="button"
                            aria-label={`Edit ${teacher.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-text-secondary hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                          >
                            <MdOutlineEdit className="text-[18px]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${teacher.name}`}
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
                Showing 1–6 of 48 teachers.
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
    </div>
  );
}

export default TeacherManagement;
