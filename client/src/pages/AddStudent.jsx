import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useStudents } from '../context/studentContext';
import { useCourses } from '../context/courseContext';
import { useTrainers } from '../context/trainerContext';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  department: '',
  courseId: '',
  enrollmentDate: '',
  status: 'active',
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

function mapStudentToForm(student, courses) {
  if (!student) return INITIAL_FORM;
  const linkedCourse = student.courseId
    ? courses.find((course) => course.id === student.courseId)
    : null;

  return {
    fullName: student.name || '',
    email: student.email || '',
    phone: student.phone || '',
    dob: student.dob || '',
    gender: student.gender || '',
    department: linkedCourse ? linkedCourse.department : '',
    courseId: linkedCourse ? linkedCourse.id : '',
    enrollmentDate: student.enrollmentDate || parseDisplayDateToISO(student.date),
    status: student.status === 'Inactive' ? 'inactive' : 'active',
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

  if (!values.courseId) {
    errors.courseId = 'Please select a course.';
  }

  if (!values.enrollmentDate) {
    errors.enrollmentDate = 'Enrollment date is required.';
  }

  if (!values.status) {
    errors.status = 'Please select a student status.';
  }

  return errors;
}

/**
 * AddStudent Page (Reused for both Add and Edit Student)
 * Uses Department -> Course (courseId) cascading selection and
 * automatically resolves the Assigned Trainer from CourseContext + TrainerContext.
 */
function AddStudent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, nextStudentId, addStudent, updateStudent } = useStudents();
  const { courses, departments } = useCourses();
  const { trainers } = useTrainers();

  const isEditMode = Boolean(id);
  const existingStudent = isEditMode ? students.find((student) => student.id === id) : null;

  const [formData, setFormData] = useState(() =>
    isEditMode ? mapStudentToForm(existingStudent, courses) : INITIAL_FORM
  );
  const [errors, setErrors] = useState({});

  // Courses filtered by selected department
  const departmentCourses = formData.department
    ? courses.filter((course) => course.department === formData.department)
    : [];

  // Auto-resolved trainer from selected courseId
  const selectedCourse = formData.courseId
    ? courses.find((course) => course.id === formData.courseId)
    : null;
  const assignedTrainer =
    selectedCourse && selectedCourse.trainerId
      ? trainers.find((trainer) => trainer.id === selectedCourse.trainerId)
      : null;

  const assignedTrainerDisplay = !selectedCourse
    ? 'Select a course to view trainer'
    : assignedTrainer
      ? assignedTrainer.name
      : 'Not Assigned Yet';

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === 'department') {
      setFormData((prev) => ({
        ...prev,
        department: value,
        courseId: '',
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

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

    if (isEditMode && existingStudent) {
      updateStudent(existingStudent.id, formData);
      navigate('/students', {
        state: {
          successMessage: `Student "${formData.fullName.trim()}" (${existingStudent.id}) updated successfully.`,
        },
      });
      return;
    }

    const createdStudent = addStudent(formData);
    navigate('/students', {
      state: {
        successMessage: `Student "${createdStudent.name}" (${createdStudent.id}) added successfully.`,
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
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Students"
          subtitle={
            isEditMode
              ? 'Update existing student record details.'
              : 'Add a new student enrollment to Learnova.'
          }
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl w-full mx-auto"
        >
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
                {isEditMode ? 'Edit Student' : 'Add New Student'}
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                {isEditMode
                  ? 'Update student details and course enrollment.'
                  : 'Enter student details and assign an institute course.'}
              </p>
            </div>
          </section>

          {isEditMode && !existingStudent ? (
            <div className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col items-start gap-gutter-md">
              <p className="font-body text-body-md text-on-surface">
                Student record <span className="font-label">{id}</span> was not found.
              </p>
              <Link
                to="/students"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover"
              >
                Return to Students
              </Link>
            </div>
          ) : (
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
                      placeholder="student@learnova.edu"
                      inputMode="email"
                      className={getFieldClass('email')}
                    />
                    {errors.email && (
                      <span className="font-label text-label-sm text-error">
                        {errors.email}
                      </span>
                    )}
                  </label>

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
                      placeholder="+91 98765 00000"
                      inputMode="tel"
                      className={getFieldClass('phone')}
                    />
                    {errors.phone && (
                      <span className="font-label text-label-sm text-error">
                        {errors.phone}
                      </span>
                    )}
                  </label>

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

              {/* Section 2: Enrollment Information */}
              <fieldset className="flex flex-col pt-gutter-sm">
                <legend className="sr-only">Enrollment Information</legend>
                <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                  Enrollment Information
                </h2>

                {isEditMode && existingStudent?.migrationStatus && (
                  <div className="mb-5 p-3 rounded border border-muted-gold bg-off-white font-body text-body-sm text-on-surface">
                    <span className="font-label">Review Required:</span> Original course was{' '}
                    <span className="font-label">
                      {existingStudent.legacyCourseName || 'Unassigned'}
                    </span>
                    . Please select the correct Department and Course below.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Student ID
                    </span>
                    <input
                      type="text"
                      name="studentId"
                      value={isEditMode ? existingStudent.id : nextStudentId}
                      readOnly
                      className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring tabular-nums"
                    />
                  </label>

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
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    {errors.department && (
                      <span className="font-label text-label-sm text-error">
                        {errors.department}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course
                    </span>
                    <select
                      name="courseId"
                      value={formData.courseId}
                      onChange={handleChange}
                      required
                      disabled={!formData.department}
                      className={`${getFieldClass('courseId')} disabled:bg-off-white disabled:text-text-secondary disabled:cursor-not-allowed`}
                    >
                      <option value="">
                        {formData.department ? 'Select course' : 'Select a department first'}
                      </option>
                      {departmentCourses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.name}
                        </option>
                      ))}
                    </select>
                    {errors.courseId && (
                      <span className="font-label text-label-sm text-error">
                        {errors.courseId}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Assigned Trainer
                    </span>
                    <input
                      type="text"
                      name="assignedTrainer"
                      value={assignedTrainerDisplay}
                      readOnly
                      className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Enrollment Date
                    </span>
                    <input
                      type="date"
                      name="enrollmentDate"
                      value={formData.enrollmentDate}
                      onChange={handleChange}
                      required
                      className={getFieldClass('enrollmentDate')}
                    />
                    {errors.enrollmentDate && (
                      <span className="font-label text-label-sm text-error">
                        {errors.enrollmentDate}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Student Status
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
                  <span>{isEditMode ? 'Update Student' : 'Save Student'}</span>
                </button>
              </div>
            </form>
          )}
        </motion.main>
      </div>
    </div>
  );
}

export default AddStudent;
