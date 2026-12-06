import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { School as SchoolIcon, VerifiedUser as VerifiedUserIcon } from '@mui/icons-material';
import { useAuth } from '../../../context/AuthContext';
import { studentService } from '../../../services/studentService';
import { isCounselorSelectionLocked } from '../../../utils/authRedirects';
import RoleAuthShell from '../../../components/auth/RoleAuthShell';
import toast from 'react-hot-toast';

const normalizeToken = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const counselorBranchScore = (counselor, studentTokens) => {
  if (!studentTokens.length) return 0;
  const counselorTokens = [counselor?.branch, counselor?.department]
    .map(normalizeToken)
    .filter(Boolean);
  if (!counselorTokens.length) return 0;

  let score = 0;
  studentTokens.forEach((token) => {
    counselorTokens.forEach((ct) => {
      if (token === ct) score += 3;
      else if (token.includes(ct) || ct.includes(token)) score += 1;
    });
  });
  return score;
};

const StudentOnboarding = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [counselors, setCounselors] = useState([]);
  const [selectedCounselorId, setSelectedCounselorId] = useState(user?.counselorId || '');
  const counselorLocked = isCounselorSelectionLocked(user);
  const branchLabel = user?.branchName
    ? `${user.branchName}${user.programCode || user.branch ? ` (${user.programCode || user.branch})` : ''}`
    : (user?.branch || user?.department || user?.programCode || '');

  const studentBranchTokens = useMemo(
    () =>
      [user?.programCode, user?.branch, user?.branchName, user?.department]
        .map(normalizeToken)
        .filter(Boolean),
    [user?.programCode, user?.branch, user?.branchName, user?.department]
  );

  useEffect(() => {
    let mounted = true;

    studentService.getCounselors()
      .then((res) => {
        if (!mounted) return;
        const list = Array.isArray(res) ? res : [];
        const sorted = [...list].sort((a, b) => {
          const scoreDiff =
            counselorBranchScore(b, studentBranchTokens) - counselorBranchScore(a, studentBranchTokens);
          if (scoreDiff !== 0) return scoreDiff;
          return String(a?.name || '').localeCompare(String(b?.name || ''));
        });
        setCounselors(sorted);
        setSelectedCounselorId((current) => current || user?.counselorId || '');
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err?.message || 'Unable to load counselor list');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [user?.counselorId, studentBranchTokens]);

  const selectedCounselor = useMemo(
    () => counselors.find((item) => String(item.id) === String(selectedCounselorId)) || null,
    [counselors, selectedCounselorId]
  );

  const hasSuggestedMatch = useMemo(
    () => counselors.some((item) => counselorBranchScore(item, studentBranchTokens) > 0),
    [counselors, studentBranchTokens]
  );

  const handleSave = async () => {
    if (!selectedCounselorId) {
      setError('Please choose your counselor');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await studentService.saveOnboardingCounselor(selectedCounselorId);
      updateUser({
        ...(user || {}),
        counselorId: response?.counselor?.id || selectedCounselor?.id || selectedCounselorId,
        counselorEmail: response?.counselor?.email || selectedCounselor?.email,
      });
      toast.success('Counselor selected successfully');
      navigate('/pending-approval', { replace: true });
    } catch (err) {
      setError(err?.message || 'Failed to save counselor selection');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <RoleAuthShell
        accent="#0d7377"
        badge="Student"
        BadgeIcon={SchoolIcon}
        title="Student Onboarding"
        subtitle="Loading your counselor list…"
        showBack={false}
        wide
      >
        <Typography align="center" color="text.secondary">Loading onboarding form...</Typography>
      </RoleAuthShell>
    );
  }

  return (
    <RoleAuthShell
      accent="#0d7377"
      badge="Student"
      BadgeIcon={SchoolIcon}
      title="Student Onboarding"
      subtitle="Your profile is prefilled from Microsoft OAuth. Choose your counselor to continue."
      showBack={false}
      wide
    >
      <Stack spacing={2.5}>
        {error && <Alert severity="error">{error}</Alert>}

        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar src={user?.profilePicture} sx={{ width: 64, height: 64 }}>
            {user?.name?.[0] || user?.firstName?.[0] || 'S'}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Pre-filled from Microsoft OAuth
            </Typography>
            <Typography variant="body2">
              Name, email, roll number, branch, and admission year are read-only from Microsoft.
              You will set your class section later on the profile page after login approval.
            </Typography>
          </Box>
        </Stack>

        <TextField label="Full Name" value={user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()} fullWidth InputProps={{ readOnly: true }} />
        <TextField label="Email" value={user?.email || ''} fullWidth InputProps={{ readOnly: true }} />
        <TextField label="Roll Number" value={user?.rollNumber || ''} fullWidth InputProps={{ readOnly: true }} />
        <TextField label="Branch" value={branchLabel} fullWidth InputProps={{ readOnly: true }} helperText="Mapped from your VVIT email" />
        <TextField label="Academic Year" value={user?.admissionYear ? `${user.admissionYear}` : ''} fullWidth InputProps={{ readOnly: true }} />
        <TextField label="Passout Year" value={user?.passoutYear ? `${user.passoutYear}` : ''} fullWidth InputProps={{ readOnly: true }} />

        {counselorLocked ? (
          <Alert severity="info">
            Counselor is locked while your login/profile approval is in progress.
            {user?.counselorEmail ? ` Current counselor: ${user.counselorEmail}` : ''}
          </Alert>
        ) : (
          <FormControl fullWidth required>
            <InputLabel id="student-counselor-label">Choose your counselor</InputLabel>
            <Select
              labelId="student-counselor-label"
              label="Choose your counselor"
              value={selectedCounselorId}
              onChange={(event) => setSelectedCounselorId(event.target.value)}
            >
              {counselors.map((counselor) => {
                const suggested = counselorBranchScore(counselor, studentBranchTokens) > 0;
                return (
                  <MenuItem key={counselor.id} value={counselor.id}>
                    {counselor.name}
                    {counselor.department || counselor.branch
                      ? ` (${counselor.department || counselor.branch})`
                      : ''}
                    {suggested ? ' · Suggested' : ''}
                  </MenuItem>
                );
              })}
            </Select>
            {hasSuggestedMatch ? (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block' }}>
                Counselors matching your branch appear first. Confirm the correct one manually.
              </Typography>
            ) : null}
          </FormControl>
        )}

        {selectedCounselor && !counselorLocked && (
          <Alert severity="info" icon={<VerifiedUserIcon fontSize="inherit" />}>
            Selected counselor: {selectedCounselor.name} {selectedCounselor.email ? `• ${selectedCounselor.email}` : ''}
          </Alert>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          {counselorLocked ? (
            <Button variant="contained" size="large" onClick={() => navigate('/pending-approval', { replace: true })}>
              Go to approval status
            </Button>
          ) : (
            <Button variant="contained" size="large" onClick={handleSave} disabled={saving || !selectedCounselorId}>
              {saving ? 'Saving...' : 'Continue to Approval'}
            </Button>
          )}
        </Stack>
      </Stack>
    </RoleAuthShell>
  );
};

export default StudentOnboarding;
