import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdOutlineSchool,
  MdOutlinePerson,
  MdOutlineMenuBook,
  MdOutlineEventAvailable,
} from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

const STAT_CARDS = [
  {
    label: 'Total Students',
    value: '1,250',
    icon: MdOutlineSchool,
    footerPrefix: '+12%',
    footerText: 'from last month',
  },
  {
    label: 'Total Teachers',
    value: '48',
    icon: MdOutlinePerson,
    footerText: 'Active teaching staff',
  },
  {
    label: 'Total Courses',
    value: '24',
    icon: MdOutlineMenuBook,
    footerText: 'Available courses',
  },
  {
    label: "Today's Attendance",
    value: '92%',
    icon: MdOutlineEventAvailable,
    footerText: 'Attendance overview',
  },
];

const RECENT_STUDENTS = [
  {
    initials: 'AM',
    name: 'Aarav Mehta',
    id: 'LRN-2026-0412',
    course: 'Computer Science',
    date: 'Jun 14, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'CL',
    name: 'Clara Lindqvist',
    id: 'LRN-2026-0411',
    course: 'Data Analytics',
    date: 'Jun 12, 2026',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'MO',
    name: 'Marcus Okafor',
    id: 'LRN-2026-0409',
    course: 'Business Administration',
    date: 'Jun 10, 2026',
    status: 'Pending',
    avatarStyle: 'bg-muted-gold text-on-muted-gold',
  },
  {
    initials: 'SR',
    name: 'Sofia Reyes',
    id: 'LRN-2026-0405',
    course: 'Applied Mathematics',
    date: 'Jun 08, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'DK',
    name: 'Daniel Kim',
    id: 'LRN-2026-0402',
    course: 'Mechanical Engineering',
    date: 'Jun 05, 2026',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
];

/**
 * AdminDashboard Page
 * Converted from the Google Stitch Admin Dashboard design into React JSX + Tailwind CSS.
 */
function AdminDashboard() {
  // Controls mobile/tablet slide-over sidebar visibility
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Dashboard"
          subtitle="Welcome back, Admin! Here's what's happening at Learnova today."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Spacious Main Dashboard Area */}
        <main className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
          {/* 4 Statistics Cards in One Row */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            aria-label="Key institutional metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg"
          >
            {STAT_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.label}
                  className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-text-secondary">
                        {card.label}
                      </span>
                      <span className="font-headline text-[24px] leading-tight font-semibold text-on-surface tabular-nums">
                        {card.value}
                      </span>
                    </div>
                    <div
                      className="w-10 h-10 rounded bg-off-white border border-border flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <Icon className="text-muted-gold text-[22px]" />
                    </div>
                  </div>
                  <p className="font-body text-body-sm text-text-secondary pt-gutter-sm border-t border-border">
                    {card.footerPrefix && (
                      <span className="font-label text-on-surface mr-1">
                        {card.footerPrefix}
                      </span>
                    )}
                    {card.footerText}
                  </p>
                </article>
              );
            })}
          </motion.section>

          {/* Analytics Section: Student Enrollment & Attendance Overview */}
          <section
            aria-label="Analytics overview"
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            {/* Left: Student Enrollment Bar Chart */}
            <article className="lg:col-span-7 bg-surface border border-border rounded-md shadow-sm p-gutter-lg flex flex-col gap-gutter-lg">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <h2 className="font-title text-title-md text-on-surface">
                    Student Enrollment
                  </h2>
                  <p className="font-body text-body-sm text-text-secondary">
                    Monthly new admissions (January – June)
                  </p>
                </div>
                <span className="font-label text-label-sm text-on-surface bg-off-white border border-border px-2.5 py-1 rounded">
                  2026 Academic Term
                </span>
              </header>

              <div className="w-full">
                <svg
                  viewBox="0 0 560 220"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Monthly student enrollment bar chart from January to June"
                >
                  {/* Horizontal Grid Lines & Y-Axis Labels */}
                  <line x1="48" y1="24" x2="540" y2="24" stroke="#E0E2E8" strokeWidth="1" />
                  <text
                    x="38"
                    y="28"
                    textAnchor="end"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    300
                  </text>

                  <line x1="48" y1="74" x2="540" y2="74" stroke="#E0E2E8" strokeWidth="1" />
                  <text
                    x="38"
                    y="78"
                    textAnchor="end"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    200
                  </text>

                  <line x1="48" y1="124" x2="540" y2="124" stroke="#E0E2E8" strokeWidth="1" />
                  <text
                    x="38"
                    y="128"
                    textAnchor="end"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    100
                  </text>

                  <line x1="48" y1="174" x2="540" y2="174" stroke="#C4C7CC" strokeWidth="1" />
                  <text
                    x="38"
                    y="178"
                    textAnchor="end"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    0
                  </text>

                  {/* January: 165 */}
                  <rect x="74" y="91.5" width="42" height="82.5" rx="6" fill="#10202d" />
                  <text
                    x="95"
                    y="198"
                    textAnchor="middle"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    January
                  </text>

                  {/* February: 190 */}
                  <rect x="154" y="79" width="42" height="95" rx="6" fill="#10202d" />
                  <text
                    x="175"
                    y="198"
                    textAnchor="middle"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    February
                  </text>

                  {/* March: 180 */}
                  <rect x="234" y="84" width="42" height="90" rx="6" fill="#10202d" />
                  <text
                    x="255"
                    y="198"
                    textAnchor="middle"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    March
                  </text>

                  {/* April: 225 */}
                  <rect x="314" y="61.5" width="42" height="112.5" rx="6" fill="#10202d" />
                  <text
                    x="335"
                    y="198"
                    textAnchor="middle"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    April
                  </text>

                  {/* May: 245 */}
                  <rect x="394" y="51.5" width="42" height="122.5" rx="6" fill="#10202d" />
                  <text
                    x="415"
                    y="198"
                    textAnchor="middle"
                    fill="#5B5F63"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                  >
                    May
                  </text>

                  {/* June (Peak / Current): 280 */}
                  <rect x="474" y="34" width="42" height="140" rx="6" fill="#c7a667" />
                  <text
                    x="495"
                    y="198"
                    textAnchor="middle"
                    fill="#10202d"
                    fontFamily="Poppins, sans-serif"
                    fontSize="11"
                    fontWeight="600"
                  >
                    June
                  </text>
                </svg>
              </div>
            </article>

            {/* Right: Attendance Overview Donut Chart */}
            <article className="lg:col-span-5 bg-surface border border-border rounded-md shadow-sm p-gutter-lg flex flex-col justify-between gap-gutter-lg">
              <header className="flex flex-col">
                <h2 className="font-title text-title-md text-on-surface">
                  Attendance Overview
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Daily campus attendance breakdown
                </p>
              </header>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-gutter-xl my-auto">
                {/* Simple SVG Donut Chart (Circumference = 2 * pi * 54 ≈ 339.29) */}
                <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 140 140"
                    className="w-40 h-40 -rotate-90"
                    role="img"
                    aria-label="Attendance donut chart: 92% Present, 5% Late, 3% Absent"
                  >
                    <circle cx="70" cy="70" r="54" fill="none" stroke="#EEF1F6" strokeWidth="16" />
                    {/* Present: 92% -> 312.15 */}
                    <circle
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke="#10202d"
                      strokeWidth="16"
                      strokeDasharray="312.15 339.29"
                      strokeDashoffset="0"
                    />
                    {/* Late: 5% -> 16.96 */}
                    <circle
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke="#c7a667"
                      strokeWidth="16"
                      strokeDasharray="16.96 339.29"
                      strokeDashoffset="-312.15"
                    />
                    {/* Absent: 3% -> 10.18 */}
                    <circle
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke="#C4C7CC"
                      strokeWidth="16"
                      strokeDasharray="10.18 339.29"
                      strokeDashoffset="-329.11"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      92%
                    </span>
                    <span className="font-label text-label-sm text-text-secondary">
                      Present
                    </span>
                  </div>
                </div>

                {/* Legend */}
                <ul className="flex flex-col gap-gutter-md w-full max-w-xs">
                  <li className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-sm bg-dark-navy shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface">Present</span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      92%
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-sm bg-muted-gold shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface">Late</span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      5%
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-sm bg-border-strong shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface">Absent</span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      3%
                    </span>
                  </li>
                </ul>
              </div>
            </article>
          </section>

          {/* Recent Students Section */}
          <section
            aria-label="Recent Students"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
          >
            <header className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-border">
              <h2 className="font-title text-title-md text-on-surface">Recent Students</h2>
              <Link
                to="/students"
                className="font-label text-label-md text-on-surface hover:text-muted-gold transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
              >
                View All
              </Link>
            </header>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-off-white border-b border-border">
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm text-text-secondary">
                      Student Name
                    </th>
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm text-text-secondary">
                      Student ID
                    </th>
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm text-text-secondary">
                      Course
                    </th>
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm text-text-secondary">
                      Enrollment Date
                    </th>
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm text-text-secondary">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {RECENT_STUDENTS.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-off-white/60 transition-colors duration-state-change ease-state-change"
                    >
                      <td className="px-gutter-lg py-3.5">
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
                      <td className="px-gutter-lg py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                        {student.id}
                      </td>
                      <td className="px-gutter-lg py-3.5 font-body text-body-sm text-on-surface">
                        {student.course}
                      </td>
                      <td className="px-gutter-lg py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                        {student.date}
                      </td>
                      <td className="px-gutter-lg py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            student.status === 'Pending'
                              ? 'bg-off-white border border-muted-gold text-on-surface'
                              : 'bg-surface-muted text-on-surface'
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
