import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { School as SchoolIcon, VerifiedUser as VerifiedUserIcon } from '@mui/icons-material';
import { useAuth } from '../../../context/AuthContext';
import { studentService } from '../../../services/studentService';
import { pageBackgroundStyle, heroSectionStyle, elevatedSurfaceStyle } from '../../../theme/designSystem';
import toast from 'react-hot-toast';

const StudentOnboarding = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [counselors, setCounselors] = useState([]);
  const [selectedCounselorId, setSelectedCounselorId] = useState(user?.counselorId || '');

  useEffect(() => {
    let mounted = true;

    studentService.getCounselors()
      .then((res) => {
        if (!mounted) return;
        const list = Array.isArray(res) ? res : [];
        setCounselors(list);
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
  }, [user?.counselorId]);

  const selectedCounselor = useMemo(
    () => counselors.find((item) => String(item.id) === String(selectedCounselorId)) || null,
    [counselors, selectedCounselorId]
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
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Typography>Loading onboarding form...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="md" sx={{ py: { xs: 2, md: 4 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 3 }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <SchoolIcon sx={{ fontSize: 38, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>Student Onboarding</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Your profile is prefilled from Microsoft OAuth. Choose your counselor to continue.
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Card elevation={0} sx={{ ...elevatedSurfaceStyle(theme) }}>
          <CardContent>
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
                    Name, email, roll number, branch, and year are read-only. Only counselor selection is required here.
                  </Typography>
                </Box>
              </Stack>

              <TextField label="Full Name" value={user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Email" value={user?.email || ''} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Roll Number" value={user?.rollNumber || ''} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Branch" value={user?.branch || user?.department || ''} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Academic Year" value={user?.admissionYear ? `${user.admissionYear}` : ''} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Passout Year" value={user?.passoutYear ? `${user.passoutYear}` : ''} fullWidth InputProps={{ readOnly: true }} />

              <Divider />

              <FormControl fullWidth required>
                <InputLabel id="student-counselor-label">Choose your counselor</InputLabel>
                <Select
                  labelId="student-counselor-label"
                  label="Choose your counselor"
                  value={selectedCounselorId}
                  onChange={(event) => setSelectedCounselorId(event.target.value)}
                >
                  {counselors.map((counselor) => (
                    <MenuItem key={counselor.id} value={counselor.id}>
                      {counselor.name} {counselor.department ? `(${counselor.department})` : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selectedCounselor && (
                <Alert severity="info" icon={<VerifiedUserIcon fontSize="inherit" />}>
                  Selected counselor: {selectedCounselor.name} {selectedCounselor.email ? `• ${selectedCounselor.email}` : ''}
                </Alert>
              )}

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button variant="contained" size="large" onClick={handleSave} disabled={saving || !selectedCounselorId}>
                  {saving ? 'Saving...' : 'Continue to Approval'}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default StudentOnboarding;
