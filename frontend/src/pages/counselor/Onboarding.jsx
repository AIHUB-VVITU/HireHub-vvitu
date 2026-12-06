import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Psychology as PsychologyIcon, VerifiedUser as VerifiedUserIcon } from '@mui/icons-material';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import RoleAuthShell from '../../components/auth/RoleAuthShell';
import toast from 'react-hot-toast';

export const CounselorOnboarding = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resolvingPasskey, setResolvingPasskey] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(null);
  const [branchLocked, setBranchLocked] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
    title: 'Mr.',
    branch: '',
    designation: '',
    collegeEmail: user?.email || user?.collegeEmail || '',
    phone: user?.phone || '',
    passkey: '',
    profilePicture: user?.profilePicture || user?.profilePhoto || '',
  });

  useEffect(() => {
    let mounted = true;

    authService.getCounselorOnboardingStatus()
      .then((res) => {
        if (!mounted) return;
        setStatus(res);

        if (res?.isOnboardingComplete || String(res?.onboardingStatus || '').toLowerCase() === 'active') {
          navigate('/counselor/approvals', { replace: true });
          return;
        }

        setForm((prev) => ({
          ...prev,
          name: res?.name || user?.name || prev.name,
          profilePicture: res?.profilePicture || user?.profilePicture || prev.profilePicture,
          title: res?.title || prev.title,
          branch: res?.branch || prev.branch,
          designation: res?.designation || prev.designation,
          collegeEmail: res?.collegeEmail || user?.email || prev.collegeEmail,
          phone: res?.phone || user?.phone || prev.phone,
        }));
      })
      .catch((err) => {
        setError(err?.message || 'Unable to load counselor onboarding status');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [navigate]);

  useEffect(() => {
    const passkey = String(form.passkey || '').trim();
    if (!passkey) {
      setBranchLocked(false);
      return undefined;
    }

    let active = true;
    setResolvingPasskey(true);

    const timer = window.setTimeout(() => {
      authService.resolveCounselorPasskey(passkey)
        .then((res) => {
          if (!active) return;
          setError('');
          setForm((prev) => ({ ...prev, branch: res?.branch || '' }));
          setBranchLocked(true);
        })
        .catch((err) => {
          if (!active) return;
          setBranchLocked(false);
          setForm((prev) => ({ ...prev, branch: '' }));
          setError(err?.message || 'Invalid department passkey');
        })
        .finally(() => {
          if (active) setResolvingPasskey(false);
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [form.passkey]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const completed = await authService.completeCounselorOnboarding(form);
      const refreshed = await authService.getCounselorOnboardingStatus();

      updateUser({
        ...user,
        onboardingStatus: refreshed?.onboardingStatus || completed?.onboardingStatus || 'active',
        isOnboardingComplete: refreshed?.isOnboardingComplete ?? true,
        isActive: refreshed?.isActive ?? true,
        name: refreshed?.name || form.name,
        title: refreshed?.title || form.title,
        designation: refreshed?.designation || form.designation,
        collegeEmail: refreshed?.collegeEmail || form.collegeEmail,
        phone: refreshed?.phone || form.phone,
        profilePicture: refreshed?.profilePicture || form.profilePicture,
        branch: refreshed?.branch || form.branch,
      });

      toast.success('Counselor onboarding completed');
      navigate('/counselor/approvals', { replace: true });
    } catch (err) {
      setError(err?.message || 'Failed to complete onboarding');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <RoleAuthShell
        accent="#5b7a94"
        badge="Counselor"
        BadgeIcon={VerifiedUserIcon}
        title="Counselor Onboarding"
        subtitle="Loading your onboarding form…"
        showBack={false}
        wide
      >
        <Typography align="center" color="text.secondary">Loading onboarding form...</Typography>
      </RoleAuthShell>
    );
  }

  return (
    <RoleAuthShell
      accent="#5b7a94"
      badge="Counselor"
      BadgeIcon={VerifiedUserIcon}
      title="Counselor Onboarding"
      subtitle="Google OAuth prefilled your identity. Enter the department passkey and the branch will resolve automatically."
      showBack={false}
      wide
    >
      <Stack spacing={2.5} component="form" onSubmit={handleSubmit}>
        {error && <Alert severity="error">{error}</Alert>}

        {status?.onboardingStatus && (
          <Alert severity="info">
            Current onboarding status: {String(status.onboardingStatus)}
          </Alert>
        )}

        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar src={form.profilePicture} sx={{ width: 64, height: 64 }}>
            {form.name?.[0] || 'C'}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Pre-filled from Google OAuth
            </Typography>
            <Typography variant="body2">
              Name can be refined before activation. The other Google fields are locked.
            </Typography>
          </Box>
        </Stack>

        <TextField label="Full Name" value={form.name} onChange={handleChange('name')} fullWidth required />
        <TextField label="College Email" type="email" value={form.collegeEmail} fullWidth required InputProps={{ readOnly: true }} helperText="Fetched from Google OAuth" />
        <TextField label="Profile Picture URL" value={form.profilePicture} fullWidth InputProps={{ readOnly: true }} helperText="Fetched from Google OAuth" />
        <FormControl fullWidth required>
          <InputLabel id="counselor-title-label">Title</InputLabel>
          <Select
            labelId="counselor-title-label"
            label="Title"
            value={form.title}
            onChange={handleChange('title')}
          >
            <MenuItem value="Mr.">Mr.</MenuItem>
            <MenuItem value="Mrs.">Mrs.</MenuItem>
            <MenuItem value="Ms.">Ms.</MenuItem>
            <MenuItem value="Dr.">Dr.</MenuItem>
            <MenuItem value="Prof.">Prof.</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </Select>
        </FormControl>
        <TextField label="Designation" value={form.designation} onChange={handleChange('designation')} fullWidth required placeholder="Assistant Professor / Counselor" />
        <TextField
          label="Branch / Department"
          value={form.branch}
          onChange={handleChange('branch')}
          fullWidth
          required
          placeholder="Resolved from passkey"
          InputProps={{ readOnly: true }}
          helperText={branchLocked ? 'Branch resolved from department passkey.' : 'Enter the department passkey to resolve branch automatically.'}
        />
        <TextField label="Phone" value={form.phone} onChange={handleChange('phone')} fullWidth required />
        <TextField
          label="Department Passkey"
          value={form.passkey}
          onChange={handleChange('passkey')}
          fullWidth
          required
          helperText={resolvingPasskey ? 'Validating passkey...' : 'Passkey validation unlocks branch mapping.'}
        />

        <Divider />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button type="submit" variant="contained" size="large" disabled={submitting || !form.branch} startIcon={<PsychologyIcon />}>
            {submitting ? 'Completing...' : 'Complete Onboarding'}
          </Button>
        </Stack>
      </Stack>
    </RoleAuthShell>
  );
};

export default CounselorOnboarding;
