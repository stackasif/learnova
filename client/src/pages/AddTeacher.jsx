import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useTeachers } from '../context/teacherContext';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  department: '',
  subject: '',
  joiningDate: '',
  status: 'active',
};

const DEPARTMENT_VALUES = {
  'Computer Science': 'cs',
  Mathematics: 'math',
  Commerce: 'commerce',
  Physics: 'physics',
};

function parseDisplayDateToISO(displayDate) {
  if (!displayDate) return '';
  const parsed = new Date(displayDate);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function mapTeacherToForm(teacher) {
  if (!teacher) return INITIAL_FORM;
  return {
    fullName: teacher.name || '',
    email: teacher.email || '',
    phone: teacher.phone || '',
    dob: teacher.dob || '',
    gender: teacher.gender || '',
    department: DEPARTMENT_VALUES[teacher.department] || teacher.department || '',
    subject: teacher.subject || '',
    joiningDate: teacher.joiningDate || parseDisplayDateToISO(teacher.date),
    status: teacher.status === 'Inactive' ? 'inactive' : 'active',
  };
}

function validateForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }

  if (!values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsOnly = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (
    !/^[\d\s()+-]+$/.test(values.phone.trim()) ||
    digitsOnly.length < 7 ||
    digitsOnly.length > 15
  ) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.dob) {
    errors.dob = 'Date of birth is required.';
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!values.department) {
    errors.department = 'Please select a department.';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Subject / specialization is required.';
  }

  if (!values.joiningDate) {
    errors.joiningDate = 'Joining date is required.';
  }

  if (!values.status) {
    errors.status = 'Please select a teacher status.';
  }

  return errors;
}

/**
 * AddTeacher Page (Reused for both Add and Edit Teacher)
 * Handles creating or updating a teacher record with validation,
 * read-only Teacher ID, and localStorage persistence via TeacherContext.
 */
function AddTeacher() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { teachers, nextTeacherId, addTeacher, updateTeacher } = useTeachers();

  const isEditMode = Boolean(id);
  const existingTeacher = isEditMode ? teachers.find((teacher) => teacher.id === id) : null;

  const [formData, setFormData] = useState(() =>
    isEditMode ? mapTeacherToForm(existingTeacher) : INITIAL_FORM
  );
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[name];
        return nextErrors;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (isEditMode && existingTeacher) {
      updateTeacher(existingTeacher.id, formData);
      navigate('/teachers', {
        state: {
          successMessage: `Teacher "${formData.fullName.trim()}" (${existingTeacher.id}) updated successfully.`,
        },
      });
      return;
    }

    const createdTeacher = addTeacher(formData);
    navigate('/teachers', {
      state: {
        successMessage: `Teacher "${createdTeacher.name}" (${createdTeacher.id}) added successfully.`,
      },
    });
  };

  const getFieldClass = (fieldName) =>
    `w-full h-11 px-3.5 rounded border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-1 ${
      errors[fieldName]
        ? 'border-error focus:border-error focus:ring-error'
        : 'border-border focus:border-focus-ring focus:ring-focus-ring'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      {/* Left Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Teachers"
          subtitle={
            isEditMode
              ? 'Update existing teacher record details.'
              : 'Add a new teacher record to Learnova.'
          }
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Centered Add / Edit Teacher Form Content */}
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
                to="/teachers"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-text-secondary hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
              >
                <MdArrowBack className="text-[18px]" aria-hidden="true" />
                <span>Back to Teachers</span>
              </Link>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                {isEditMode ? 'Edit Teacher' : 'Add New Teacher'}
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                {isEditMode
                  ? 'Update teacher details and save your changes.'
                  : 'Enter teacher details to create a new staff record.'}
              </p>
            </div>
          </section>

          {isEditMode && !existingTeacher ? (
            <div className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col items-start gap-gutter-md">
              <p className="font-body text-body-md text-on-surface">
                Teacher record <span className="font-label">{id}</span> was not found.
              </p>
              <Link
                to="/teachers"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover"
              >
                Return to Teachers
              </Link>
            </div>
          ) : (
            /* White Form Container */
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
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      placeholder="Enter full name"
                      className={getFieldClass('fullName')}
                    />
                    {errors.fullName && (
                      <span className="font-label text-label-sm text-error">
                        {errors.fullName}
                      </span>
                    )}
                  </label>

                  {/* Email Address */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Email Address
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="teacher@learnova.edu"
                      inputMode="email"
                      className={getFieldClass('email')}
                    />
                    {errors.email && (
                      <span className="font-label text-label-sm text-error">
                        {errors.email}
                      </span>
                    )}
                  </label>

                  {/* Phone Number */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Phone Number
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder="+1 (555) 000-0000"
                      inputMode="tel"
                      className={getFieldClass('phone')}
                    />
                    {errors.phone && (
                      <span className="font-label text-label-sm text-error">
                        {errors.phone}
                      </span>
                    )}
                  </label>

                  {/* Date of Birth */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Date of Birth
                    </span>
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      required
                      className={getFieldClass('dob')}
                    />
                    {errors.dob && (
                      <span className="font-label text-label-sm text-error">
                        {errors.dob}
                      </span>
                    )}
                  </label>

                  {/* Gender */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Gender
                    </span>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                      className={getFieldClass('gender')}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.gender && (
                      <span className="font-label text-label-sm text-error">
                        {errors.gender}
                      </span>
                    )}
                  </label>
                </div>
              </fieldset>

              {/* Section 2: Professional Information */}
              <fieldset className="flex flex-col pt-gutter-sm">
                <legend className="sr-only">Professional Information</legend>
                <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                  Professional Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  {/* Teacher ID (Read-only) */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Teacher ID
                    </span>
                    <input
                      type="text"
                      name="teacherId"
                      value={isEditMode ? existingTeacher.id : nextTeacherId}
                      readOnly
                      className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring tabular-nums"
                    />
                  </label>

                  {/* Department */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Department
                    </span>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      required
                      className={getFieldClass('department')}
                    >
                      <option value="">Select department</option>
                      <option value="cs">Computer Science</option>
                      <option value="math">Mathematics</option>
                      <option value="commerce">Commerce</option>
                      <option value="physics">Physics</option>
                    </select>
                    {errors.department && (
                      <span className="font-label text-label-sm text-error">
                        {errors.department}
                      </span>
                    )}
                  </label>

                  {/* Subject / Specialization */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Subject / Specialization
                    </span>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Data Structures & Algorithms"
                      className={getFieldClass('subject')}
                    />
                    {errors.subject && (
                      <span className="font-label text-label-sm text-error">
                        {errors.subject}
                      </span>
                    )}
                  </label>

                  {/* Joining Date */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Joining Date
                    </span>
                    <input
                      type="date"
                      name="joiningDate"
                      value={formData.joiningDate}
                      onChange={handleChange}
                      required
                      className={getFieldClass('joiningDate')}
                    />
                    {errors.joiningDate && (
                      <span className="font-label text-label-sm text-error">
                        {errors.joiningDate}
                      </span>
                    )}
                  </label>

                  {/* Teacher Status */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Teacher Status
                    </span>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      required
                      className={getFieldClass('status')}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    {errors.status && (
                      <span className="font-label text-label-sm text-error">
                        {errors.status}
                      </span>
                    )}
                  </label>
                </div>
              </fieldset>

              {/* Form Actions */}
              <div className="pt-gutter-lg border-t border-border flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-md">
                <Link
                  to="/teachers"
                  className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded border border-border bg-surface text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  <span>Cancel</span>
                </Link>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
                >
                  <MdCheck className="text-muted-gold text-[18px]" aria-hidden="true" />
                  <span>{isEditMode ? 'Update Teacher' : 'Save Teacher'}</span>
                </button>
              </div>
            </form>
          )}
        </motion.main>
      </div>
    </div>
  );
}

export default AddTeacher;
