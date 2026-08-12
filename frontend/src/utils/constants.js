// ===============================
// APPLICATION STATUS
// ===============================
export const APPLICATION_STATUS = {
  APPLIED: 'applied',
  SHORTLISTED: 'shortlisted',
  INTERVIEW: 'interview',
  SELECTED: 'selected',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

export const APPLICATION_STATUS_LABELS = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  selected: 'Selected',
  rejected: 'Not Selected',
  withdrawn: 'Withdrawn',
};

export const APPLICATION_STATUS_COLORS = {
  applied: 'info',
  shortlisted: 'primary',
  interview: 'warning',
  selected: 'success',
  rejected: 'error',
  withdrawn: 'default',
};

// ===============================
// DOCUMENTS
// ===============================
export const DOCUMENT_TYPES = {
  RESUME: 'resume',
  TENTH: '10th_marksheet',
  TWELFTH: '12th_marksheet',
  DEGREE: 'degree',
  AADHAR: 'aadhar',
  PAN: 'pan',
  PHOTO: 'photo',
  OTHER: 'other',
};

export const DOCUMENT_TYPE_LABELS = {
  resume: 'Resume',
  '10th_marksheet': '10th Marksheet',
  '12th_marksheet': '12th Marksheet',
  degree: 'Degree / Diploma',
  aadhar: 'Aadhar Card',
  pan: 'PAN Card',
  photo: 'Passport Photo',
  other: 'Other',
};

export const VERIFICATION_STATUS = {
  pending: 'pending',
  verified: 'verified',
  rejected: 'rejected',
};

// ===============================
// NOTIFICATIONS
// ===============================
export const NOTIFICATION_TYPES = {
  DRIVE: 'drive',
  APPLICATION: 'application',
  ANNOUNCEMENT: 'announcement',
  INTERVIEW: 'interview',
  GENERAL: 'general',
};

// ===============================
// CALENDAR EVENTS
// ===============================
export const EVENT_TYPES = {
  APTITUDE: 'aptitude_test',
  TECHNICAL: 'technical_test',
  INTERVIEW: 'interview',
  PPT: 'ppt',
  DEADLINE: 'deadline',
  DOCUMENT: 'document_verification',
  OTHER: 'other',
};

export const EVENT_TYPE_COLORS = {
  aptitude_test: '#3B82F6',
  technical_test: '#8B5CF6',
  interview: '#F59E0B',
  ppt: '#10B981',
  deadline: '#EF4444',
  document_verification: '#6366F1',
  other: '#6B7280',
};

// ===============================
// ACADEMICS
// ===============================
export const BRANCHES = {
  CSE: 'CSE',
  IT: 'IT',
  ECE: 'ECE',
  EEE: 'EEE',
  MECH: 'MECH',
  CIVIL: 'CIVIL',
  CSM: 'CSM',
  AIML: 'AIML',
};

export const ACADEMIC_YEARS = {
  FIRST: '1st Year',
  SECOND: '2nd Year',
  THIRD: '3rd Year',
  FINAL: 'Final Year',
};

// ===============================
// PRIORITY
// ===============================
export const PRIORITY_LEVELS = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

export const PRIORITY_COLORS = {
  high: 'error',
  medium: 'warning',
  low: 'info',
};

// ===============================
// STORAGE KEYS (MATCH apiClient)
// ===============================
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  USER: 'user',
  THEME_MODE: 'themeMode',
};

// ===============================
// QUERY KEYS (React Query)
// ===============================
export const QUERY_KEYS = {
  DRIVES: 'drives',
  DRIVE_DETAIL: 'drive',
  APPLICATIONS: 'myApplications',
  APPLICATION_DETAIL: 'application',
  ANNOUNCEMENTS: 'announcements',
  NOTIFICATIONS: 'notifications',
  DOCUMENTS: 'documents',
  CALENDAR_EVENTS: 'calendar_events',
  PROFILE: 'profile',
};

// ===============================
// APP CONFIG
// ===============================
export const APP_CONFIG = {
  APP_NAME: 'Hire Hub | VVIT',
  TAGLINE: 'Precision in Placement. Excellence in Careers.',
  COLLEGE: 'Vasireddy Venkatadri Institute of Technology',
  DEFAULT_PAGE_SIZE: 10,
  TOAST_DURATION: 3000,
};
