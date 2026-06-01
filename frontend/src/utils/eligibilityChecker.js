/**
 * Check if a student is eligible for a placement drive
 * @param {Object} student - Student object with profile details
 * @param {Object} criteria - Eligibility criteria from drive
 * @returns {Object} - { isEligible: boolean, reasons: string[] }
 */
export const checkEligibility = (student, criteria) => {
  if (!student || !criteria) {
    return { isEligible: false, reasons: ['Invalid student or criteria data'] };
  }

  const reasons = [];

  const normalizeList = (value) => {
    if (Array.isArray(value)) {
      return value.map((item) => String(item || '').trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
      return value.split(',').map((item) => item.trim()).filter(Boolean);
    }
    return [];
  };

  const canonicalizeBranch = (b) => {
    if (!b) return '';
    const code = String(b).trim().toUpperCase();
    // Treat AIML as alias of CSM for matching purposes
    if (code === 'AIML') return 'CSM';
    return code;
  };

  const branchListIncludes = (list, branch) => {
    const normalizedList = normalizeList(list).map(canonicalizeBranch);
    const target = canonicalizeBranch(branch);
    return normalizedList.includes(target);
  };

  const normalizeCgpa = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  // Check branch eligibility
  const branches = normalizeList(criteria.branches);
  if (branches.length > 0 && student.branch && !branchListIncludes(branches, student.branch)) {
    reasons.push(
      `Branch not eligible (Allowed: ${branches.join(', ')})`
    );
  }

  // Check CGPA requirement
  const minCGPA = normalizeCgpa(criteria.minCGPA ?? criteria.minCgpa ?? criteria.cgpa ?? 0);
  const studentCGPA = normalizeCgpa(student.cgpa || 0);
  if (minCGPA > 0 && studentCGPA < minCGPA) {
    reasons.push(
      `CGPA below minimum (Required: ${minCGPA}, Your CGPA: ${studentCGPA})`
    );
  }

  // Check total backlogs
  const maxBacklogs = criteria.maxBacklogs ?? Infinity;
  const studentBacklogs = student.backlogs || 0;
  if (maxBacklogs !== Infinity && studentBacklogs > maxBacklogs) {
    reasons.push(
      `Backlogs exceed limit (Max: ${maxBacklogs}, Your Backlogs: ${studentBacklogs})`
    );
  }

  // Check active backlogs
  const maxActiveBacklogs = criteria.maxActiveBacklogs ?? Infinity;
  const studentActiveBacklogs = student.activeBacklogs || 0;
  if (maxActiveBacklogs !== Infinity && studentActiveBacklogs > maxActiveBacklogs) {
    reasons.push(
      `Active backlogs exceed limit (Max: ${maxActiveBacklogs}, Your Active: ${studentActiveBacklogs})`
    );
  }

  // Check year/batch eligibility
  const allowedYears = normalizeList(criteria.allowedYears || criteria.year || []);
  const currentYear = student.currentYear || student.year;
  if (allowedYears.length > 0 && currentYear && !allowedYears.includes(currentYear)) {
    reasons.push(
      `Year not eligible (Allowed: ${allowedYears.join(', ')})`
    );
  }

  // Gender eligibility may be an array (multi-select) or a legacy string
  const studentGender = String(student.gender || student.sex || '').trim().toLowerCase();
  try {
    const allowed = criteria.genderEligibility;
    if (Array.isArray(allowed)) {
      const allowedSet = new Set(allowed.map(g => String(g || '').trim().toLowerCase()).filter(Boolean));
      if (allowedSet.size > 0) {
        if (!studentGender) {
          reasons.push('Complete your profile gender to verify eligibility');
        } else if (!allowedSet.has(studentGender)) {
          reasons.push(`Gender not eligible (Allowed: ${allowed.join(', ')})`);
        }
      }
    } else if (typeof allowed === 'string' && allowed.trim() !== '') {
      const genderEligibility = allowed.trim().toLowerCase();
      if (genderEligibility !== 'all' && studentGender && genderEligibility !== studentGender) {
        reasons.push(`Gender not eligible (Allowed: ${criteria.genderEligibility})`);
      }
    }
  } catch (e) {
    // ignore and assume no gender restriction
  }

  return {
    isEligible: reasons.length === 0,
    reasons
  };
};

export const canonicalizeBranch = (b) => {
  if (!b) return '';
  const code = String(b).trim().toUpperCase();
  if (code === 'AIML') return 'CSM';
  return code;
};

export const branchListIncludes = (list, branch) => {
  const normalizedList = (Array.isArray(list) ? list : (typeof list === 'string' ? list.split(',') : [])).map(item => String(item || '').trim()).filter(Boolean).map(canonicalizeBranch);
  return normalizedList.includes(canonicalizeBranch(branch));
};

/**
 * Check if a drive's deadline has passed
 * @param {string} deadline - ISO date string
 * @returns {boolean}
 */
export const isDeadlinePassed = (deadline) => {
  return new Date(deadline) < new Date();
};

/**
 * Get eligibility status color
 * @param {boolean} isEligible
 * @returns {string} - MUI color name
 */
export const getEligibilityColor = (isEligible) => {
  return isEligible ? 'success' : 'error';
};

/**
 * Calculate profile completion percentage
 * @param {Object} student - Student object
 * @returns {number} - Percentage (0-100)
 */
export const calculateProfileCompletion = (student) => {
  const requiredFields = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'rollNumber',
    'branch',
    'cgpa',
    'resume',
    'address',
    'skills'
  ];

  const completedFields = requiredFields.filter(field => {
    const value = student[field];
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    return value !== null && value !== undefined && value !== '';
  });

  return Math.round((completedFields.length / requiredFields.length) * 100);
};
