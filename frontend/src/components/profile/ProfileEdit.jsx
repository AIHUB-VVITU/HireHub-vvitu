import { useEffect, useState, useRef } from 'react';
import { Controller } from 'react-hook-form';
import indiaDistricts from '../../utils/indiaDistricts';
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
    setValue,
    formState: { errors },
    control,
    watch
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
        line1: '',
        line2: '',
        landmark: '',
        city: '',
        district: '',
        state: '',
        pincode: '',
        country: 'India'
      },
      socialLinks: {
        linkedin: '',
        github: '',
        portfolio: '',
        twitter: '',
        leetcode: '',
        youtube: ''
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
          line1: profile.address?.line1 || profile.address?.street || '',
          line2: profile.address?.line2 || '',
          landmark: profile.address?.landmark || '',
          city: profile.address?.city || '',
          district: profile.address?.district || '',
          state: profile.address?.state || '',
          pincode: profile.address?.pincode || '',
          country: profile.address?.country || 'India'
        },
        socialLinks: {
          linkedin: profile.socialLinks?.linkedin || '',
          github: profile.socialLinks?.github || '',
          portfolio: profile.socialLinks?.portfolio || '',
          twitter: profile.socialLinks?.twitter || '',
          leetcode: profile.socialLinks?.leetcode || '',
          youtube: profile.socialLinks?.youtube || ''
        }
      });
    }
  }, [open, profile, reset]);


  const branches = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const years = ['First Year', 'Second Year', 'Third Year', 'Final Year'];

  const onSubmit = (data) => {
    onSave(data);
  };

  // watch selected state to populate districts
  const selectedState = watch('address.state');
  const districtsForState = indiaDistricts[selectedState] || [];
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState('');
  const lastFetchedPinRef = useRef(null);

  const watchedPincode = watch('address.pincode');

  useEffect(() => {
    const pincode = watchedPincode;
    if (!pincode || pincode.length !== 6) {
      setPinError('');
      return;
    }

    if (lastFetchedPinRef.current === pincode) return; // already fetched

    const fetchPin = async () => {
      setPinLoading(true);
      setPinError('');
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
        const json = await res.json();
        if (!Array.isArray(json) || json.length === 0) {
          setPinError('Failed to verify PIN code');
          setPinLoading(false);
          return;
        }

        const entry = json[0];
        if (entry.Status !== 'Success' || !Array.isArray(entry.PostOffice) || entry.PostOffice.length === 0) {
          setPinError('PIN code not found. Please check the number.');
          setPinLoading(false);
          return;
        }

        const po = entry.PostOffice[0];
        // Auto-fill city, district, state
        if (po.Name) setValue('address.city', po.Name);
        if (po.District) setValue('address.district', po.District);
        if (po.State) setValue('address.state', po.State);

        lastFetchedPinRef.current = pincode;
      } catch (err) {
        setPinError('Error verifying PIN code. Please try again later.');
      } finally {
        setPinLoading(false);
      }
    };

    fetchPin();
  }, [watchedPincode, setValue]);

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
              <TextField
                fullWidth
                label="Branch"
                value={profile?.branch || ''}
                disabled
                helperText="Contact placement office to update branch"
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
              <TextField 
                fullWidth 
                label="Address Line 1" 
                placeholder="House/Flat No, Building Name"
                {...register('address.line1')} 
                error={!!errors.address?.line1}
                helperText={errors.address?.line1?.message}
              />
            </Grid>
            <Grid size={12}>
              <TextField 
                fullWidth 
                label="Address Line 2 (Optional)" 
                placeholder="Street Name, Area"
                {...register('address.line2')} 
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="Landmark (Optional)" 
                placeholder="Near..."
                {...register('address.landmark')} 
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="City/Town" 
                placeholder="Enter city name"
                {...register('address.city')} 
                error={!!errors.address?.city}
                helperText={errors.address?.city?.message}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="address.district"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    label="District (Optional)"
                    disabled={districtsForState.length === 0}
                    helperText={districtsForState.length === 0 ? 'Select state first or enter manually' : ''}
                  >
                    <MenuItem value="">Select District</MenuItem>
                    {districtsForState.map((d) => (
                      <MenuItem key={d} value={d}>{d}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="address.state"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    label="State"
                    error={!!errors.address?.state}
                    helperText={errors.address?.state?.message}
                  >
                    <MenuItem value="">Select State</MenuItem>
                    <MenuItem value="Andhra Pradesh">Andhra Pradesh</MenuItem>
                    <MenuItem value="Arunachal Pradesh">Arunachal Pradesh</MenuItem>
                    <MenuItem value="Assam">Assam</MenuItem>
                    <MenuItem value="Bihar">Bihar</MenuItem>
                    <MenuItem value="Chhattisgarh">Chhattisgarh</MenuItem>
                    <MenuItem value="Goa">Goa</MenuItem>
                    <MenuItem value="Gujarat">Gujarat</MenuItem>
                    <MenuItem value="Haryana">Haryana</MenuItem>
                    <MenuItem value="Himachal Pradesh">Himachal Pradesh</MenuItem>
                    <MenuItem value="Jharkhand">Jharkhand</MenuItem>
                    <MenuItem value="Karnataka">Karnataka</MenuItem>
                    <MenuItem value="Kerala">Kerala</MenuItem>
                    <MenuItem value="Madhya Pradesh">Madhya Pradesh</MenuItem>
                    <MenuItem value="Maharashtra">Maharashtra</MenuItem>
                    <MenuItem value="Manipur">Manipur</MenuItem>
                    <MenuItem value="Meghalaya">Meghalaya</MenuItem>
                    <MenuItem value="Mizoram">Mizoram</MenuItem>
                    <MenuItem value="Nagaland">Nagaland</MenuItem>
                    <MenuItem value="Odisha">Odisha</MenuItem>
                    <MenuItem value="Punjab">Punjab</MenuItem>
                    <MenuItem value="Rajasthan">Rajasthan</MenuItem>
                    <MenuItem value="Sikkim">Sikkim</MenuItem>
                    <MenuItem value="Tamil Nadu">Tamil Nadu</MenuItem>
                    <MenuItem value="Telangana">Telangana</MenuItem>
                    <MenuItem value="Tripura">Tripura</MenuItem>
                    <MenuItem value="Uttar Pradesh">Uttar Pradesh</MenuItem>
                    <MenuItem value="Uttarakhand">Uttarakhand</MenuItem>
                    <MenuItem value="West Bengal">West Bengal</MenuItem>
                    <MenuItem value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</MenuItem>
                    <MenuItem value="Chandigarh">Chandigarh</MenuItem>
                    <MenuItem value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</MenuItem>
                    <MenuItem value="Delhi">Delhi</MenuItem>
                    <MenuItem value="Jammu and Kashmir">Jammu and Kashmir</MenuItem>
                    <MenuItem value="Ladakh">Ladakh</MenuItem>
                    <MenuItem value="Lakshadweep">Lakshadweep</MenuItem>
                    <MenuItem value="Puducherry">Puducherry</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="PIN Code" 
                placeholder="6-digit PIN code"
                inputProps={{ maxLength: 6 }}
                {...register('address.pincode')} 
                error={!!errors.address?.pincode || !!pinError}
                helperText={pinLoading ? 'Verifying PIN code...' : (pinError ? pinError : (errors.address?.pincode?.message || 'Enter 6-digit PIN code'))}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="Country" 
                {...register('address.country')} 
                error={!!errors.address?.country}
                helperText={errors.address?.country?.message}
              />
            </Grid>
          </Grid>

          {/* SOCIAL */}
          <Typography variant="subtitle1" sx={{ mt: 3, fontWeight: 600 }}>
            Social Links & Profiles
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            Add your professional profiles (all optional)
          </Typography>

          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="LinkedIn" 
                placeholder="https://linkedin.com/in/username"
                {...register('socialLinks.linkedin')} 
                error={!!errors.socialLinks?.linkedin}
                helperText={errors.socialLinks?.linkedin?.message}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="GitHub" 
                placeholder="https://github.com/username"
                {...register('socialLinks.github')} 
                error={!!errors.socialLinks?.github}
                helperText={errors.socialLinks?.github?.message}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="Portfolio Website" 
                placeholder="https://yourportfolio.com"
                {...register('socialLinks.portfolio')} 
                error={!!errors.socialLinks?.portfolio}
                helperText={errors.socialLinks?.portfolio?.message}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="Twitter/X" 
                placeholder="https://twitter.com/username"
                {...register('socialLinks.twitter')} 
                error={!!errors.socialLinks?.twitter}
                helperText={errors.socialLinks?.twitter?.message}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="LeetCode" 
                placeholder="https://leetcode.com/username"
                {...register('socialLinks.leetcode')} 
                error={!!errors.socialLinks?.leetcode}
                helperText={errors.socialLinks?.leetcode?.message}
              />
            </Grid>
            <Grid size={6}>
              <TextField 
                fullWidth 
                label="YouTube Channel" 
                placeholder="https://youtube.com/@channel"
                {...register('socialLinks.youtube')} 
                error={!!errors.socialLinks?.youtube}
                helperText={errors.socialLinks?.youtube?.message}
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
