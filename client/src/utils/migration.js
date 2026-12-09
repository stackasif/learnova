import {
  DEFAULT_INSTITUTE_SETTINGS,
  INITIAL_COURSES,
  INITIAL_TRAINERS,
  SCHEMA_VERSION,
  STORAGE_KEYS,
} from '../data/instituteData';

const LEGACY_DUMMY_TEACHER_IDS = new Set([
  'LRN-TCH-001',
  'LRN-TCH-002',
  'LRN-TCH-003',
  'LRN-TCH-004',
  'LRN-TCH-005',
  'LRN-TCH-006',
]);

const LEGACY_DUMMY_COURSE_IDS = new Set([
  'LRN-CRS-001',
  'LRN-CRS-002',
  'LRN-CRS-003',
  'LRN-CRS-004',
  'LRN-CRS-005',
  'LRN-CRS-006',
]);

function safeParseArray(rawValue) {
  if (!rawValue) return null;
  const parsed = JSON.parse(rawValue);
  if (!Array.isArray(parsed)) {
    throw new Error('Expected array in localStorage during migration.');
  }
  return parsed;
}

function findExactCourseByName(courses, rawName) {
  if (typeof rawName !== 'string') return null;
  const normalized = rawName.trim().toLowerCase();
  if (!normalized) return null;
  return courses.find((course) => course.name.trim().toLowerCase() === normalized) || null;
}

function createBackupSnapshot() {
  const keysToBackup = [
    STORAGE_KEYS.students,
    STORAGE_KEYS.trainers,
    STORAGE_KEYS.legacyTeachers,
    STORAGE_KEYS.courses,
    STORAGE_KEYS.attendance,
    STORAGE_KEYS.settings,
  ];

  const data = {};
  let hasAnyData = false;

  for (const key of keysToBackup) {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      data[key] = raw;
      hasAnyData = true;
    }
  }

  return { hasAnyData, data };
}

function restoreBackupSnapshot(backupData) {
  for (const [key, value] of Object.entries(backupData)) {
    localStorage.setItem(key, value);
  }
}

function migrateTrainers(legacyTeachersRaw, existingTrainersRaw) {
  if (existingTrainersRaw !== null) {
    return safeParseArray(existingTrainersRaw);
  }
  if (legacyTeachersRaw === null) {
    return null;
  }

  const legacyTeachers = safeParseArray(legacyTeachersRaw);
  const customTrainers = legacyTeachers
    .filter((teacher) => !LEGACY_DUMMY_TEACHER_IDS.has(teacher.id))
    .map((teacher, index) => {
      const nextNum = INITIAL_TRAINERS.length + index + 1;
      const newId = `LRN-TRN-${String(nextNum).padStart(3, '0')}`;
      const depts = Array.isArray(teacher.departments)
        ? teacher.departments
        : teacher.department
          ? [teacher.department]
          : [];

      return {
        ...teacher,
        id: newId,
        legacyTeacherId: teacher.id,
        departments: depts,
        specialization: teacher.subject || teacher.specialization || '',
      };
    });

  return [...customTrainers, ...INITIAL_TRAINERS];
}

function migrateCourses(existingCoursesRaw, migratedTrainers) {
  if (existingCoursesRaw === null) {
    return INITIAL_COURSES;
  }

  const existingCourses = safeParseArray(existingCoursesRaw);
  const trainerList = migratedTrainers || INITIAL_TRAINERS;

  // Preserve custom user-added courses (ignore old school dummy courses)
  const customCourses = existingCourses
    .filter((course) => {
      const isOldDummy =
        LEGACY_DUMMY_COURSE_IDS.has(course.id) &&
        !findExactCourseByName(INITIAL_COURSES, course.name);
      const matchesNewCatalog = Boolean(findExactCourseByName(INITIAL_COURSES, course.name));
      return !isOldDummy && !matchesNewCatalog;
    })
    .map((course, index) => {
      const nextNum = INITIAL_COURSES.length + index + 1;
      const matchedTrainer = course.assignedTeacher
        ? trainerList.find(
            (t) => t.name.trim().toLowerCase() === course.assignedTeacher.trim().toLowerCase()
          )
        : null;

      return {
        ...course,
        id: /^LRN-CRS-\d+$/.test(course.id)
          ? course.id
          : `LRN-CRS-${String(nextNum).padStart(3, '0')}`,
        trainerId: course.trainerId ?? (matchedTrainer ? matchedTrainer.id : null),
      };
    });

  return [...customCourses, ...INITIAL_COURSES];
}

function migrateStudents(existingStudentsRaw, courses) {
  if (existingStudentsRaw === null) {
    return null;
  }

  const existingStudents = safeParseArray(existingStudentsRaw);
  return existingStudents.map((student) => {
    // Already linked to a valid courseId in the new catalog
    if (student.courseId && courses.some((c) => c.id === student.courseId)) {
      return {
        ...student,
        legacyCourseName: student.legacyCourseName ?? null,
        migrationStatus: student.migrationStatus ?? null,
      };
    }

    const rawCourseName = student.legacyCourseName || student.course || '';
    const exactCourse = findExactCourseByName(courses, rawCourseName);

    if (exactCourse) {
      return {
        ...student,
        courseId: exactCourse.id,
        legacyCourseName: null,
        migrationStatus: null,
      };
    }

    // Do NOT guess unrelated courses: preserve record & flag Needs Review
    return {
      ...student,
      courseId: null,
      legacyCourseName: rawCourseName || null,
      migrationStatus: 'Needs Review',
    };
  });
}

function migrateAttendance(existingAttendanceRaw, courses, trainers) {
  if (existingAttendanceRaw === null) {
    return null;
  }

  const existingAttendance = safeParseArray(existingAttendanceRaw);
  const trainerList = trainers || INITIAL_TRAINERS;

  return existingAttendance.map((record) => {
    if (record.courseName && record.department && 'trainerName' in record) {
      return record;
    }

    const rawCourseName = record.courseName || record.course || '';
    const exactCourse = findExactCourseByName(courses, rawCourseName);
    const matchedTrainer =
      exactCourse && exactCourse.trainerId
        ? trainerList.find((t) => t.id === exactCourse.trainerId)
        : null;

    return {
      studentId: record.studentId,
      studentName: record.studentName,
      courseId: record.courseId ?? (exactCourse ? exactCourse.id : null),
      courseName: rawCourseName || 'Legacy Record',
      department: record.department ?? (exactCourse ? exactCourse.department : 'Needs Review'),
      trainerId: record.trainerId ?? (matchedTrainer ? matchedTrainer.id : null),
      trainerName:
        record.trainerName ?? (matchedTrainer ? matchedTrainer.name : 'Not Assigned Yet'),
      date: record.date,
      status: record.status,
      initials: record.initials,
      avatarStyle: record.avatarStyle,
    };
  });
}

function migrateSettings(existingSettingsRaw) {
  if (existingSettingsRaw === null) {
    return null;
  }

  const parsed = JSON.parse(existingSettingsRaw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Expected settings object in localStorage during migration.');
  }

  return {
    ...DEFAULT_INSTITUTE_SETTINGS,
    ...parsed,
    instituteName:
      parsed.instituteName || parsed.institutionName || DEFAULT_INSTITUTE_SETTINGS.instituteName,
    contactEmail: parsed.contactEmail || DEFAULT_INSTITUTE_SETTINGS.contactEmail,
  };
}

/**
 * Runs idempotent, non-destructive v1 -> v2 localStorage migration.
 * - Creates a backup snapshot in `learnova_v1_backup` before any write.
 * - Restores backup automatically if any step fails.
 * - Never re-runs once `learnova_schema_version === '2.0'`.
 */
export function runSafeMigration() {
  try {
    if (localStorage.getItem(STORAGE_KEYS.schemaVersion) === SCHEMA_VERSION) {
      return { status: 'already_migrated', migrated: false };
    }

    const { hasAnyData, data: backupData } = createBackupSnapshot();

    if (!hasAnyData) {
      localStorage.setItem(STORAGE_KEYS.schemaVersion, SCHEMA_VERSION);
      return { status: 'fresh_install', migrated: false };
    }

    // Save v1 backup once before modifying any key
    if (!localStorage.getItem(STORAGE_KEYS.v1Backup)) {
      localStorage.setItem(
        STORAGE_KEYS.v1Backup,
        JSON.stringify({
          backedUpAt: new Date().toISOString(),
          data: backupData,
        })
      );
    }

    // Step 1: Compute all migrated payloads in memory first
    const migratedTrainers = migrateTrainers(
      backupData[STORAGE_KEYS.legacyTeachers] ?? null,
      backupData[STORAGE_KEYS.trainers] ?? null
    );
    const migratedCourses = migrateCourses(
      backupData[STORAGE_KEYS.courses] ?? null,
      migratedTrainers
    );
    const migratedStudents = migrateStudents(
      backupData[STORAGE_KEYS.students] ?? null,
      migratedCourses
    );
    const migratedAttendance = migrateAttendance(
      backupData[STORAGE_KEYS.attendance] ?? null,
      migratedCourses,
      migratedTrainers
    );
    const migratedSettings = migrateSettings(backupData[STORAGE_KEYS.settings] ?? null);

    // Step 2: Commit all migrated payloads cleanly
    try {
      if (migratedTrainers !== null) {
        localStorage.setItem(STORAGE_KEYS.trainers, JSON.stringify(migratedTrainers));
      }
      if (migratedCourses !== null) {
        localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(migratedCourses));
      }
      if (migratedStudents !== null) {
        localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(migratedStudents));
      }
      if (migratedAttendance !== null) {
        localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(migratedAttendance));
      }
      if (migratedSettings !== null) {
        localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(migratedSettings));
      }
      localStorage.setItem(STORAGE_KEYS.schemaVersion, SCHEMA_VERSION);

      return { status: 'migrated', migrated: true };
    } catch (writeError) {
      // Roll back to pre-migration snapshot if any write fails
      restoreBackupSnapshot(backupData);
      return { status: 'failed', migrated: false, error: writeError.message };
    }
  } catch (error) {
    return { status: 'failed', migrated: false, error: error.message };
  }
}
