import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowBack, MdCheck } from 'react-icons/md';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useTrainers } from '../context/trainerContext';
import { useCourses } from '../context/courseContext';
import { DEPARTMENTS } from '../data/instituteData';

const INITIAL_FORM = {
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

function parseDisplayDateToISO(displayDate) {
  if (!displayDate) return '';
  const parsed = new Date(displayDate);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function mapTrainerToForm(trainer) {
  if (!trainer) return INITIAL_FORM;
  return {
    fullName: trainer.name || '',
    email: trainer.email || '',
    phone: trainer.phone || '',
    dob: trainer.dob || '',
    gender: trainer.gender || '',
    departments: Array.isArray(trainer.departments)
      ? trainer.departments
      : trainer.department
        ? [trainer.department]
        : [],
    specialization: trainer.specialization || trainer.subject || '',
    joiningDate: trainer.joiningDate || parseDisplayDateToISO(trainer.date),
    status: trainer.status === 'Inactive' ? 'inactive' : 'active',
  };
}

function validateForm(values, trainers, editingTrainerId) {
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
    const duplicateEmail = trainers.some(
      (trainer) =>
        trainer.id !== editingTrainerId &&
        trainer.email.trim().toLowerCase() === normalizedEmail
    );
    if (duplicateEmail) {
      errors.email = 'A trainer with this email address already exists.';
    }
  }

  const digitsOnly = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (
    !/^[\d\s()+-]+$/.test(values.phone.trim()) ||
    digitsOnly.length < 7 ||
    digitsOnly.length > 15
  ) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  }

  if (!values.dob) {
    errors.dob = 'Date of birth is required.';
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!Array.isArray(values.departments) || values.departments.length === 0) {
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
 * AddTrainer Page (Reused for both Add and Edit Trainer)
 * Supports multi-department selection, duplicate email prevention,
 * read-only LRN-TRN-XXX ID, and TrainerContext persistence.
 */
function AddTrainer() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { trainers, nextTrainerId, addTrainer, updateTrainer } = useTrainers();
  const { courses, assignTrainerToCourses } = useCourses();

  const isEditMode = Boolean(id);
  const existingTrainer = isEditMode ? trainers.find((trainer) => trainer.id === id) : null;

  const [formData, setFormData] = useState(() =>
    isEditMode ? mapTrainerToForm(existingTrainer) : INITIAL_FORM
  );
  const [selectedCourseIds, setSelectedCourseIds] = useState(() =>
    isEditMode && existingTrainer
      ? courses
          .filter((course) => course.trainerId === existingTrainer.id)
          .map((course) => course.id)
      : []
  );
  const [errors, setErrors] = useState({});

  const availableCourses =
    formData.departments.length > 0
      ? courses.filter((course) => formData.departments.includes(course.department))
      : [];

  const clearFieldError = (fieldName) => {
    if (errors[fieldName]) {
      setErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[fieldName];
        return nextErrors;
      });
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const handleDepartmentToggle = (dept) => {
    const exists = formData.departments.includes(dept);
    const nextDepartments = exists
      ? formData.departments.filter((item) => item !== dept)
      : [...formData.departments, dept];

    setFormData((prev) => ({ ...prev, departments: nextDepartments }));
    setSelectedCourseIds((prev) =>
      prev.filter((courseId) => {
        const course = courses.find((c) => c.id === courseId);
        return course && nextDepartments.includes(course.department);
      })
    );
    clearFieldError('departments');
  };

  const handleCourseToggle = (courseId) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((item) => item !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validateForm(
      formData,
      trainers,
      isEditMode && existingTrainer ? existingTrainer.id : null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (isEditMode && existingTrainer) {
      updateTrainer(existingTrainer.id, formData);
      assignTrainerToCourses(existingTrainer.id, selectedCourseIds);
      navigate('/trainers', {
        state: {
          successMessage: `Trainer "${formData.fullName.trim()}" (${existingTrainer.id}) updated successfully.`,
        },
      });
      return;
    }

    const createdTrainer = addTrainer(formData);
    assignTrainerToCourses(createdTrainer.id, selectedCourseIds);
    navigate('/trainers', {
      state: {
        successMessage: `Trainer "${createdTrainer.name}" (${createdTrainer.id}) added successfully.`,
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
          title="Trainers"
          subtitle={
            isEditMode
              ? 'Update existing trainer record details.'
              : 'Add a new trainer record to Learnova.'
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
                to="/trainers"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-text-secondary hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
              >
                <MdArrowBack className="text-[18px]" aria-hidden="true" />
                <span>Back to Trainers</span>
              </Link>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                {isEditMode ? 'Edit Trainer' : 'Add New Trainer'}
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                {isEditMode
                  ? 'Update trainer details and department assignments.'
                  : 'Enter trainer details to create a new trainer record.'}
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
                      placeholder="trainer@learnova.edu"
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
                      placeholder="+91 98111 00000"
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
                      value={isEditMode ? existingTrainer.id : nextTrainerId}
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
                      className={getFieldClass('specialization')}
                    />
                    {errors.specialization && (
                      <span className="font-label text-label-sm text-error">
                        {errors.specialization}
                      </span>
                    )}
                  </label>

                  {/* Multi-select Department Checkboxes */}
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
                        const checked = formData.departments.includes(dept);
                        return (
                          <label
                            key={dept}
                            className="inline-flex items-center gap-gutter-sm cursor-pointer select-none px-2 py-1.5 rounded hover:bg-surface"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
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

                  {/* Multi-select Assigned Courses */}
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
                          const checked = selectedCourseIds.includes(course.id);
                          return (
                            <label
                              key={course.id}
                              className="inline-flex items-center gap-gutter-sm cursor-pointer select-none px-2 py-1.5 rounded hover:bg-surface"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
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
                      className={getFieldClass('joiningDate')}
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
                  <span>{isEditMode ? 'Update Trainer' : 'Save Trainer'}</span>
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
