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
import { useStudents } from '../context/studentContext';
import { useTeachers } from '../context/teacherContext';
import { useCourses } from '../context/courseContext';
import { useAttendance } from '../context/attendanceContext';

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 54; // ≈ 339.29

function getLocalTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStudentDateMs(student) {
  if (student.enrollmentDate) {
    const ms = new Date(`${student.enrollmentDate}T00:00:00`).getTime();
    if (!Number.isNaN(ms)) return ms;
  }
  if (student.date) {
    const ms = new Date(student.date).getTime();
    if (!Number.isNaN(ms)) return ms;
  }
  return 0;
}

/**
 * AdminDashboard Page
 * Dynamically derives statistics, enrollment trends, attendance breakdown,
 * and recent students from Student, Teacher, Course, and Attendance Contexts.
 */
function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { students } = useStudents();
  const { teachers } = useTeachers();
  const { courses } = useCourses();
  const { attendanceRecords } = useAttendance();

  // 1. Dynamic Statistics Cards
  const activeStudentsCount = students.filter((s) => s.status === 'Active').length;
  const activeTeachersCount = teachers.filter((t) => t.status === 'Active').length;
  const activeCoursesCount = courses.filter((c) => c.status === 'Active').length;

  const todayISO = getLocalTodayISO();
  const todayRecords = attendanceRecords.filter((r) => r.date === todayISO);
  const todayPresentCount = todayRecords.filter((r) => r.status === 'Present').length;
  const todayAttendancePct =
    todayRecords.length > 0
      ? Math.round((todayPresentCount / todayRecords.length) * 100)
      : 0;

  const statCards = [
    {
      label: 'Total Students',
      value: students.length.toLocaleString('en-US'),
      icon: MdOutlineSchool,
      footerPrefix: String(activeStudentsCount),
      footerText: 'active students',
    },
    {
      label: 'Total Teachers',
      value: teachers.length.toLocaleString('en-US'),
      icon: MdOutlinePerson,
      footerPrefix: String(activeTeachersCount),
      footerText: 'active teaching staff',
    },
    {
      label: 'Total Courses',
      value: courses.length.toLocaleString('en-US'),
      icon: MdOutlineMenuBook,
      footerPrefix: String(activeCoursesCount),
      footerText: 'available active courses',
    },
    {
      label: "Today's Attendance",
      value: `${todayAttendancePct}%`,
      icon: MdOutlineEventAvailable,
      footerText:
        todayRecords.length > 0
          ? `${todayPresentCount} of ${todayRecords.length} marked today`
          : 'No attendance marked today',
    },
  ];

  // 2. Dynamic Monthly Student Enrollment Chart (Jan–Dec)
  const monthlyCounts = Array(12).fill(0);
  for (const student of students) {
    const ms = getStudentDateMs(student);
    if (ms > 0) {
      const monthIndex = new Date(ms).getMonth();
      monthlyCounts[monthIndex] += 1;
    }
  }

  const maxMonthlyCount = Math.max(...monthlyCounts, 0);
  const yAxisMax = Math.max(4, Math.ceil(maxMonthlyCount / 4) * 4);
  const yStep = yAxisMax / 4;
  const chartHeight = 150; // y=24 to y=174
  const baselineY = 174;

  // 3. Dynamic Attendance Overview Donut Chart (across all recorded attendance)
  const totalAttendance = attendanceRecords.length;
  const presentTotal = attendanceRecords.filter((r) => r.status === 'Present').length;
  const lateTotal = attendanceRecords.filter((r) => r.status === 'Late').length;
  const absentTotal = attendanceRecords.filter((r) => r.status === 'Absent').length;

  const presentPct =
    totalAttendance > 0 ? Math.round((presentTotal / totalAttendance) * 100) : 0;
  const latePct =
    totalAttendance > 0 ? Math.round((lateTotal / totalAttendance) * 100) : 0;
  const absentPct =
    totalAttendance > 0 ? Math.max(0, 100 - presentPct - latePct) : 0;

  const presentArc =
    totalAttendance > 0 ? (presentTotal / totalAttendance) * DONUT_CIRCUMFERENCE : 0;
  const lateArc =
    totalAttendance > 0 ? (lateTotal / totalAttendance) * DONUT_CIRCUMFERENCE : 0;
  const absentArc =
    totalAttendance > 0 ? (absentTotal / totalAttendance) * DONUT_CIRCUMFERENCE : 0;

  // 4. Latest 5 Students sorted by enrollment date (newest first)
  const recentStudents = [...students]
    .sort((a, b) => {
      const diff = getStudentDateMs(b) - getStudentDateMs(a);
      if (diff !== 0) return diff;
      return b.id.localeCompare(a.id);
    })
    .slice(0, 5);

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
            {statCards.map((card) => {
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
                    Monthly student registrations (January – December)
                  </p>
                </div>
                <span className="font-label text-label-sm text-on-surface bg-off-white border border-border px-2.5 py-1 rounded">
                  {students.length} Total Enrolled
                </span>
              </header>

              <div className="w-full">
                <svg
                  viewBox="0 0 560 220"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Monthly student enrollment bar chart from January to December"
                >
                  {/* Horizontal Grid Lines & Dynamic Y-Axis Labels */}
                  {[4, 3, 2, 1, 0].map((step) => {
                    const y = baselineY - (step / 4) * chartHeight;
                    const labelValue = Math.round(step * yStep);
                    return (
                      <g key={step}>
                        <line
                          x1="44"
                          y1={y}
                          x2="544"
                          y2={y}
                          stroke={step === 0 ? '#C4C7CC' : '#E0E2E8'}
                          strokeWidth="1"
                        />
                        <text
                          x="36"
                          y={y + 4}
                          textAnchor="end"
                          fill="#5B5F63"
                          fontFamily="Poppins, sans-serif"
                          fontSize="11"
                        >
                          {labelValue}
                        </text>
                      </g>
                    );
                  })}

                  {/* Monthly Bars */}
                  {MONTH_LABELS.map((month, index) => {
                    const count = monthlyCounts[index];
                    const barHeight =
                      yAxisMax > 0 ? (count / yAxisMax) * chartHeight : 0;
                    const barY = baselineY - barHeight;
                    const slotX = 48 + index * 41;
                    const barX = slotX + 8;
                    const isPeak = maxMonthlyCount > 0 && count === maxMonthlyCount;

                    return (
                      <g key={month}>
                        {count > 0 && (
                          <>
                            <rect
                              x={barX}
                              y={barY}
                              width="24"
                              height={barHeight}
                              rx="4"
                              fill={isPeak ? '#c7a667' : '#10202d'}
                            >
                              <title>{`${month}: ${count} student${count === 1 ? '' : 's'}`}</title>
                            </rect>
                            <text
                              x={barX + 12}
                              y={barY - 5}
                              textAnchor="middle"
                              fill="#10202d"
                              fontFamily="Poppins, sans-serif"
                              fontSize="10"
                              fontWeight="600"
                            >
                              {count}
                            </text>
                          </>
                        )}
                        <text
                          x={barX + 12}
                          y="196"
                          textAnchor="middle"
                          fill={isPeak ? '#10202d' : '#5B5F63'}
                          fontFamily="Poppins, sans-serif"
                          fontSize="10.5"
                          fontWeight={isPeak ? '600' : '400'}
                        >
                          {month}
                        </text>
                      </g>
                    );
                  })}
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
                  Recorded attendance breakdown ({totalAttendance} records)
                </p>
              </header>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-gutter-xl my-auto">
                {/* Simple SVG Donut Chart */}
                <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 140 140"
                    className="w-40 h-40 -rotate-90"
                    role="img"
                    aria-label={`Attendance donut chart: ${presentPct}% Present, ${latePct}% Late, ${absentPct}% Absent`}
                  >
                    <circle cx="70" cy="70" r="54" fill="none" stroke="#EEF1F6" strokeWidth="16" />
                    {totalAttendance > 0 && (
                      <>
                        <circle
                          cx="70"
                          cy="70"
                          r="54"
                          fill="none"
                          stroke="#10202d"
                          strokeWidth="16"
                          strokeDasharray={`${presentArc} ${DONUT_CIRCUMFERENCE}`}
                          strokeDashoffset="0"
                        />
                        <circle
                          cx="70"
                          cy="70"
                          r="54"
                          fill="none"
                          stroke="#c7a667"
                          strokeWidth="16"
                          strokeDasharray={`${lateArc} ${DONUT_CIRCUMFERENCE}`}
                          strokeDashoffset={-presentArc}
                        />
                        <circle
                          cx="70"
                          cy="70"
                          r="54"
                          fill="none"
                          stroke="#C4C7CC"
                          strokeWidth="16"
                          strokeDasharray={`${absentArc} ${DONUT_CIRCUMFERENCE}`}
                          strokeDashoffset={-(presentArc + lateArc)}
                        />
                      </>
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {presentPct}%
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
                      <span className="font-body text-body-sm text-on-surface">
                        Present ({presentTotal})
                      </span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {presentPct}%
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-sm bg-muted-gold shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface">
                        Late ({lateTotal})
                      </span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {latePct}%
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-sm bg-border-strong shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface">
                        Absent ({absentTotal})
                      </span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {absentPct}%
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
                  {recentStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-gutter-lg py-8 text-center">
                        <p className="font-body text-body-sm text-text-secondary">
                          No student records available yet.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    recentStudents.map((student) => (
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
                              student.status === 'Active'
                                ? 'bg-success-surface text-on-success-surface'
                                : 'bg-surface-muted text-text-secondary'
                            }`}
                          >
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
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
