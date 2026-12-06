import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  Stack,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
} from '@mui/material';
import { BusinessCenter as BusinessCenterIcon, VerifiedUser as VerifiedUserIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { getRoleRedirectPath } from '../../utils/authRedirects';
import RoleAuthShell from '../../components/auth/RoleAuthShell';
import toast from 'react-hot-toast';

const CDCOnboarding = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const role = user?.role || 'cdc_member';
  const isDirector = role === 'cdc_director';
  const roleLabel = isDirector ? 'CDS Director' : 'CDS Member';
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resolvingPasskey, setResolvingPasskey] = useState(false);
  const [error, setError] = useState('');
  const [branchResolved, setBranchResolved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
    title: '',
    designation: '',
    phone: user?.phone || '',
    passkey: '',
    profilePicture: user?.profilePicture || user?.profilePhoto || '',
    department: '',
  });

  useEffect(() => {
    let mounted = true;

    authService.getCdcOnboardingStatus(role)
      .then((res) => {
        if (!mounted) return;
        if (String(res?.onboardingStatus || '').toLowerCase() === 'active' && res?.isOnboardingComplete && res?.isActive) {
          navigate(getRoleRedirectPath(role), { replace: true });
          return;
        }

        setForm((prev) => ({
          ...prev,
          name: res?.name || user?.name || prev.name,
          title: res?.title || prev.title,
          designation: res?.designation || prev.designation,
          phone: res?.phone || user?.phone || prev.phone,
          profilePicture: res?.profilePicture || user?.profilePicture || prev.profilePicture,
          department: res?.department || prev.department,
        }));
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err?.message || 'Unable to load onboarding status');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [navigate, role, user?.name, user?.profilePicture]);

  useEffect(() => {
    const passkey = String(form.passkey || '').trim();
    if (!passkey) {
      setBranchResolved(false);
      return undefined;
    }

    let active = true;
    setResolvingPasskey(true);

    const timer = window.setTimeout(() => {
      authService.resolveCdcPasskey(passkey, role)
        .then((res) => {
          if (!active) return;
          setError('');
          setBranchResolved(true);
          setForm((prev) => ({ ...prev, department: res?.team || 'Placement Team' }));
        })
        .catch((err) => {
          if (!active) return;
          setBranchResolved(false);
          setForm((prev) => ({ ...prev, department: '' }));
          setError(err?.message || 'Invalid onboarding passkey');
        })
        .finally(() => {
          if (active) setResolvingPasskey(false);
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [form.passkey, role]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const completed = await authService.completeCdcOnboarding(form, role);
      const updatedUser = completed?.user || {};
      updateUser({
        ...user,
        ...updatedUser,
      });
      toast.success(`${roleLabel} onboarding completed`);
      navigate(getRoleRedirectPath(role), { replace: true });
    } catch (err) {
      setError(err?.message || 'Failed to complete onboarding');
    } finally {
      setSubmitting(false);
    }
  };

  const initials = useMemo(() => {
    const parts = String(form.name || user?.name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'C';
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  }, [form.name, user?.name]);

  if (loading) {
    return (
      <RoleAuthShell
        accent="#c4a35a"
        badge={roleLabel}
        BadgeIcon={VerifiedUserIcon}
        title={isDirector ? 'Director Onboarding' : 'CDS Member Onboarding'}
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
      accent="#c4a35a"
      badge={roleLabel}
      BadgeIcon={VerifiedUserIcon}
      title={isDirector ? 'Director Onboarding' : 'CDS Member Onboarding'}
      subtitle={
        isDirector
          ? 'Confirm your director identity with the shared placement team passkey.'
          : 'Confirm your CDS identity with the shared placement team passkey.'
      }
      showBack={false}
      wide
    >
      <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
        {error && <Alert severity="error">{error}</Alert>}

        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar src={form.profilePicture} sx={{ width: 64, height: 64 }}>
            {initials}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Google OAuth identity
            </Typography>
            <Typography variant="body2">
              {user?.email || 'Email loaded from your Google account'}
            </Typography>
          </Box>
        </Stack>

        <Divider />

        <TextField label="Full Name" value={form.name} onChange={handleChange('name')} fullWidth required />
        <FormControl fullWidth required>
          <InputLabel id="cdc-title-label">Title</InputLabel>
          <Select
            labelId="cdc-title-label"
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
        <TextField label="Designation" value={form.designation} onChange={handleChange('designation')} fullWidth required placeholder="Coordinator / Director / Team Lead" />
        <TextField label="Phone" value={form.phone} onChange={handleChange('phone')} fullWidth required />
        <TextField label="Profile Picture URL" value={form.profilePicture} fullWidth InputProps={{ readOnly: true }} helperText="Fetched from Google OAuth" />
        <TextField
          label="Shared CDC Passkey"
          value={form.passkey}
          onChange={handleChange('passkey')}
          fullWidth
          required
          helperText={resolvingPasskey ? 'Validating passkey...' : branchResolved ? 'Passkey confirmed for the placement team.' : 'Enter the shared CDC passkey to confirm your account.'}
        />
        <TextField
          label="Team"
          value={form.department || 'Placement Team'}
          fullWidth
          InputProps={{ readOnly: true }}
          helperText="Resolved after passkey confirmation"
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={submitting || !branchResolved}
          startIcon={<BusinessCenterIcon />}
        >
          {submitting ? 'Completing...' : 'Confirm and Continue'}
        </Button>
      </Stack>
    </RoleAuthShell>
  );
};

export default CDCOnboarding;
