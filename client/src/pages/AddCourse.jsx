import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useCourses } from '../context/courseContext';
import { useTeachers } from '../context/teacherContext';

const INITIAL_FORM = {
  courseName: '',
  courseCode: '',
  department: '',
  duration: '',
  fee: '',
  assignedTeacher: '',
  status: 'active',
  description: '',
};

function mapCourseToForm(course) {
  if (!course) return INITIAL_FORM;
  return {
    courseName: course.name || '',
    courseCode: course.code || '',
    department: course.department || '',
    duration: course.duration || '',
    fee: course.fee !== undefined ? String(course.fee) : '',
    assignedTeacher: course.assignedTeacher || '',
    status: course.status === 'Inactive' ? 'inactive' : 'active',
    description: course.description || '',
  };
}

function validateForm(values, courses, editingCourseId) {
  const errors = {};

  if (!values.courseName.trim()) {
    errors.courseName = 'Course name is required.';
  }

  const normalizedCode = values.courseCode.trim().toUpperCase();
  if (!normalizedCode) {
    errors.courseCode = 'Course code is required.';
  } else {
    const duplicate = courses.some(
      (course) =>
        course.id !== editingCourseId &&
        course.code.trim().toUpperCase() === normalizedCode
    );
    if (duplicate) {
      errors.courseCode = 'Course code must be unique.';
    }
  }

  if (!values.department) {
    errors.department = 'Please select a department.';
  }

  if (!values.duration) {
    errors.duration = 'Please select a valid course duration.';
  }

  const parsedFee = Number(values.fee);
  if (values.fee === '' || values.fee === null) {
    errors.fee = 'Course fee is required.';
  } else if (Number.isNaN(parsedFee) || parsedFee < 0) {
    errors.fee = 'Course fee must be a valid non-negative number.';
  }

  if (!values.assignedTeacher) {
    errors.assignedTeacher = 'Please select an assigned teacher.';
  }

  if (!values.status) {
    errors.status = 'Please select a course status.';
  }

  if (!values.description.trim()) {
    errors.description = 'Course description is required.';
  }

  return errors;
}

/**
 * AddCourse Page (Reused for both Add and Edit Course)
 * Handles creating or updating a course record with validation,
 * unique course code check, read-only Course ID, and localStorage persistence.
 */
function AddCourse() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { courses, nextCourseId, addCourse, updateCourse } = useCourses();
  const { teachers } = useTeachers();

  const isEditMode = Boolean(id);
  const existingCourse = isEditMode ? courses.find((course) => course.id === id) : null;

  const [formData, setFormData] = useState(() =>
    isEditMode ? mapCourseToForm(existingCourse) : INITIAL_FORM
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

    const validationErrors = validateForm(
      formData,
      courses,
      isEditMode && existingCourse ? existingCourse.id : null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (isEditMode && existingCourse) {
      updateCourse(existingCourse.id, formData);
      navigate('/courses', {
        state: {
          successMessage: `Course "${formData.courseName.trim()}" (${existingCourse.id}) updated successfully.`,
        },
      });
      return;
    }

    const createdCourse = addCourse(formData);
    navigate('/courses', {
      state: {
        successMessage: `Course "${createdCourse.name}" (${createdCourse.id}) added successfully.`,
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
          title="Courses"
          subtitle={
            isEditMode
              ? 'Update existing course details.'
              : 'Add a new academic course to Learnova.'
          }
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Centered Add / Edit Course Form Content */}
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
                to="/courses"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-text-secondary hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
              >
                <MdArrowBack className="text-[18px]" aria-hidden="true" />
                <span>Back to Courses</span>
              </Link>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                {isEditMode ? 'Edit Course' : 'Add New Course'}
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                {isEditMode
                  ? 'Update course details and save your changes.'
                  : 'Enter course details to create a new academic program.'}
              </p>
            </div>
          </section>

          {isEditMode && !existingCourse ? (
            <div className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col items-start gap-gutter-md">
              <p className="font-body text-body-md text-on-surface">
                Course record <span className="font-label">{id}</span> was not found.
              </p>
              <Link
                to="/courses"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover"
              >
                Return to Courses
              </Link>
            </div>
          ) : (
            /* White Form Container */
            <form
              onSubmit={handleSubmit}
              className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
              noValidate
            >
              {/* Section 1: Course Information */}
              <fieldset className="flex flex-col">
                <legend className="sr-only">Course Information</legend>
                <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                  Course Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  {/* Course Name */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Name
                    </span>
                    <input
                      type="text"
                      name="courseName"
                      value={formData.courseName}
                      onChange={handleChange}
                      required
                      placeholder="Enter course name"
                      className={getFieldClass('courseName')}
                    />
                    {errors.courseName && (
                      <span className="font-label text-label-sm text-error">
                        {errors.courseName}
                      </span>
                    )}
                  </label>

                  {/* Course ID (Read-only) */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course ID
                    </span>
                    <input
                      type="text"
                      name="courseId"
                      value={isEditMode ? existingCourse.id : nextCourseId}
                      readOnly
                      className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring tabular-nums"
                    />
                  </label>

                  {/* Course Code */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Code
                    </span>
                    <input
                      type="text"
                      name="courseCode"
                      value={formData.courseCode}
                      onChange={handleChange}
                      required
                      placeholder="e.g., CS-101"
                      className={getFieldClass('courseCode')}
                    />
                    {errors.courseCode && (
                      <span className="font-label text-label-sm text-error">
                        {errors.courseCode}
                      </span>
                    )}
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
                      <option value="Technology">Technology</option>
                      <option value="Management">Management</option>
                      <option value="Science">Science</option>
                    </select>
                    {errors.department && (
                      <span className="font-label text-label-sm text-error">
                        {errors.department}
                      </span>
                    )}
                  </label>

                  {/* Course Duration */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Duration
                    </span>
                    <select
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      required
                      className={getFieldClass('duration')}
                    >
                      <option value="">Select duration</option>
                      <option value="1 Year">1 Year</option>
                      <option value="2 Years">2 Years</option>
                      <option value="3 Years">3 Years</option>
                      <option value="4 Years">4 Years</option>
                    </select>
                    {errors.duration && (
                      <span className="font-label text-label-sm text-error">
                        {errors.duration}
                      </span>
                    )}
                  </label>

                  {/* Course Fee */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Fee
                    </span>
                    <input
                      type="number"
                      name="fee"
                      min="0"
                      step="1"
                      value={formData.fee}
                      onChange={handleChange}
                      required
                      placeholder="e.g., 45000"
                      className={getFieldClass('fee')}
                    />
                    {errors.fee && (
                      <span className="font-label text-label-sm text-error">
                        {errors.fee}
                      </span>
                    )}
                  </label>

                  {/* Assigned Teacher */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Assigned Teacher
                    </span>
                    <select
                      name="assignedTeacher"
                      value={formData.assignedTeacher}
                      onChange={handleChange}
                      required
                      className={getFieldClass('assignedTeacher')}
                    >
                      <option value="">Select assigned teacher</option>
                      {teachers.map((teacher) => (
                        <option key={teacher.id} value={teacher.name}>
                          {teacher.name}
                        </option>
                      ))}
                    </select>
                    {errors.assignedTeacher && (
                      <span className="font-label text-label-sm text-error">
                        {errors.assignedTeacher}
                      </span>
                    )}
                  </label>

                  {/* Course Status */}
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Status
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

                  {/* Course Description */}
                  <label className="flex flex-col gap-gutter-xs md:col-span-2">
                    <span className="font-label text-label-md text-on-surface">
                      Course Description
                    </span>
                    <textarea
                      name="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleChange}
                      required
                      placeholder="Brief overview of the course curriculum..."
                      className={`w-full px-3.5 py-2.5 rounded border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-1 ${
                        errors.description
                          ? 'border-error focus:border-error focus:ring-error'
                          : 'border-border focus:border-focus-ring focus:ring-focus-ring'
                      }`}
                    />
                    {errors.description && (
                      <span className="font-label text-label-sm text-error">
                        {errors.description}
                      </span>
                    )}
                  </label>
                </div>
              </fieldset>

              {/* Form Actions */}
              <div className="pt-gutter-lg border-t border-border flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-md">
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded border border-border bg-surface text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  <span>Cancel</span>
                </Link>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
                >
                  <MdCheck className="text-muted-gold text-[18px]" aria-hidden="true" />
                  <span>{isEditMode ? 'Update Course' : 'Save Course'}</span>
                </button>
              </div>
            </form>
          )}
        </motion.main>
      </div>
    </div>
  );
}

export default AddCourse;
