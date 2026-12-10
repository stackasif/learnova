import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import { useCourses } from '../../context/courseContext';
import { useTrainers } from '../../context/trainerContext';
import { getCourseTrainerIds } from '../../utils/courseHelpers';

// Default empty values for a new course
const EMPTY_COURSE_FORM = {
  courseName: '',
  courseCode: '',
  department: '',
  trainerIds: [],
  duration: '',
  fee: '',
  status: 'active',
  description: '',
};

// Fill the form with existing course details when editing
function createFormValues(course) {
  if (!course) {
    return EMPTY_COURSE_FORM;
  }

  let savedFee = '';
  if (course.fee !== undefined && course.fee !== null) {
    savedFee = String(course.fee);
  }

  let savedStatus = 'active';
  if (course.status === 'Inactive') {
    savedStatus = 'inactive';
  }

  return {
    courseName: course.name || '',
    courseCode: course.code || '',
    department: course.department || '',
    trainerIds: getCourseTrainerIds(course),
    duration: course.duration || '',
    fee: savedFee,
    status: savedStatus,
    description: course.description || '',
  };
}

// Check all course fields and return an object of error messages
function validateCourseForm(values, courses, editingCourseId) {
  const errors = {};

  const normalizedName = values.courseName.trim().toLowerCase();
  if (!normalizedName) {
    errors.courseName = 'Course name is required.';
  } else {
    const nameExists = courses.some(
      (course) =>
        course.id !== editingCourseId &&
        course.name.trim().toLowerCase() === normalizedName
    );
    if (nameExists) {
      errors.courseName = 'Course name must be unique.';
    }
  }

  const normalizedCode = values.courseCode.trim().toUpperCase();
  if (!normalizedCode) {
    errors.courseCode = 'Course code is required.';
  } else {
    const codeExists = courses.some(
      (course) =>
        course.id !== editingCourseId &&
        course.code.trim().toUpperCase() === normalizedCode
    );
    if (codeExists) {
      errors.courseCode = 'Course code must be unique.';
    }
  }

  if (!values.department) {
    errors.department = 'Please select a department.';
  }

  if (!values.duration.trim()) {
    errors.duration = 'Course duration is required.';
  }

  const feeNumber = Number(values.fee);
  if (values.fee === '' || values.fee === null) {
    errors.fee = 'Course fee is required.';
  } else if (Number.isNaN(feeNumber) || feeNumber < 0) {
    errors.fee = 'Course fee must be a valid non-negative number.';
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
 * AddCourse Page
 * Used for both adding a new course (/courses/add) and editing (/courses/edit/:id).
 */
function AddCourse() {
  // Sidebar open/close state for mobile screens
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Read course ID from URL (if present, we are in Edit mode)
  const { id } = useParams();
  const navigate = useNavigate();

  // Read data and functions from React Contexts
  const { courses, departments, nextCourseId, addCourse, updateCourse } = useCourses();
  const { trainers } = useTrainers();

  const isEditMode = Boolean(id);
  let existingCourse = null;
  if (isEditMode) {
    existingCourse = courses.find((course) => course.id === id) || null;
  }

  // Form data and validation error states
  const initialValues = isEditMode ? createFormValues(existingCourse) : EMPTY_COURSE_FORM;
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  // Show trainers who teach in the selected department
  let availableTrainers = trainers;
  if (formData.department) {
    availableTrainers = trainers.filter(
      (trainer) =>
        Array.isArray(trainer.departments) &&
        trainer.departments.includes(formData.department)
    );
  }

  // Update form values when the user types or picks an option
  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    if (fieldName === 'department') {
      // Keep only trainers who belong to the newly chosen department
      const nextTrainerIds = formData.trainerIds.filter((trainerId) =>
        trainers.some(
          (trainer) =>
            trainer.id === trainerId &&
            Array.isArray(trainer.departments) &&
            trainer.departments.includes(fieldValue)
        )
      );

      setFormData({
        ...formData,
        department: fieldValue,
        trainerIds: nextTrainerIds,
      });
    } else {
      setFormData({
        ...formData,
        [fieldName]: fieldValue,
      });
    }

    // Clear the error message for this field if it had one
    if (errors[fieldName]) {
      const updatedErrors = { ...errors };
      delete updatedErrors[fieldName];
      setErrors(updatedErrors);
    }
  }

  // Validate and save/update the course record via backend API
  async function handleSubmit(event) {
    event.preventDefault();

    const editingId = isEditMode && existingCourse ? existingCourse.id : null;
    const validationErrors = validateCourseForm(formData, courses, editingId);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      if (isEditMode && existingCourse) {
        await updateCourse(existingCourse.id, formData);
        navigate('/courses', {
          state: {
            successMessage: `Course "${formData.courseName.trim()}" (${existingCourse.id}) updated successfully.`,
          },
        });
        return;
      }

      const createdCourse = await addCourse(formData);
      navigate('/courses', {
        state: {
          successMessage: `Course "${createdCourse.name}" (${createdCourse.id}) added successfully.`,
        },
      });
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to save course.' });
    }
  }

  // Helper to style input fields (red border if there is an error)
  function getInputStyle(fieldName) {
    const baseStyle =
      'w-full h-11 px-3.5 rounded border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-1';
    if (errors[fieldName]) {
      return `${baseStyle} border-error focus:border-error focus:ring-error`;
    }
    return `${baseStyle} border-border focus:border-focus-ring focus:ring-focus-ring`;
  }

  const pageSubtitle = isEditMode
    ? 'Update existing course details.'
    : 'Add a new training course to Learnova.';
  const pageTitle = isEditMode ? 'Edit Course' : 'Add New Course';
  const pageDescription = isEditMode
    ? 'Update course details and trainer assignment.'
    : 'Enter course details to create a new training program.';
  const displayedCourseId =
    isEditMode && existingCourse ? existingCourse.id : nextCourseId;
  const submitButtonText = isEditMode ? 'Update Course' : 'Save Course';

  let descriptionStyle =
    'w-full px-3.5 py-2.5 rounded border bg-surface text-on-surface font-body text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-1 ';
  if (errors.description) {
    descriptionStyle += 'border-error focus:border-error focus:ring-error';
  } else {
    descriptionStyle += 'border-border focus:border-focus-ring focus:ring-focus-ring';
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Courses"
          subtitle={pageSubtitle}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 p-page-margin md:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl w-full mx-auto"
        >
          {/* Back Link & Heading */}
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
                {pageTitle}
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                {pageDescription}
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
            <form
              onSubmit={handleSubmit}
              className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
              noValidate
            >
              <fieldset className="flex flex-col">
                <legend className="sr-only">Course Information</legend>
                <h2 className="font-title text-title-md text-on-surface pb-3 mb-6 border-b border-border w-full">
                  Course Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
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
                      className={getInputStyle('courseName')}
                    />
                    {errors.courseName && (
                      <span className="font-label text-label-sm text-error">
                        {errors.courseName}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course ID
                    </span>
                    <input
                      type="text"
                      name="courseId"
                      value={displayedCourseId}
                      readOnly
                      className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring tabular-nums"
                    />
                  </label>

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
                      placeholder="e.g., WD-112"
                      className={getInputStyle('courseCode')}
                    />
                    {errors.courseCode && (
                      <span className="font-label text-label-sm text-error">
                        {errors.courseCode}
                      </span>
                    )}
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
                      className={getInputStyle('department')}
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

                  <div className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-md text-on-surface">
                      Assigned Trainer(s)
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {availableTrainers.length === 0 ? (
                        <span className="font-body text-body-sm text-text-muted">
                          No trainers available for this department (Not Assigned Yet).
                        </span>
                      ) : (
                        availableTrainers.map((trainer) => {
                          const isChecked = formData.trainerIds.includes(trainer.id);
                          return (
                            <label
                              key={trainer.id}
                              className={`inline-flex items-center gap-2 px-3 py-2 rounded border cursor-pointer font-body text-body-sm transition-colors ${
                                isChecked
                                  ? 'bg-primary text-on-primary border-primary'
                                  : 'bg-surface text-on-surface border-border hover:bg-surface-subtle'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  const nextTrainerIds = isChecked
                                    ? formData.trainerIds.filter((id) => id !== trainer.id)
                                    : [...formData.trainerIds, trainer.id];
                                  setFormData({
                                    ...formData,
                                    trainerIds: nextTrainerIds,
                                  });
                                }}
                                className="sr-only"
                              />
                              <span>{trainer.name}</span>
                            </label>
                          );
                        })
                      )}
                    </div>
                    <span className="font-body text-body-sm text-text-muted">
                      Leave all unselected for &ldquo;Not Assigned Yet&rdquo;, or select multiple trainers.
                    </span>
                  </div>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Duration
                    </span>
                    <select
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      required
                      className={getInputStyle('duration')}
                    >
                      <option value="">Select duration</option>
                      <option value="2 Months">2 Months</option>
                      <option value="3 Months">3 Months</option>
                      <option value="4 Months">4 Months</option>
                      <option value="5 Months">5 Months</option>
                      <option value="6 Months">6 Months</option>
                      <option value="8 Months">8 Months</option>
                    </select>
                    {errors.duration && (
                      <span className="font-label text-label-sm text-error">
                        {errors.duration}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Fee (₹)
                    </span>
                    <input
                      type="number"
                      name="fee"
                      min="0"
                      step="1"
                      value={formData.fee}
                      onChange={handleChange}
                      required
                      placeholder="e.g., 25000"
                      className={getInputStyle('fee')}
                    />
                    {errors.fee && (
                      <span className="font-label text-label-sm text-error">
                        {errors.fee}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Course Status
                    </span>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      required
                      className={getInputStyle('status')}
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
                      className={descriptionStyle}
                    />
                    {errors.description && (
                      <span className="font-label text-label-sm text-error">
                        {errors.description}
                      </span>
                    )}
                  </label>
                </div>
              </fieldset>

              {/* Form Buttons */}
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
                  <span>{submitButtonText}</span>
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
