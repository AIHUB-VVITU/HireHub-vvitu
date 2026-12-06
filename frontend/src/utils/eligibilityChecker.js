/**
 * Check if a student is eligible for a placement drive.
 * Keep in sync with backend/shared/utils/eligibility.py (S1).
 * @param {Object} student - Student object with profile details
 * @param {Object} criteria - Eligibility criteria from drive
 * @returns {Object} - { isEligible: boolean, reasons: string[] }
 */

const canonicalizeBranch = (b) => {
  if (!b) return '';
  // CSM and AIML are separate branches — do not alias
  return String(b).trim().toUpperCase();
};

const canonicalizeGender = (raw) => {
  const value = String(raw || '').trim().toLowerCase();
  if (!value || ['all', 'any', 'all genders', 'n/a', 'na', 'none'].includes(value)) return '';
  if (['m', 'male', 'man', 'boy', 'males'].includes(value)) return 'male';
  if (['f', 'female', 'woman', 'girl', 'females', 'w'].includes(value)) return 'female';
  if (['t', 'tg', 'trans', 'transgender'].includes(value)) return 'transgender';
  if (['other', 'non-binary', 'nonbinary', 'nb'].includes(value)) return 'other';
  return value;
};

const canonicalizeYear = (raw) => {
  const value = String(raw || '').trim().toLowerCase();
  if (!value) return '';
  if (['1', '1st', 'first', 'first year', '1st year', 'year 1'].includes(value)) return '1st Year';
  if (['2', '2nd', 'second', 'second year', '2nd year', 'year 2'].includes(value)) return '2nd Year';
  if (['3', '3rd', 'third', 'third year', '3rd year', 'year 3'].includes(value)) return '3rd Year';
  if (['4', '4th', 'final', 'final year', '4th year', 'year 4'].includes(value)) return 'Final Year';
  return String(raw).trim();
};

export const checkEligibility = (student, criteria) => {
  if (!student) {
    return { isEligible: false, reasons: ['Invalid student or criteria data'] };
  }
  if (criteria == null) {
    criteria = {};
  }
  if (typeof criteria === 'string') {
    return { isEligible: false, reasons: ['Invalid eligibility criteria on drive'] };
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

  const branchListIncludes = (list, branch) => {
    const normalizedList = normalizeList(list).map(canonicalizeBranch);
    const target = canonicalizeBranch(branch);
    return Boolean(target) && normalizedList.includes(target);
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
  const allowedYears = normalizeList(criteria.allowedYears || criteria.year || []).map(canonicalizeYear);
  const currentYear = canonicalizeYear(student.currentYear || student.year);
  if (allowedYears.length > 0 && currentYear && !allowedYears.includes(currentYear)) {
    reasons.push(
      `Year not eligible (Allowed: ${allowedYears.join(', ')})`
    );
  }

  // Gender: only enforce when student gender is known (profile may not collect it yet)
  const studentGender = canonicalizeGender(student.gender || student.sex);
  try {
    const allowed = criteria.genderEligibility;
    if (Array.isArray(allowed)) {
      const allowedSet = new Set(
        allowed.map((g) => canonicalizeGender(g)).filter(Boolean)
      );
      if (allowedSet.size > 0 && studentGender && !allowedSet.has(studentGender)) {
        const softOk =
          ['other', 'transgender'].includes(studentGender)
          && (allowedSet.has('other') || allowedSet.has('transgender'));
        if (!softOk) {
          reasons.push(`Gender not eligible (Allowed: ${allowed.join(', ')})`);
        }
      }
    } else if (typeof allowed === 'string' && allowed.trim() !== '') {
      const genderEligibility = canonicalizeGender(allowed);
      if (
        genderEligibility
        && studentGender
        && genderEligibility !== studentGender
      ) {
        const softOk =
          ['other', 'transgender'].includes(studentGender)
          && ['other', 'transgender'].includes(genderEligibility);
        if (!softOk) {
          reasons.push(`Gender not eligible (Allowed: ${criteria.genderEligibility})`);
        }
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

export { canonicalizeBranch, canonicalizeGender, canonicalizeYear };

export const branchListIncludes = (list, branch) => {
  const normalizedList = (Array.isArray(list) ? list : (typeof list === 'string' ? list.split(',') : []))
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .map(canonicalizeBranch);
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

  const completedFields = requiredFields.filter((field) => {
    const value = student[field];
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    return value !== null && value !== undefined && value !== '';
  });

  return Math.round((completedFields.length / requiredFields.length) * 100);
};
