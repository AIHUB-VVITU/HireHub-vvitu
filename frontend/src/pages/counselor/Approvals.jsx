import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Container,
  Stack,
  Tab,
  Tabs,
  Typography,
  useTheme,
} from '@mui/material';
import { AssignmentTurnedIn as AssignmentTurnedInIcon, Person as PersonIcon } from '@mui/icons-material';
import { counselorApprovalsService } from '../../services/counselorApprovalsService';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from '@mui/material';
import { pageBackgroundStyle, heroSectionStyle, elevatedSurfaceStyle } from '../../theme/designSystem';

const prettyValue = (value) => {
  if (value === null || value === undefined || value === '') return 'Not provided';
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'Not provided';
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

const normalizeStudentProfile = (profile = {}) => {
  const emailMeta = profile.studentEmailMeta || {};
  const graduation = profile.graduation || {};
  const parentDetails = profile.parentDetails || {};
  const counselorDetails = profile.counselorDetails || {};

  return {
    ...profile,
    admissionYear: profile.admissionYear ?? emailMeta.admissionYear ?? null,
    passoutYear: profile.passoutYear ?? emailMeta.passoutYear ?? graduation.expectedGraduation ?? null,
    studentType: profile.studentType ?? emailMeta.studentType ?? null,
    studentTypeCode: profile.studentTypeCode ?? emailMeta.studentTypeCode ?? null,
    collegeCode: profile.collegeCode ?? emailMeta.collegeCode ?? null,
    collegeName: profile.collegeName ?? emailMeta.collegeName ?? null,
    branchNumericCode: profile.branchNumericCode ?? emailMeta.branchNumericCode ?? null,
    programCode: profile.programCode ?? emailMeta.programCode ?? profile.branch ?? null,
    branchName: profile.branchName ?? emailMeta.branchName ?? profile.branch ?? null,
    rollSequence: profile.rollSequence ?? emailMeta.rollSequence ?? null,
    currentCgpa: profile.currentCgpa ?? graduation.currentCgpa ?? profile.cgpa ?? null,
    activeBacklogs: profile.activeBacklogs ?? graduation.activeBacklogs ?? profile.backlogs ?? null,
    totalBacklogs: profile.totalBacklogs ?? graduation.totalBacklogs ?? null,
    clearedBacklogs: profile.clearedBacklogs ?? graduation.clearedBacklogs ?? null,
    currentYear: profile.currentYear ?? profile.year ?? null,
    rollNumber: profile.rollNumber ?? profile.rollno ?? null,
    resumeUrl: profile.resumeUrl ?? profile.resume ?? null,
    parentDetails,
    counselorDetails,
    graduation,
    emailMeta,
  };
};

const formatDateTime = (value) => {
  if (!value) return 'Not provided';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

const DetailRow = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.6, borderBottom: '1px solid', borderColor: 'divider' }}>
    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', minWidth: 160 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ textAlign: 'right', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
      {prettyValue(value)}
    </Typography>
  </Box>
);

const getMissingPersonalDataFields = (student, parent) => {
  const missing = [];

  if (!student?.phone) missing.push('Phone');
  if (!student?.branch) missing.push('Branch');
  if (student?.cgpa === null || student?.cgpa === undefined || student?.cgpa === '') missing.push('CGPA');
  if (!student?.resume && !student?.resumeUrl) missing.push('Resume');
  if (!student?.education || Object.keys(student.education || {}).length === 0) missing.push('Education');
  if (!student?.skills || (Array.isArray(student.skills) && student.skills.length === 0)) missing.push('Skills');
  if (!parent?.email && !parent?.phone) missing.push('Parent contact');

  return missing;
};

const ApprovalCard = ({ record, mode, onViewDetails }) => {
  const isLoginMode = mode === 'login';

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
      <CardContent>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between" flexWrap="wrap">
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box sx={{ width: 42, height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff' }}>
                <PersonIcon sx={{ fontSize: 22 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {record.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {record.rollNumber || 'N/A'} {record.branch ? `• ${record.branch}` : ''}
                </Typography>
              </Box>
            </Stack>

            <Chip
              size="small"
              color={isLoginMode ? 'warning' : (record.missingFields.length > 0 ? 'warning' : 'success')}
              label={isLoginMode ? 'Pending login approval' : `${record.missingFields.length} fields pending`}
            />
          </Stack>

          {isLoginMode ? (
            <>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {record.applicationChips.length > 0 ? (
                  record.applicationChips.map((item) => (
                    <Chip key={item} label={item} size="small" variant="outlined" />
                  ))
                ) : (
                  <Chip label="Awaiting first approval" size="small" variant="outlined" />
                )}
              </Stack>
            </>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                Missing personal data fields that need verification.
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {record.missingFields.length > 0 ? (
                  record.missingFields.map((item) => (
                    <Chip key={item} label={item} size="small" color="warning" variant="outlined" />
                  ))
                ) : (
                  <Chip label="All required data present" size="small" color="success" variant="outlined" />
                )}
              </Stack>
            </>
          )}

          <Button
            variant="text"
            color="inherit"
            onClick={onViewDetails}
            sx={{ alignSelf: 'flex-start', px: 0, minWidth: 'unset', fontWeight: 700 }}
          >
            View full summary
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

const Approvals = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [records, setRecords] = useState([]);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionPayload, setActionPayload] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [summaryDialogOpen, setSummaryDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [loginResponse, personalResponse] = await Promise.all([
          counselorApprovalsService.listLoginApprovals(),
          counselorApprovalsService.listPersonalDataApprovals(),
        ]);

        const loginItems = Array.isArray(loginResponse) ? loginResponse : [];
        const personalItems = Array.isArray(personalResponse) ? personalResponse : [];

        const loginRecords = loginItems.map((student) => ({
          id: student.email,
          mode: 'login',
          name: student.name || student.email || 'Student',
          email: student.email,
          rollNumber: student.admissionYear ? `${student.admissionYear}` : 'N/A',
          branch: student.programCode || '',
          admissionYear: student.admissionYear,
          programCode: student.programCode,
          onboardingStatus: student.onboardingStatus,
          pendingApplicationCount: 1,
          latestApplicationStatus: student.onboardingStatus || 'pending_login_approval',
          applicationChips: [
            student.admissionYear ? `Admission Year: ${student.admissionYear}` : null,
            student.programCode ? `Program: ${student.programCode}` : null,
          ].filter(Boolean),
          missingFields: [],
        }));

        const verificationRecords = personalItems.map((student) => {
          const profile = normalizeStudentProfile(student.profile || {});
          const parentDetails = profile.parentDetails || {};
          const missingFields = getMissingPersonalDataFields(profile, parentDetails);

          return {
            id: student.email,
            mode: 'verification',
            name: student.name || profile.firstName || student.email || 'Student',
            email: student.email,
            profile,
            rollNumber: profile.rollNumber || profile.rollno || 'N/A',
            branch: profile.branch || '',
            pendingApplicationCount: 0,
            latestApplicationStatus: student.onboardingStatus || 'pending_profile_verification',
            applicationChips: [],
            missingFields,
          };
        });

        setRecords([...loginRecords, ...verificationRecords]);
      } catch (err) {
        setError(err?.message || 'Failed to load approvals');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const totalStudentApprovals = records.length;
  const pendingApprovals = records.filter((item) => item.mode === 'login').length;
  const pendingPersonalVerifications = records.filter((item) => item.mode === 'verification').length;

  const loginApprovalItems = useMemo(
    () => records.filter((item) => item.mode === 'login'),
    [records]
  );

  const personalVerificationItems = useMemo(
    () => records.filter((item) => item.mode === 'verification'),
    [records]
  );

  const activeRecords = activeTab === 0 ? loginApprovalItems : personalVerificationItems;

  const openSummaryDialog = (record) => {
    setSelectedRecord(record);
    setRejectionReason('');
    setSummaryDialogOpen(true);
  };

  const closeSummaryDialog = () => {
    setSummaryDialogOpen(false);
    setSelectedRecord(null);
    setRejectionReason('');
  };

  const openActionDialog = (mode, email) => {
    setActionPayload({ mode, email });
    setActionDialogOpen(true);
  };

  const closeActionDialog = () => {
    setActionDialogOpen(false);
    setActionPayload(null);
  };

  const selectedProfile = selectedRecord?.profile || {};
  const selectedParent = selectedProfile?.parentDetails || {};
  const selectedCounselor = selectedProfile?.counselorDetails || {};
  const selectedMissingFields = selectedRecord?.missingFields || [];

  const performAction = async (action, reason) => {
    if (!actionPayload) return;
    setActionLoading(true);
    try {
      const payload = { studentEmail: actionPayload.email, action, rejectionReason: reason };
      if (actionPayload.mode === 'login') {
        await counselorApprovalsService.handleLoginApproval(payload);
      } else {
        await counselorApprovalsService.handlePersonalDataApproval(payload);
      }
      // Refresh list by reloading page data
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
      closeActionDialog();
    }
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 2.5 }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <AssignmentTurnedInIcon sx={{ fontSize: 38, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>My Approvals</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Review student login approvals and personal data verification from one place.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                <Chip label={`Total Student Approvals: ${totalStudentApprovals}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
                <Chip label={`Pending Approvals: ${pendingApprovals}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
                <Chip label={`Pending Personal Data Verifications: ${pendingPersonalVerifications}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
              </Stack>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': { fontWeight: 700, textTransform: 'none' },
              '& .MuiTabs-indicator': { height: 3, borderRadius: 999 },
            }}
          >
            <Tab label={`Student Login Approvals (${loginApprovalItems.length})`} />
            <Tab label={`Personal Data Verification (${personalVerificationItems.length})`} />
          </Tabs>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : activeRecords.length === 0 ? (
          <Alert severity="info">
            {activeTab === 0
              ? 'No student login approvals are pending.'
              : 'No personal data verification items are pending.'}
          </Alert>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' } }}>
            {activeRecords.map((record) => (
              <div key={record.id}>
                <ApprovalCard
                  record={record}
                  mode={activeTab === 0 ? 'login' : 'verification'}
                  onViewDetails={() => openSummaryDialog(record)}
                />
                <Box sx={{ display: 'flex', gap: 1, mt: 1, mb: 2 }}>
                  <Button variant="contained" color="success" onClick={() => openSummaryDialog(record)}>Review & Approve</Button>
                  <Button variant="outlined" color="error" onClick={() => openSummaryDialog(record)}>Review & Reject</Button>
                </Box>
              </div>
            ))}
          </Box>
        )}
      </Container>

      <Dialog open={summaryDialogOpen} onClose={closeSummaryDialog} fullWidth maxWidth="md">
        <DialogTitle sx={{ pb: 1.5 }}>
          {selectedRecord?.mode === 'verification' ? 'Personal Data Summary Report' : 'Student Login Summary'}
        </DialogTitle>
        <DialogContent dividers sx={{ pt: 1 }}>
          {selectedRecord && (
            <Stack spacing={2.25}>
              <Alert severity="info" variant="outlined">
                Review the complete student record before approving or rejecting. This view combines the profile, parent contact, counselor assignment, and missing fields in one place.
              </Alert>

              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Stack spacing={1}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {selectedRecord.name}
                    </Typography>
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                      <Chip label={selectedRecord.email || 'No email'} size="small" />
                      <Chip label={`Status: ${selectedRecord.latestApplicationStatus || 'N/A'}`} size="small" color="primary" variant="outlined" />
                      {selectedRecord.mode === 'verification' ? (
                        <Chip label={`${selectedMissingFields.length} fields pending`} size="small" color="warning" variant="outlined" />
                      ) : (
                        <Chip label="Login approval" size="small" color="warning" variant="outlined" />
                      )}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Student Details</Typography>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ py: 1 }}>
                    <DetailRow label="Full name" value={selectedRecord.name} />
                    <DetailRow label="Email" value={selectedRecord.email} />
                    <DetailRow label="Roll number / Admission" value={selectedRecord.rollNumber} />
                    <DetailRow label="Branch / Program" value={selectedRecord.branch || selectedProfile.branch || selectedProfile.programCode} />
                    <DetailRow label="Admission year" value={selectedProfile.admissionYear || selectedRecord.admissionYear || selectedProfile.emailMeta?.admissionYear} />
                    <DetailRow label="Passout year" value={selectedProfile.passoutYear || selectedProfile.emailMeta?.passoutYear || selectedProfile.graduation?.expectedGraduation} />
                    <DetailRow label="Student type" value={selectedProfile.studentType || selectedProfile.emailMeta?.studentType} />
                    <DetailRow label="College code" value={selectedProfile.collegeCode || selectedProfile.emailMeta?.collegeCode} />
                    <DetailRow label="College name" value={selectedProfile.collegeName || selectedProfile.emailMeta?.collegeName} />
                    <DetailRow label="Student type code" value={selectedProfile.studentTypeCode || selectedProfile.emailMeta?.studentTypeCode} />
                    <DetailRow label="Branch numeric code" value={selectedProfile.branchNumericCode || selectedProfile.emailMeta?.branchNumericCode} />
                    <DetailRow label="Program code" value={selectedProfile.programCode || selectedProfile.emailMeta?.programCode} />
                    <DetailRow label="Branch name" value={selectedProfile.branchName || selectedProfile.emailMeta?.branchName} />
                    <DetailRow label="Roll sequence" value={selectedProfile.rollSequence || selectedProfile.emailMeta?.rollSequence} />
                    <DetailRow label="Phone" value={selectedProfile.phone} />
                    <DetailRow label="Date of birth" value={selectedProfile.dateOfBirth} />
                    <DetailRow label="Gender" value={selectedProfile.gender} />
                    <DetailRow label="CGPA" value={selectedProfile.cgpa ?? selectedProfile.currentCgpa ?? selectedProfile.graduation?.currentCgpa} />
                    <DetailRow label="Active backlogs" value={selectedProfile.activeBacklogs ?? selectedProfile.backlogs ?? selectedProfile.graduation?.activeBacklogs} />
                    <DetailRow label="Total backlogs" value={selectedProfile.totalBacklogs ?? selectedProfile.graduation?.totalBacklogs} />
                    <DetailRow label="Cleared backlogs" value={selectedProfile.clearedBacklogs ?? selectedProfile.graduation?.clearedBacklogs} />
                    <DetailRow label="Current year" value={selectedProfile.currentYear || selectedProfile.year} />
                    <DetailRow label="Placement status" value={selectedProfile.placementStatus} />
                  </CardContent>
                </Card>
              </Box>

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Documents & Academic Summary</Typography>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ py: 1 }}>
                    <DetailRow label="Resume" value={selectedProfile.resume || selectedProfile.resumeUrl || selectedProfile.documents?.resume} />
                    <DetailRow label="Profile photo" value={selectedProfile.profilePhoto ? 'Uploaded' : 'Not provided'} />
                    <DetailRow label="Education" value={selectedProfile.education} />
                    <DetailRow label="Skills" value={selectedProfile.skills} />
                    <DetailRow label="Projects" value={selectedProfile.projects} />
                    <DetailRow label="Experience" value={selectedProfile.experience} />
                    <DetailRow label="Achievements" value={selectedProfile.achievements} />
                    <DetailRow label="Certifications" value={selectedProfile.certifications} />
                    <DetailRow label="Social links" value={selectedProfile.socialLinks} />
                    <DetailRow label="Address" value={selectedProfile.address} />
                    <DetailRow label="Settings" value={selectedProfile.settings} />
                  </CardContent>
                </Card>
              </Box>

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Counselor & Parent Summary</Typography>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ py: 1 }}>
                    <DetailRow label="Counselor ID" value={selectedProfile.counselorId || selectedCounselor.id} />
                    <DetailRow label="Counselor email" value={selectedProfile.counselorEmail || selectedCounselor.email} />
                    <DetailRow label="Counselor name" value={selectedCounselor.name} />
                    <DetailRow label="Counselor phone" value={selectedCounselor.phone} />
                    <DetailRow label="Parent name" value={selectedParent.name} />
                    <DetailRow label="Parent email" value={selectedParent.email} />
                    <DetailRow label="Parent phone" value={selectedParent.phone} />
                    <DetailRow label="Parent relation" value={selectedParent.relation} />
                  </CardContent>
                </Card>
              </Box>

              {selectedRecord.mode === 'verification' && (
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Verification Gaps</Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {selectedMissingFields.length > 0 ? (
                      selectedMissingFields.map((field) => (
                        <Chip key={field} label={field} size="small" color="warning" variant="outlined" />
                      ))
                    ) : (
                      <Chip label="No missing fields detected" size="small" color="success" variant="outlined" />
                    )}
                  </Stack>
                </Box>
              )}

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Action Note</Typography>
                <TextField
                  label="Rejection reason"
                  placeholder="Only needed if you reject this request"
                  fullWidth
                  multiline
                  minRows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={closeSummaryDialog} disabled={actionLoading}>Close</Button>
          <Button
            variant="outlined"
            color="error"
            disabled={!selectedRecord || actionLoading}
            onClick={async () => {
              if (!selectedRecord) return;
              setActionLoading(true);
              try {
                const payload = { studentEmail: selectedRecord.email || selectedRecord.id, action: 'reject', rejectionReason };
                if (!rejectionReason?.trim()) {
                  alert('Please enter a rejection reason before rejecting.');
                  setActionLoading(false);
                  return;
                }
                if (selectedRecord.mode === 'login') {
                  await counselorApprovalsService.handleLoginApproval(payload);
                } else {
                  await counselorApprovalsService.handlePersonalDataApproval(payload);
                }
                window.location.reload();
              } catch (err) {
                console.error(err);
                alert(err.message || 'Action failed');
              } finally {
                setActionLoading(false);
                closeSummaryDialog();
              }
            }}
          >
            Reject
          </Button>
          <Button
            variant="contained"
            color="success"
            disabled={!selectedRecord || actionLoading}
            onClick={async () => {
              if (!selectedRecord) return;
              setActionLoading(true);
              try {
                const payload = { studentEmail: selectedRecord.email || selectedRecord.id, action: 'approve' };
                if (selectedRecord.mode === 'login') {
                  await counselorApprovalsService.handleLoginApproval(payload);
                } else {
                  await counselorApprovalsService.handlePersonalDataApproval(payload);
                }
                window.location.reload();
              } catch (err) {
                console.error(err);
                alert(err.message || 'Action failed');
              } finally {
                setActionLoading(false);
                closeSummaryDialog();
              }
            }}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={actionDialogOpen} onClose={closeActionDialog} fullWidth>
        <DialogTitle>Approval action</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please confirm your action. If rejecting, provide a mandatory rejection reason.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="reason"
            label="Rejection reason (required for reject)"
            type="text"
            fullWidth
            variant="standard"
            onChange={(e) => setActionPayload((p) => ({ ...p, reason: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeActionDialog} disabled={actionLoading}>Cancel</Button>
          <Button onClick={() => performAction('approve', actionPayload?.reason)} disabled={actionLoading}>Approve</Button>
          <Button color="error" onClick={() => performAction('reject', actionPayload?.reason)} disabled={actionLoading}>Reject</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Approvals;
