import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';
import { useTrainers } from '../../context/trainerContext';
import { useCourses } from '../../context/courseContext';
import { DEPARTMENTS } from '../../data/instituteData';
import { getCourseTrainerIds } from '../../utils/courseHelpers';

// Default empty values for a new trainer
const EMPTY_TRAINER_FORM = {
  fullName: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  departments: [],
  specialization: '',
  joiningDate: '',
  status: 'active',
};

// Convert display date like "Aug 12, 2022" to input date format "2022-08-12"
function convertDateToInputFormat(displayDate) {
  if (!displayDate) return '';
  const parsed = new Date(displayDate);
  if (Number.isNaN(parsed.getTime())) return '';

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Fill the form with existing trainer details when editing
function createFormValues(trainer) {
  if (!trainer) {
    return EMPTY_TRAINER_FORM;
  }

  let savedDepartments = [];
  if (Array.isArray(trainer.departments)) {
    savedDepartments = trainer.departments;
  } else if (trainer.department) {
    savedDepartments = [trainer.department];
  }

  let savedDate = trainer.joiningDate;
  if (!savedDate) {
    savedDate = convertDateToInputFormat(trainer.date);
  }

  let savedStatus = 'active';
  if (trainer.status === 'Inactive') {
    savedStatus = 'inactive';
  }

  return {
    fullName: trainer.name || '',
    email: trainer.email || '',
    phone: trainer.phone || '',
    dob: trainer.dob || '',
    gender: trainer.gender || '',
    departments: savedDepartments,
    specialization: trainer.specialization || trainer.subject || '',
    joiningDate: savedDate,
    status: savedStatus,
  };
}

// Check all trainer fields and return an object of error messages
function validateTrainerForm(values, trainers, editingTrainerId) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }

  const normalizedEmail = values.email.trim().toLowerCase();
  if (!normalizedEmail) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  } else {
    const emailAlreadyExists = trainers.some(
      (trainer) =>
        trainer.id !== editingTrainerId &&
        trainer.email.trim().toLowerCase() === normalizedEmail
    );
    if (emailAlreadyExists) {
      errors.email = 'A trainer with this email address already exists.';
    }
  }

  const phoneDigits = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  }

  if (!values.dob) {
    errors.dob = 'Date of birth is required.';
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (values.departments.length === 0) {
    errors.departments = 'Please select at least one department.';
  }

  if (!values.specialization.trim()) {
    errors.specialization = 'Specialization is required.';
  }

  if (!values.joiningDate) {
    errors.joiningDate = 'Joining date is required.';
  }

  if (!values.status) {
    errors.status = 'Please select a trainer status.';
  }

  return errors;
}

/**
 * AddTrainer Page
 * Used for both adding a new trainer (/trainers/add) and editing (/trainers/edit/:id).
 */
function AddTrainer() {
  // Sidebar open/close state for mobile screens
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Read trainer ID from URL (if present, we are in Edit mode)
  const { id } = useParams();
  const navigate = useNavigate();

  // Read data and functions from React Contexts
  const { trainers, nextTrainerId, addTrainer, updateTrainer } = useTrainers();
  const { courses, assignTrainerToCourses } = useCourses();

  const isEditMode = Boolean(id);
  let existingTrainer = null;
  if (isEditMode) {
    existingTrainer = trainers.find((trainer) => trainer.id === id) || null;
  }

  // Prepare initial form values and initially assigned course IDs
  const initialValues = isEditMode
    ? createFormValues(existingTrainer)
    : EMPTY_TRAINER_FORM;

  let initialCourseIds = [];
  if (isEditMode && existingTrainer) {
    initialCourseIds = courses
      .filter((course) => getCourseTrainerIds(course).includes(existingTrainer.id))
      .map((course) => course.id);
  }

  const [formData, setFormData] = useState(initialValues);
  const [selectedCourseIds, setSelectedCourseIds] = useState(initialCourseIds);
  const [errors, setErrors] = useState({});

  // Show courses that belong to the selected departments
  let availableCourses = [];
  if (formData.departments.length > 0) {
    availableCourses = courses.filter((course) =>
      formData.departments.includes(course.department)
    );
  }

  // Remove error message for a single field
  function clearFieldError(fieldName) {
    if (errors[fieldName]) {
      const updatedErrors = { ...errors };
      delete updatedErrors[fieldName];
      setErrors(updatedErrors);
    }
  }

  // Update text/select input values
  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setFormData({
      ...formData,
      [fieldName]: fieldValue,
    });
    clearFieldError(fieldName);
  }

  // Check or uncheck a department checkbox
  function handleDepartmentToggle(departmentName) {
    const isAlreadySelected = formData.departments.includes(departmentName);

    let updatedDepartments = [];
    if (isAlreadySelected) {
      updatedDepartments = formData.departments.filter((item) => item !== departmentName);
    } else {
      updatedDepartments = [...formData.departments, departmentName];
    }

    setFormData({
      ...formData,
      departments: updatedDepartments,
    });

    // Keep only selected courses that still belong to the remaining departments
    const validCourseIds = selectedCourseIds.filter((courseId) => {
      const course = courses.find((c) => c.id === courseId);
      return course && updatedDepartments.includes(course.department);
    });
    setSelectedCourseIds(validCourseIds);

    clearFieldError('departments');
  }

  // Check or uncheck a course checkbox
  function handleCourseToggle(courseId) {
    const isAlreadySelected = selectedCourseIds.includes(courseId);

    if (isAlreadySelected) {
      setSelectedCourseIds(selectedCourseIds.filter((item) => item !== courseId));
    } else {
      setSelectedCourseIds([...selectedCourseIds, courseId]);
    }
  }

  // Validate and save/update the trainer record + assigned courses via backend API
  async function handleSubmit(event) {
    event.preventDefault();

    const editingId = isEditMode && existingTrainer ? existingTrainer.id : null;
    const validationErrors = validateTrainerForm(formData, trainers, editingId);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      if (isEditMode && existingTrainer) {
        await updateTrainer(existingTrainer.id, {
          ...formData,
          assignedCourseIds: selectedCourseIds,
        });
        await assignTrainerToCourses(existingTrainer.id, selectedCourseIds);
        navigate('/trainers', {
          state: {
            successMessage: `Trainer "${formData.fullName.trim()}" (${existingTrainer.id}) updated successfully.`,
          },
        });
        return;
      }

      const createdTrainer = await addTrainer({
        ...formData,
        assignedCourseIds: selectedCourseIds,
      });
      await assignTrainerToCourses(createdTrainer.id, selectedCourseIds);
      navigate('/trainers', {
        state: {
          successMessage: `Trainer "${createdTrainer.name}" (${createdTrainer.id}) added successfully.`,
        },
      });
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to save trainer.' });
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
    ? 'Update existing trainer record details.'
    : 'Add a new trainer record to Learnova.';
  const pageTitle = isEditMode ? 'Edit Trainer' : 'Add New Trainer';
  const pageDescription = isEditMode
    ? 'Update trainer details and department assignments.'
    : 'Enter trainer details to create a new trainer record.';
  const displayedTrainerId =
    isEditMode && existingTrainer ? existingTrainer.id : nextTrainerId;
  const submitButtonText = isEditMode ? 'Update Trainer' : 'Save Trainer';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-off-white text-on-off-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title="Trainers"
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
                to="/trainers"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-text-secondary hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
              >
                <MdArrowBack className="text-[18px]" aria-hidden="true" />
                <span>Back to Trainers</span>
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

          {isEditMode && !existingTrainer ? (
            <div className="bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col items-start gap-gutter-md">
              <p className="font-body text-body-md text-on-surface">
                Trainer record <span className="font-label">{id}</span> was not found.
              </p>
              <Link
                to="/trainers"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover"
              >
                Return to Trainers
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
                      className={getInputStyle('fullName')}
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
                      placeholder="trainer@learnova.edu"
                      inputMode="email"
                      className={getInputStyle('email')}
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
                      placeholder="+91 98111 00000"
                      inputMode="tel"
                      className={getInputStyle('phone')}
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
                      className={getInputStyle('dob')}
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
                      className={getInputStyle('gender')}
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
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Trainer ID
                    </span>
                    <input
                      type="text"
                      name="trainerId"
                      value={displayedTrainerId}
                      readOnly
                      className="w-full h-11 px-3.5 rounded border border-border bg-off-white text-text-secondary font-body text-body-sm cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Specialization
                    </span>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Full Stack MERN & Node JS"
                      className={getInputStyle('specialization')}
                    />
                    {errors.specialization && (
                      <span className="font-label text-label-sm text-error">
                        {errors.specialization}
                      </span>
                    )}
                  </label>

                  {/* Department Checkboxes */}
                  <div className="flex flex-col gap-gutter-xs md:col-span-2">
                    <span className="font-label text-label-md text-on-surface">
                      Department(s)
                    </span>
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm p-3 rounded border bg-off-white ${
                        errors.departments ? 'border-error' : 'border-border'
                      }`}
                    >
                      {DEPARTMENTS.map((dept) => {
                        const isChecked = formData.departments.includes(dept);
                        return (
                          <label
                            key={dept}
                            className="inline-flex items-center gap-gutter-sm cursor-pointer select-none px-2 py-1.5 rounded hover:bg-surface"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleDepartmentToggle(dept)}
                              className="w-4 h-4 rounded-sm border-border-strong text-primary focus:ring-focus-ring focus:ring-offset-0"
                            />
                            <span className="font-body text-body-sm text-on-surface">
                              {dept}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {errors.departments && (
                      <span className="font-label text-label-sm text-error">
                        {errors.departments}
                      </span>
                    )}
                  </div>

                  {/* Assigned Courses Checkboxes */}
                  <div className="flex flex-col gap-gutter-xs md:col-span-2">
                    <span className="font-label text-label-md text-on-surface">
                      Assigned Courses (Optional)
                    </span>
                    {availableCourses.length === 0 ? (
                      <p className="font-body text-body-sm text-text-secondary p-3 rounded border border-border bg-off-white">
                        Select one or more departments above to assign courses.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm p-3 rounded border border-border bg-off-white max-h-56 overflow-y-auto">
                        {availableCourses.map((course) => {
                          const isChecked = selectedCourseIds.includes(course.id);
                          return (
                            <label
                              key={course.id}
                              className="inline-flex items-center gap-gutter-sm cursor-pointer select-none px-2 py-1.5 rounded hover:bg-surface"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleCourseToggle(course.id)}
                                className="w-4 h-4 rounded-sm border-border-strong text-primary focus:ring-focus-ring focus:ring-offset-0"
                              />
                              <span className="font-body text-body-sm text-on-surface">
                                {course.name}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>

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
                      className={getInputStyle('joiningDate')}
                    />
                    {errors.joiningDate && (
                      <span className="font-label text-label-sm text-error">
                        {errors.joiningDate}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Trainer Status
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
                </div>
              </fieldset>

              {/* Form Buttons */}
              <div className="pt-gutter-lg border-t border-border flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-md">
                <Link
                  to="/trainers"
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

export default AddTrainer;
