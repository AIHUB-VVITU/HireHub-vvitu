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
  Avatar,
  useMediaQuery,
  useTheme,
  Autocomplete,
  CircularProgress
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileUpdateSchema } from '../../utils/validators';
import { useDebounce } from '../../utils/hooks/useDebounce';
import { educationLookupService } from '../../services/educationLookupService';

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
      },
      education: {
        tenth: {
          board: '',
          school: '',
          year: '',
          percentage: '',
          imageUrl: ''
        },
        twelfth: {
          board: '',
          school: '',
          year: '',
          percentage: '',
          stream: '',
          imageUrl: ''
        },
        graduation: {
          college: '',
          branch: '',
          startYear: '',
          expectedGraduation: '',
          currentCgpa: '',
          activeBacklogs: '',
          clearedBacklogs: '',
          totalBacklogs: '',
          imageUrl: ''
        }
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
        },
        education: {
          tenth: {
            board: profile.education?.tenth?.board || '',
            school: profile.education?.tenth?.school || '',
            year: profile.education?.tenth?.year || '',
            percentage: profile.education?.tenth?.percentage || '',
            imageUrl: profile.education?.tenth?.imageUrl || ''
          },
          twelfth: {
            board: profile.education?.twelfth?.board || '',
            school: profile.education?.twelfth?.school || '',
            year: profile.education?.twelfth?.year || '',
            percentage: profile.education?.twelfth?.percentage || '',
            stream: profile.education?.twelfth?.stream || '',
            imageUrl: profile.education?.twelfth?.imageUrl || ''
          },
          graduation: {
            college: profile.education?.graduation?.college || '',
            branch: profile.education?.graduation?.branch || '',
            startYear: profile.education?.graduation?.startYear || '',
            expectedGraduation: profile.education?.graduation?.expectedGraduation || '',
            currentCgpa: profile.education?.graduation?.currentCgpa || '',
            activeBacklogs: profile.education?.graduation?.activeBacklogs || '',
            clearedBacklogs: profile.education?.graduation?.clearedBacklogs || '',
            totalBacklogs: profile.education?.graduation?.totalBacklogs || '',
            imageUrl: profile.education?.graduation?.imageUrl || ''
          }
        }
      });
      setEducationPreviews({
        tenth: profile.education?.tenth?.imageUrl || '',
        twelfth: profile.education?.twelfth?.imageUrl || '',
        graduation: profile.education?.graduation?.imageUrl || ''
      });
    }
  }, [open, profile, reset]);


  const branches = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const years = ['First Year', 'Second Year', 'Third Year', 'Final Year'];
  const streams = ['Science', 'Commerce', 'Arts', 'Vocational', 'Other'];

  const [collegeOptions, setCollegeOptions] = useState([]);
  const [collegeLoading, setCollegeLoading] = useState(false);
  const [schoolOptions, setSchoolOptions] = useState([]);
  const [schoolLoading, setSchoolLoading] = useState(false);
  const [boardOptions, setBoardOptions] = useState([]);
  const [boardLoading, setBoardLoading] = useState(false);
  const [boardSourceLabel, setBoardSourceLabel] = useState('Waiting for live query');
  const [institutionSourceLabel, setInstitutionSourceLabel] = useState('Waiting for live query');
  const [lookupFallbackMode, setLookupFallbackMode] = useState(false);
  const [educationPreviews, setEducationPreviews] = useState({
    tenth: '',
    twelfth: '',
    graduation: ''
  });

  const boardQuery = useDebounce((watch('education.tenth.board') || watch('education.twelfth.board') || '').trim(), 250);
  const collegeQuery = useDebounce(watch('education.graduation.college') || '', 300);
  const tenthSchoolQuery = useDebounce(watch('education.tenth.school') || '', 300);
  const twelfthSchoolQuery = useDebounce(watch('education.twelfth.school') || '', 300);

  const onSubmit = (data) => {
    onSave(data);
  };

  const handleEducationImageSelect = (section, fieldPath) => (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      setEducationPreviews((current) => ({ ...current, [section]: dataUrl }));
      setValue(fieldPath, dataUrl, { shouldDirty: true });
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    let cancelled = false;

    const loadBoards = async () => {
      const query = String(boardQuery || '').trim();
      setBoardLoading(true);
      try {
        const results = await educationLookupService.searchBoards(query);
        if (!cancelled) {
          setBoardOptions(results);
          setBoardSourceLabel(educationLookupService.getLookupInfo('boards')?.label || 'Unknown source');
          setLookupFallbackMode(false);
        }
      } catch {
        if (!cancelled) {
          setBoardOptions(['CBSE', 'ICSE', 'CISCE', 'NIOS', 'State Board', 'Other']);
          setBoardSourceLabel('Lookup unavailable - continue typing manually');
          setLookupFallbackMode(true);
        }
      } finally {
        if (!cancelled) setBoardLoading(false);
      }
    };

    loadBoards();
    return () => {
      cancelled = true;
    };
  }, [boardQuery]);

  useEffect(() => {
    let cancelled = false;

    const loadInstitutions = async () => {
      const query = String(collegeQuery || '').trim();
      if (query.length < 2) {
        setCollegeOptions([]);
        return;
      }

      setCollegeLoading(true);
      try {
        const results = await educationLookupService.searchInstitutions(query);
        if (!cancelled) {
          setCollegeOptions(results);
          setInstitutionSourceLabel(educationLookupService.getLookupInfo('institutions')?.label || 'Unknown source');
          setLookupFallbackMode(false);
        }
      } catch {
        if (!cancelled) {
          setCollegeOptions([]);
          setInstitutionSourceLabel('Lookup unavailable - continue typing manually');
          setLookupFallbackMode(true);
        }
      } finally {
        if (!cancelled) setCollegeLoading(false);
      }
    };

    loadInstitutions();
    return () => {
      cancelled = true;
    };
  }, [collegeQuery]);

  useEffect(() => {
    let cancelled = false;

    const loadSchools = async () => {
      const query = String(tenthSchoolQuery || twelfthSchoolQuery || '').trim();
      if (query.length < 2) {
        setSchoolOptions([]);
        return;
      }

      setSchoolLoading(true);
      try {
        const results = await educationLookupService.searchInstitutions(query);
        if (!cancelled) {
          setSchoolOptions(results);
          setInstitutionSourceLabel(educationLookupService.getLookupInfo('institutions')?.label || 'Unknown source');
          setLookupFallbackMode(false);
        }
      } catch {
        if (!cancelled) {
          setSchoolOptions([]);
          setInstitutionSourceLabel('Lookup unavailable - continue typing manually');
          setLookupFallbackMode(true);
        }
      } finally {
        if (!cancelled) setSchoolLoading(false);
      }
    };

    loadSchools();
    return () => {
      cancelled = true;
    };
  }, [tenthSchoolQuery, twelfthSchoolQuery]);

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

          <Typography variant="subtitle1" sx={{ mt: 3, fontWeight: 600 }}>
            Education Details
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            Searchable institution fields are live where available. Official source lookups can be swapped via `VITE_EDUCATION_LOOKUP_API`.
          </Typography>
          {lookupFallbackMode && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Live lookup is temporarily unavailable. Manual typing is enabled for all education fields.
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>10th Standard</Typography>
            </Grid>

            <Grid size={6}>
              <Controller
                name="education.tenth.board"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={boardOptions}
                    loading={boardLoading}
                    inputValue={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value || '')}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? value : (value || ''))}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Board"
                        placeholder="Search board"
                        helperText={`Source: ${boardSourceLabel}`}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {boardLoading ? <CircularProgress color="inherit" size={16} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="education.tenth.school"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={schoolOptions}
                    loading={schoolLoading}
                    value={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value)}
                    onChange={(_, value) => field.onChange(value || '')}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="School Name"
                        placeholder="Type to search"
                        helperText={`Source: ${institutionSourceLabel}`}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {schoolLoading ? <CircularProgress color="inherit" size={16} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Passing Year" {...register('education.tenth.year')} />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Percentage / CGPA" {...register('education.tenth.percentage')} />
            </Grid>

            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Avatar
                  variant="rounded"
                  src={educationPreviews.tenth}
                  sx={{ width: 72, height: 72, bgcolor: 'primary.main' }}
                >
                  {watch('education.tenth.school')?.[0] || '1'}
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Thumbnail Image</Typography>
                  <Button component="label" variant="outlined" size="small" sx={{ mt: 0.75 }}>
                    {educationPreviews.tenth ? 'Change Image' : 'Add Image'}
                    <input hidden type="file" accept="image/*" onChange={handleEducationImageSelect('tenth', 'education.tenth.imageUrl')} />
                  </Button>
                </Box>
              </Box>
            </Grid>

            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, mt: 1 }}>12th Standard</Typography>
            </Grid>

            <Grid size={6}>
              <Controller
                name="education.twelfth.board"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={boardOptions}
                    loading={boardLoading}
                    inputValue={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value || '')}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? value : (value || ''))}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Board"
                        placeholder="Search board"
                        helperText={`Source: ${boardSourceLabel}`}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {boardLoading ? <CircularProgress color="inherit" size={16} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="education.twelfth.school"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={schoolOptions}
                    loading={schoolLoading}
                    value={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value)}
                    onChange={(_, value) => field.onChange(value || '')}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="School / Junior College"
                        placeholder="Type to search"
                        helperText={`Source: ${institutionSourceLabel}`}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {schoolLoading ? <CircularProgress color="inherit" size={16} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="education.twelfth.stream"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={streams}
                    inputValue={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value || '')}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? value : (value || ''))}
                    renderInput={(params) => (
                      <TextField {...params} label="Stream" placeholder="Science / Commerce / Arts" />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Passing Year" {...register('education.twelfth.year')} />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Percentage / CGPA" {...register('education.twelfth.percentage')} />
            </Grid>

            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Avatar
                  variant="rounded"
                  src={educationPreviews.twelfth}
                  sx={{ width: 72, height: 72, bgcolor: 'secondary.main' }}
                >
                  {watch('education.twelfth.school')?.[0] || '1'}
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Thumbnail Image</Typography>
                  <Button component="label" variant="outlined" size="small" sx={{ mt: 0.75 }}>
                    {educationPreviews.twelfth ? 'Change Image' : 'Add Image'}
                    <input hidden type="file" accept="image/*" onChange={handleEducationImageSelect('twelfth', 'education.twelfth.imageUrl')} />
                  </Button>
                </Box>
              </Box>
            </Grid>

            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, mt: 1 }}>Graduation</Typography>
            </Grid>

            <Grid size={12}>
              <Controller
                name="education.graduation.college"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={collegeOptions}
                    loading={collegeLoading}
                    value={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value)}
                    onChange={(_, value) => field.onChange(value || '')}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        label="College / University"
                        placeholder="Type to search live institutions"
                        helperText={`Source: ${institutionSourceLabel}`}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {collegeLoading ? <CircularProgress color="inherit" size={16} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="education.graduation.branch"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    freeSolo
                    options={branches}
                    inputValue={field.value || ''}
                    onInputChange={(_, value) => field.onChange(value || '')}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? value : (value || ''))}
                    renderInput={(params) => (
                      <TextField {...params} label="Branch / Department" placeholder="Search branch" />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Start Year" {...register('education.graduation.startYear')} />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Expected Graduation Year" {...register('education.graduation.expectedGraduation')} />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Current CGPA" inputProps={{ min: 0, max: 10, step: 0.01 }} {...register('education.graduation.currentCgpa')} />
            </Grid>

            <Grid size={4}>
              <TextField fullWidth type="number" label="Active Backlogs" {...register('education.graduation.activeBacklogs')} />
            </Grid>

            <Grid size={4}>
              <TextField fullWidth type="number" label="Cleared Backlogs" {...register('education.graduation.clearedBacklogs')} />
            </Grid>

            <Grid size={4}>
              <TextField fullWidth type="number" label="Total Backlogs" {...register('education.graduation.totalBacklogs')} />
            </Grid>

            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Avatar
                  variant="rounded"
                  src={educationPreviews.graduation}
                  sx={{ width: 72, height: 72, bgcolor: 'primary.dark' }}
                >
                  {watch('education.graduation.college')?.[0] || 'G'}
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Thumbnail Image</Typography>
                  <Button component="label" variant="outlined" size="small" sx={{ mt: 0.75 }}>
                    {educationPreviews.graduation ? 'Change Image' : 'Add Image'}
                    <input hidden type="file" accept="image/*" onChange={handleEducationImageSelect('graduation', 'education.graduation.imageUrl')} />
                  </Button>
                </Box>
              </Box>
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
