/** Phase 2 E2E — workflow / data-changing journeys */
export const QA_PHASE2_CATALOG = {
  'QA-P2-01': {
    area: 'Director governance',
    hireHubFlow: 'CDS submit → Pending → Director approve → Active',
    purpose: 'Validate director can approve a member-submitted drive from the pending queue.',
    why: 'Without approval, drives never reach students; placement season stalls.',
    expected:
      'Pending tab lists QA P2 Pending Corp; Approve Drive succeeds; drive leaves pending queue.',
    preconditions: 'Mongo + API; seed creates pending drive via CDS API.',
  },
  'QA-P2-02': {
    area: 'Student apply (internal)',
    hireHubFlow: 'Active internal drive → Apply Now → Confirm Application',
    purpose: 'Eligible student completes internal apply and sees confirmation.',
    why: 'Core student outcome; broken apply blocks all on-campus placements.',
    expected: 'Apply modal accepts terms; submission succeeds; Applied state or applications list reflects apply.',
    preconditions: 'Seed active internal drive QA P2 Internal Corp.',
  },
  'QA-P2-03': {
    area: 'External apply + proof',
    hireHubFlow: 'External drive → redirect logged → Confirm I applied + email screenshot',
    purpose: 'Student submits external self-report with mandatory email proof image.',
    why: 'External drives must not mark applied on link click alone; proof is audit evidence.',
    expected: 'Confirm modal accepts PNG; proof submitted state; CDS can open proof evidence.',
    preconditions: 'Seed external drive; API pre-logs redirect for student.',
  },
  'QA-P2-04': {
    area: 'CDS oversight',
    hireHubFlow: 'CDC expand drive → applicants table → Proof column',
    purpose: 'CDS member can view external application proof for auditing.',
    why: 'Placement cell verifies students actually applied on company site.',
    expected: 'Expanded drive shows applicants; Proof control visible for external track with proof.',
    preconditions: 'Student proof submitted on QA P2 External Corp.',
  },
  'QA-P2-05': {
    area: 'Final results (CDS)',
    hireHubFlow: 'CDC expand drive → View Final Results',
    purpose: 'CDS can open final selected-students panel for a drive with selected applicants.',
    why: 'Directors and CDS publish outcomes; wrong data harms placement records.',
    expected: 'View Final Results opens dialog; at least one selected row for seeded student.',
    preconditions: 'Seed drive with applicant status selected.',
  },
  'QA-P2-06': {
    area: 'Final results (student scope)',
    hireHubFlow: 'Student My Applications → View Final Results',
    purpose: 'Student can open final results view for their own application (scoped, not CDS export).',
    why: 'RBAC: students see own outcome, not bulk roster download.',
    expected: 'My Applications shows QA P2 Final Results Corp; View Final Results opens student-facing panel.',
    preconditions: 'Student applied and marked selected on final-results seed drive.',
  },
};
