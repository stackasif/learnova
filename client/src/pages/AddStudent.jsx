import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

/**
 * AddStudent Page
 * Converted from the Google Stitch Add New Student design into React JSX + Tailwind CSS.
 */
function AddStudent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Form submit handler (UI only for Phase 1; API integration will be added in later phases)
  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Students"
          subtitle="Add a new student record to Learnova."
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Centered Add New Student Form Content */}
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl w-full mx-auto"
        >
          {/* Page Header with Back Link */}
          <section className="flex flex-col gap-gutter-sm">
            <div>
              <Link
                to="/students"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-text-secondary hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
              >
                <MdArrowBack className="text-[18px]" aria-hidden="true" />
                <span>Back to Students</span>
              </Link>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                Add New Student
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                Enter student details to create a new student record.
              </p>
            </div>
          </section>

          {/* White Form Container */}
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
            noValidate
          >
            {/* Section 1: Personal Information */}
            <fieldset className="flex flex-col">
              <legend className="sr-only">Personal Information</legend>
              <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {/* Full Name */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Full Name
                  </span>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="Enter full name"
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                {/* Email Address */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="student@learnova.edu"
                    inputMode="email"
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                {/* Phone Number */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Phone Number
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    inputMode="tel"
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                {/* Date of Birth */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Date of Birth
                  </span>
                  <input
                    type="date"
                    name="dob"
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                {/* Gender */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Gender
                  </span>
                  <select
                    name="gender"
                    defaultValue=""
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </label>
              </div>
            </fieldset>

            {/* Section 2: Academic Information */}
            <fieldset className="flex flex-col pt-gutter-sm">
              <legend className="sr-only">Academic Information</legend>
              <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                Academic Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {/* Student ID (Read-only) */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Student ID
                  </span>
                  <input
                    type="text"
                    name="studentId"
                    readOnly
                    placeholder="Automatically generated"
                    className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm placeholder:text-text-secondary cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  />
                </label>

                {/* Course */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Course
                  </span>
                  <select
                    name="course"
                    defaultValue=""
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="">Select course</option>
                    <option value="cs">Computer Science</option>
                    <option value="ba">Business Administration</option>
                    <option value="da">Data Analytics</option>
                    <option value="math">Mathematics</option>
                    <option value="me">Mechanical Engineering</option>
                  </select>
                </label>

                {/* Enrollment Date */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Enrollment Date
                  </span>
                  <input
                    type="date"
                    name="enrollmentDate"
                    required
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  />
                </label>

                {/* Student Status */}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Student Status
                  </span>
                  <select
                    name="status"
                    defaultValue="active"
                    className="w-full h-11 px-3.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
              </div>
            </fieldset>

            {/* Form Actions */}
            <div className="pt-gutter-lg border-t border-border flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-md">
              <Link
                to="/students"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded border border-border bg-surface text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <span>Cancel</span>
              </Link>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
              >
                <MdCheck className="text-muted-gold text-[18px]" aria-hidden="true" />
                <span>Save Student</span>
              </button>
            </div>
          </form>
        </motion.main>
      </div>
    </div>
  );
}

export default AddStudent;
