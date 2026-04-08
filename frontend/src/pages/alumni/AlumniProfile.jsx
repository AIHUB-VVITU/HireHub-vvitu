import { useEffect, useMemo, useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { elevatedSurfaceStyle, heroSectionStyle, pageBackgroundStyle } from '../../theme/designSystem';
import { getAlumniProfile, updateAlumniProfile } from '../../services/alumniService';
import toast from 'react-hot-toast';

const AlumniProfile = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    graduationYear: '',
    branch: '',
    company: '',
    position: '',
    email: ''
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const data = await getAlumniProfile();
        const profile = data.profile || {};
        setFormData({
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',
          phone: profile.phone || '',
          graduationYear: profile.graduationYear || '',
          branch: profile.branch || '',
          company: profile.company || '',
          position: profile.position || '',
          email: profile.email || user?.email || ''
        });
        setProfilePhoto(profile.profilePhoto || user?.profilePhoto || user?.avatar || '');
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user?.email]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleProfilePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile photo must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setProfilePhoto(e.target?.result || '');
    reader.readAsDataURL(file);
  };

  const onSave = async () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast.error('First name and last name are required');
      return;
    }

    try {
      setSaving(true);
      await updateAlumniProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        graduationYear: formData.graduationYear ? Number(formData.graduationYear) : null,
        branch: formData.branch,
        company: formData.company,
        position: formData.position,
        profilePhoto
      });
      toast.success('Profile updated');
      setEditMode(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const fullName = useMemo(() => {
    const direct = String(`${formData.firstName || ''} ${formData.lastName || ''}`).trim() || String(user?.name || '').trim();
    if (direct) return direct;
    return 'Alumni User';
  }, [formData.firstName, formData.lastName, user?.name]);

  const initials = useMemo(() => {
    const parts = fullName.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'A';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }, [fullName]);

  if (loading) {
    return (
      <Box sx={{ ...pageBackgroundStyle(theme), py: { xs: 1, md: 1.75 } }}>
        <Box sx={{ maxWidth: 1100, mx: 'auto', px: { xs: 1.5, md: 2.5 } }}>
          <Card sx={elevatedSurfaceStyle(theme)}>
            <CardContent>
              <Typography>Loading profile...</Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), py: { xs: 1, md: 1.75 } }}>
      <Box sx={{ maxWidth: 1100, mx: 'auto', px: { xs: 1.5, md: 2.5 } }}>
        <Box sx={heroSectionStyle(theme)}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
            <Avatar src={profilePhoto || undefined} sx={{ width: 84, height: 84, fontSize: 28, border: '2px solid rgba(255,255,255,0.4)' }}>
              {initials}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" fontWeight={700} sx={{ color: '#fff' }}>{fullName}</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.92)' }}>{formData.email || user?.email || 'No email available'}</Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.86)', mt: 0.3 }}>Alumni</Typography>
            </Box>
            <Button
              variant="contained"
              onClick={() => setEditMode(true)}
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.35)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
              }}
            >
              Edit Profile
            </Button>
          </Stack>
        </Box>

        {!!error && (
          <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        )}

        <Stack spacing={2.25}>
          <Card sx={elevatedSurfaceStyle(theme)}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>Personal Details</Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">First Name</Typography>
                  <Typography>{formData.firstName || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Last Name</Typography>
                  <Typography>{formData.lastName || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Role</Typography>
                  <Typography>{user?.role || 'alumni'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Email</Typography>
                  <Typography>{formData.email || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Phone</Typography>
                  <Typography>{formData.phone || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Graduation Year</Typography>
                  <Typography>{formData.graduationYear || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Branch</Typography>
                  <Typography>{formData.branch || 'Not provided'}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={elevatedSurfaceStyle(theme)}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>Professional Details</Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Company</Typography>
                  <Typography>{formData.company || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Position</Typography>
                  <Typography>{formData.position || 'Not provided'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Profile Status</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.3 }}>
                    <Chip size="small" color="primary" label="Active" />
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>

        <Dialog open={editMode} onClose={() => !saving && setEditMode(false)} fullWidth maxWidth="sm">
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar src={profilePhoto || undefined} sx={{ width: 72, height: 72, fontSize: 24 }}>{initials}</Avatar>
                <Button component="label" variant="outlined">
                  Upload Profile Photo
                  <input hidden accept="image/*" type="file" onChange={handleProfilePhotoUpload} />
                </Button>
              </Stack>

              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="First Name" value={formData.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Last Name" value={formData.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Phone" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Graduation Year" type="number" value={formData.graduationYear} onChange={(e) => updateField('graduationYear', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Branch" value={formData.branch} onChange={(e) => updateField('branch', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Company" value={formData.company} onChange={(e) => updateField('company', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" label="Position" value={formData.position} onChange={(e) => updateField('position', e.target.value)} />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditMode(false)} disabled={saving}>Cancel</Button>
            <Button variant="contained" onClick={onSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default AlumniProfile;
