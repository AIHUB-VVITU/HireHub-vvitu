/**
 * Phase 1 E2E catalog — maps qa-id to professional test documentation.
 * Used by specs (annotations) and HireHub-QA-Phase1.html reporter.
 */
export const QA_PHASE1_CATALOG = {
  'QA-PUB-01': {
    area: 'Public / routing',
    hireHubFlow: 'Landing → Select your role (all personas)',
    purpose:
      'Confirm anonymous users can reach the role picker and see Student, CDS Member, Director, and Counselor entry points.',
    why: 'Wrong routing blocks every OAuth login path; this is the first gate before Microsoft/Google sign-in.',
    expected:
      'Home loads with HireHub branding; Select your role shows four role headings; no auth required.',
    preconditions: 'Frontend on :5173; no Mongo required.',
  },
  'QA-PUB-02': {
    area: 'Docs portal',
    hireHubFlow: 'In-app documentation (`/docs`)',
    purpose: 'Verify embedded documentation shell loads for students and staff.',
    why: 'Docs are linked from marketing/landing; broken docs erode trust during placement season.',
    expected: 'Body contains HireHub / documentation intro text.',
    preconditions: 'Frontend only.',
  },
  'QA-PUB-03': {
    area: 'Student auth UX',
    hireHubFlow: 'Student login — Microsoft OAuth only',
    purpose: 'Ensure students see college OAuth messaging (no password form in production policy).',
    why: 'HireHub enforces STUDENT_ONBOARDING_REQUIRE_OAUTH_ONLY; UI must not imply password login.',
    expected: 'Copy mentions Microsoft, OAuth, college, or VVIT.',
    preconditions: 'Frontend only.',
  },
  'QA-PUB-04': {
    area: 'CDS auth UX',
    hireHubFlow: 'CDS Member login — Google OAuth only',
    purpose: 'Ensure CDS members see Google sign-in for placement team.',
    why: 'CDC_ONBOARDING_REQUIRE_GOOGLE_ONLY; wrong provider confuses coordinators.',
    expected: 'CDS Member sign-in visible; Google mentioned on page.',
    preconditions: 'Frontend only.',
  },
  'QA-API-01': {
    area: 'Backend health',
    hireHubFlow: 'FastAPI OpenAPI `/docs`',
    purpose: 'Confirm API process is up before authenticated journeys.',
    why: 'Frontend drives/applications break with 500s if API is down.',
    expected: 'HTTP 200 from GET /docs.',
    preconditions: 'Backend :8000 + Mongo.',
  },
  'QA-API-02': {
    area: 'API security',
    hireHubFlow: 'CDC applicants list RBAC',
    purpose: 'Applicants endpoint must reject unauthenticated access.',
    why: 'Prevents leaking student PII on placement drives.',
    expected: 'GET applicants without JWT returns 401, 403, or 422.',
    preconditions: 'Backend running.',
  },
  'QA-CDC-01': {
    area: 'CDS member dashboard',
    hireHubFlow: 'O-18 onboarding gate → `/cdc/jobs`',
    purpose: 'CDS member sees Placement Drives management after onboarding-complete session.',
    why: 'Core CDS workflow: browse/create/manage drives.',
    expected: 'Heading "Placement Drives" (exact); metrics chips; drive list or empty state.',
    preconditions: 'Mongo + seed `cdc@vvit.net`; minted JWT with onboardingStatus=active.',
  },
  'QA-STU-01': {
    area: 'Student dashboard',
    hireHubFlow: 'Student home → `/student/drives`',
    purpose: 'Student catalog loads with drive metrics.',
    why: 'Primary student journey before Apply.',
    expected: 'Placement Drives hero; Total Drives chip visible.',
    preconditions: 'Mongo + `student@vvit.net` mint session.',
  },
  'QA-STU-02': {
    area: 'Student applications',
    hireHubFlow: 'My Applications list',
    purpose: 'Student can open applications history shell.',
    why: 'Tracks applied drives and statuses post-apply.',
    expected: 'Heading "My Applications".',
    preconditions: 'Minted student session.',
  },
  'QA-DIR-01': {
    area: 'Director approvals',
    hireHubFlow: 'Director → Pending approvals queue',
    purpose: 'Director can open drive approval workspace.',
    why: 'Member-submitted drives require director approve/reject (governance).',
    expected: 'Drive Approvals heading; Pending tab.',
    preconditions: 'Minted `director@vvit.net` with CDC onboarding complete.',
  },
  'QA-DIR-02': {
    area: 'Director drives',
    hireHubFlow: 'Director → `/director/drives`',
    purpose: 'Director sees same placement drives view as CDS for oversight.',
    why: 'Directors monitor active/pending drives without re-login as member.',
    expected: 'Placement Drives heading (exact).',
    preconditions: 'Director mint session.',
  },
  'QA-CDC-02': {
    area: 'CDS create drive',
    hireHubFlow: 'Create job notification form',
    purpose: 'CDS can open create-drive wizard (company section).',
    why: 'New placement notifications start here before director approval.',
    expected: 'Company section/label visible on create-job page.',
    preconditions: 'CDC mint session; onboarding complete.',
  },
};

export function getCatalogEntry(qaId) {
  return QA_PHASE1_CATALOG[qaId] || null;
}
