import { useEffect } from 'react';
import { Controller } from 'react-hook-form';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Typography,
  Box,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileUpdateSchema } from '../../utils/validators';

const ProfileEdit = ({ open, onClose, profile, onSave, isLoading }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control
  } = useForm({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      branch: '',
      year: '',
      cgpa: '',
      backlogs: '',
      address: {
        street: '',
        city: '',
        state: ''
      },
      socialLinks: {
        linkedin: '',
        github: '',
        portfolio: ''
      }
    }
  });

  // 🔥 ABSOLUTELY REQUIRED
  useEffect(() => {
    if (open && profile) {
      reset({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phone || '',
        branch: typeof profile.branch === 'string' ? profile.branch : '',
        year: typeof profile.year === 'string' ? profile.year : '',
        cgpa: profile.cgpa ?? '',
        backlogs: profile.backlogs ?? '',
        address: {
          street: profile.address?.street || '',
          city: profile.address?.city || '',
          state: profile.address?.state || ''
        },
        socialLinks: {
          linkedin: profile.socialLinks?.linkedin || '',
          github: profile.socialLinks?.github || '',
          portfolio: profile.socialLinks?.portfolio || ''
        }
      });
    }
  }, [open, profile, reset]);


  const branches = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const years = ['First Year', 'Second Year', 'Third Year', 'Final Year'];

  const onSubmit = (data) => {
    onSave(data);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      fullScreen={fullScreen}
      disableEnforceFocus
      aria-labelledby="profile-edit-dialog-title"
      aria-describedby="profile-edit-dialog-description"
    >
      <DialogTitle id="profile-edit-dialog-title">
        Edit Profile
      </DialogTitle>

      <DialogContent dividers>
        <Box component="form" id="profile-form" onSubmit={handleSubmit(onSubmit)}>

          {/* PERSONAL */}
          <Typography variant="subtitle1" sx={{ mt: 2, fontWeight: 600 }}>
            Personal Information
          </Typography>

          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField
                fullWidth
                label="First Name"
                {...register('firstName')}
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
              />
            </Grid>

            <Grid size={6}>
              <TextField
                fullWidth
                label="Last Name"
                {...register('lastName')}
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
              />
            </Grid>

            <Grid size={6}>
              <TextField
                fullWidth
                label="Email"
                value={profile?.email || ''}
                disabled
              />
            </Grid>

            <Grid size={6}>
              <TextField
                fullWidth
                label="Phone"
                placeholder="10-digit mobile number"
                {...register('phone')}
                error={!!errors.phone}
                helperText={errors.phone?.message || "Enter your contact number"}
              />
            </Grid>
          </Grid>

          {/* ACADEMIC */}
          <Typography variant="subtitle1" sx={{ mt: 3, fontWeight: 600 }}>
            Academic Information
          </Typography>

          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Roll Number"
                value={profile?.rollNumber || ''}
                disabled
                helperText="Contact admin to change roll number"
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="branch"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    label="Branch"
                    error={!!errors.branch}
                    helperText={errors.branch?.message}
                  >
                    {branches.map(b => (
                      <MenuItem key={b} value={b}>{b}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="year"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    label="Year"
                    error={!!errors.year}
                    helperText={errors.year?.message}
                  >
                    {years.map(y => (
                      <MenuItem key={y} value={y}>{y}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            <Grid size={6}>
              <TextField
                fullWidth
                label="CGPA"
                type="number"
                placeholder="8.5"
                inputProps={{ min: 0, max: 10, step: 0.01 }}
                {...register('cgpa', { valueAsNumber: true })}
                helperText="Current CGPA (0-10 scale)"
              />
            </Grid>

            <Grid size={6}>
              <TextField
                fullWidth
                label="Backlogs"
                type="number"
                placeholder="0"
                inputProps={{ min: 0 }}
                {...register('backlogs', { valueAsNumber: true })}
                helperText="Number of active backlogs"
              />
            </Grid>
          </Grid>

          {/* ADDRESS */}
          <Typography variant="subtitle1" sx={{ mt: 3, fontWeight: 600 }}>
            Address
          </Typography>

          <Grid container spacing={2}>
            <Grid size={12}>
              <TextField fullWidth label="Street" {...register('address.street')} />
            </Grid>
            <Grid size={6}>
              <TextField fullWidth label="City" {...register('address.city')} />
            </Grid>
            <Grid size={6}>
              <TextField fullWidth label="State" {...register('address.state')} />
            </Grid>
          </Grid>

          {/* SOCIAL */}
          <Typography variant="subtitle1" sx={{ mt: 3, fontWeight: 600 }}>
            Social Links
          </Typography>

          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="LinkedIn" 
                placeholder="https://linkedin.com/in/username"
                {...register('socialLinks.linkedin')} 
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="GitHub" 
                placeholder="https://github.com/username"
                {...register('socialLinks.github')} 
              />
            </Grid>
            <Grid size={12}>
              <TextField 
                fullWidth 
                label="Portfolio Website" 
                placeholder="https://yourportfolio.com"
                {...register('socialLinks.portfolio')} 
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="profile-form"
          variant="contained"
          disabled={isLoading}
        >
          {isLoading ? 'Saving…' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProfileEdit;
