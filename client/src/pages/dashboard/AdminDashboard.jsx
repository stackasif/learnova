import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdOutlineSchool,
  MdOutlinePerson,
  MdOutlineMenuBook,
  MdOutlineEventAvailable,
} from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import { useStudents } from '../../context/studentContext';
import { useTrainers } from '../../context/trainerContext';
import { useCourses } from '../../context/courseContext';
import { useAttendance } from '../../context/attendanceContext';
import { apiRequest } from '../../utils/api';

const MONTH_NAMES = [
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

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 54;

// Helper: get today's date in YYYY-MM-DD format
function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Helper: convert student's enrollment date into milliseconds for sorting/grouping
function getEnrollmentTime(student) {
  if (student.enrollmentDate) {
    const time = new Date(`${student.enrollmentDate}T00:00:00`).getTime();
    if (!Number.isNaN(time)) {
      return time;
    }
  }
  if (student.date) {
    const time = new Date(student.date).getTime();
    if (!Number.isNaN(time)) {
      return time;
    }
  }
  return 0;
}

/**
 * AdminDashboard Page
 * Beginner-friendly dashboard showing live numbers, charts, and recent students.
 */
function AdminDashboard() {
  // State to open or close the sidebar on mobile screens
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Read live data from all 4 Contexts
  const { students } = useStudents();
  const { trainers } = useTrainers();
  const { courses } = useCourses();
  const { attendanceRecords } = useAttendance();
  const [dashboardStats, setDashboardStats] = useState(null);

  // Fetch aggregated dashboard statistics from GET /api/dashboard
  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const res = await apiRequest('/dashboard');
        if (mounted && res?.data) {
          setDashboardStats(res.data);
        }
      } catch {
        // Fall back to Context calculations if dashboard endpoint is unavailable
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, [students.length, trainers.length, courses.length, attendanceRecords.length]);

  // --- 1. Count Active Students, Trainers, and Courses ---
  const activeStudentsCount = students.filter((item) => item.status === 'Active').length;
  const activeTrainersCount = trainers.filter((item) => item.status === 'Active').length;
  const activeCoursesCount = courses.filter((item) => item.status === 'Active').length;

  // --- 2. Calculate Today's Attendance Percentage ---
  const todayDate = getTodayDateString();
  const todayRecords = attendanceRecords.filter((record) => record.date === todayDate);
  const todayPresentCount = todayRecords.filter((record) => record.status === 'Present').length;

  let todayAttendancePercent = 0;
  if (todayRecords.length > 0) {
    todayAttendancePercent = Math.round((todayPresentCount / todayRecords.length) * 100);
  }

  let todayFooterText = 'No attendance marked today';
  if (todayRecords.length > 0) {
    todayFooterText = `${todayPresentCount} of ${todayRecords.length} marked today`;
  }

  const statCards = [
    {
      label: 'Total Students',
      value: String(dashboardStats ? dashboardStats.totalStudents : students.length),
      icon: MdOutlineSchool,
      footerPrefix: String(dashboardStats ? dashboardStats.activeStudents : activeStudentsCount),
      footerText: 'active students',
    },
    {
      label: 'Total Trainers',
      value: String(dashboardStats ? dashboardStats.totalTrainers : trainers.length),
      icon: MdOutlinePerson,
      footerPrefix: String(dashboardStats ? dashboardStats.activeTrainers : activeTrainersCount),
      footerText: 'active trainers',
    },
    {
      label: 'Total Courses',
      value: String(dashboardStats ? dashboardStats.totalCourses : courses.length),
      icon: MdOutlineMenuBook,
      footerPrefix: String(dashboardStats ? dashboardStats.activeCourses : activeCoursesCount),
      footerText: 'active courses',
    },
    {
      label: "Today's Attendance",
      value: `${dashboardStats ? dashboardStats.todaysAttendance : todayAttendancePercent}%`,
      icon: MdOutlineEventAvailable,
      footerText: todayFooterText,
    },
  ];

  // --- 3. Group Student Enrollments by Month (Jan to Dec) ---
  const monthlyCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < students.length; i += 1) {
    const time = getEnrollmentTime(students[i]);
    if (time > 0) {
      const monthIndex = new Date(time).getMonth();
      monthlyCounts[monthIndex] += 1;
    }
  }

  const highestMonthCount = Math.max(...monthlyCounts, 0);
  const yAxisMax = Math.max(4, Math.ceil(highestMonthCount / 4) * 4);
  const yStep = yAxisMax / 4;
  const chartHeight = 150;
  const baselineY = 174;

  // --- 4. Calculate Overall Attendance Donut Chart Counts ---
  const totalAttendance = attendanceRecords.length;
  const presentTotal = attendanceRecords.filter((r) => r.status === 'Present').length;
  const lateTotal = attendanceRecords.filter((r) => r.status === 'Late').length;
  const absentTotal = attendanceRecords.filter((r) => r.status === 'Absent').length;

  let presentPercent = 0;
  let latePercent = 0;
  let absentPercent = 0;
  let presentArc = 0;
  let lateArc = 0;
  let absentArc = 0;

  if (totalAttendance > 0) {
    presentPercent = Math.round((presentTotal / totalAttendance) * 100);
    latePercent = Math.round((lateTotal / totalAttendance) * 100);
    absentPercent = Math.max(0, 100 - presentPercent - latePercent);

    presentArc = (presentTotal / totalAttendance) * DONUT_CIRCUMFERENCE;
    lateArc = (lateTotal / totalAttendance) * DONUT_CIRCUMFERENCE;
    absentArc = (absentTotal / totalAttendance) * DONUT_CIRCUMFERENCE;
  }

  // --- 5. Get Latest 5 Students (Sorted Newest First) ---
  const sortedStudents = [...students].sort((a, b) => {
    const timeDifference = getEnrollmentTime(b) - getEnrollmentTime(a);
    if (timeDifference !== 0) {
      return timeDifference;
    }
    return b.id.localeCompare(a.id);
  });
  const recentStudents = sortedStudents.slice(0, 5);

  // Helper to get a student's course name from CourseContext
  function getStudentCourseName(student) {
    if (student.courseId) {
      const foundCourse = courses.find((c) => c.id === student.courseId);
      if (foundCourse) {
        return foundCourse.name;
      }
    }
    if (student.legacyCourseName) {
      return student.legacyCourseName;
    }
    return 'Unassigned';
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Dashboard"
          subtitle="Welcome back, Admin! Here's what's happening at Learnova today."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
          {/* 4 Statistics Cards */}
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

          {/* Charts Section */}
          <section
            aria-label="Analytics overview"
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            {/* Left: Monthly Student Enrollment Bar Chart */}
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
                  {[4, 3, 2, 1, 0].map((step) => {
                    const y = baselineY - (step / 4) * chartHeight;
                    const labelValue = Math.round(step * yStep);
                    const lineColor = step === 0 ? '#C4C7CC' : '#E0E2E8';

                    return (
                      <g key={step}>
                        <line x1="44" y1={y} x2="544" y2={y} stroke={lineColor} strokeWidth="1" />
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

                  {MONTH_NAMES.map((month, index) => {
                    const count = monthlyCounts[index];
                    const barHeight = (count / yAxisMax) * chartHeight;
                    const barY = baselineY - barHeight;
                    const barX = 48 + index * 41 + 8;
                    const isPeak = highestMonthCount > 0 && count === highestMonthCount;
                    const barColor = isPeak ? '#c7a667' : '#10202d';
                    const textColor = isPeak ? '#10202d' : '#5B5F63';
                    const textWeight = isPeak ? '600' : '400';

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
                              fill={barColor}
                            >
                              <title>{`${month}: ${count} student(s)`}</title>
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
                          fill={textColor}
                          fontFamily="Poppins, sans-serif"
                          fontSize="10.5"
                          fontWeight={textWeight}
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
                <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 140 140"
                    className="w-40 h-40 -rotate-90"
                    role="img"
                    aria-label={`Attendance donut chart: ${presentPercent}% Present, ${latePercent}% Late, ${absentPercent}% Absent`}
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
                      {presentPercent}%
                    </span>
                    <span className="font-label text-label-sm text-text-secondary">
                      Present
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-gutter-md w-full max-w-xs">
                  <li className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-sm bg-dark-navy shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface">
                        Present ({presentTotal})
                      </span>
                    </div>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {presentPercent}%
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
                      {latePercent}%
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
                      {absentPercent}%
                    </span>
                  </li>
                </ul>
              </div>
            </article>
          </section>

          {/* Recent Students Table */}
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
                    recentStudents.map((student) => {
                      let statusBadgeClass = 'bg-surface-muted text-text-secondary';
                      if (student.status === 'Active') {
                        statusBadgeClass = 'bg-success-surface text-on-success-surface';
                      }

                      return (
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
                            {getStudentCourseName(student)}
                          </td>
                          <td className="px-gutter-lg py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                            {student.date}
                          </td>
                          <td className="px-gutter-lg py-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass}`}
                            >
                              {student.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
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
