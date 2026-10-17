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
  CircularProgress,
  Alert,
  Chip,
  Stack,
  Divider,
  InputAdornment,
} from '@mui/material';
import { Lock as LockIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileUpdateSchema } from '../../utils/validators';
import { useDebounce } from '../../utils/hooks/useDebounce';
import { educationLookupService } from '../../services/educationLookupService';
import { studentService } from '../../services/studentService';
import { deriveAcademicProgress } from '../../utils/academicYear';
import {
  SOCIAL_PLATFORMS,
  socialLinksToFormValues,
  socialFormValuesToPayload,
} from '../../utils/socialLinks';

const ProfileEdit = ({ open, onClose, profile, onSave, isLoading, completionMode = false }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const studentEmailMeta = profile?.studentEmailMeta || {};
  const normalizedMetaProgram = String(
    profile?.programCode || studentEmailMeta.programCode || ''
  ).trim();
  const normalizedProfileBranch = String(profile?.branch || '').trim();
  const derivedProgramCode = normalizedMetaProgram || normalizedProfileBranch;
  const derivedBranchName = String(
    profile?.branchName || studentEmailMeta.branchName || ''
  ).trim();
  const derivedBranchLabel = derivedBranchName
    ? `${derivedBranchName}${derivedProgramCode ? ` (${derivedProgramCode})` : ''}`
    : derivedProgramCode;
  const derivedBranch = derivedProgramCode;
  const derivedCollege = String(
    profile?.collegeName || studentEmailMeta.collegeName || 'VVIT'
  ).trim();
  const derivedAdmissionYear =
    profile?.admissionYear || studentEmailMeta.admissionYear || '';
  const academic = deriveAcademicProgress(derivedAdmissionYear);
  const derivedPassoutYear =
    profile?.passoutYear || studentEmailMeta.passoutYear || academic.passoutYear || '';
  const derivedYearLabel = academic.yearLabel || '';
  const hasSyncedPhone = Boolean(String(profile?.phone || '').trim());
  const hasSyncedName = Boolean(
    String(profile?.firstName || '').trim() || String(profile?.lastName || '').trim()
  );
  const missingFieldDetails = Array.isArray(profile?.profileCompletion?.missingFieldDetails)
    ? profile.profileCompletion.missingFieldDetails
    : [];
  const isCompletingProfile = Boolean(completionMode) || missingFieldDetails.length > 0;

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
      gender: '',
      counselorId: '',
      branch: '',
      section: '',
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
      parentDetails: {
        name: '',
        email: '',
        phone: '',
        relation: ''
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

  const normalizeOption = (value) => String(value || '').trim().toLowerCase();
  const resolveAutocompleteValue = (options, value) => {
    const currentValue = String(value || '').trim();
    if (!currentValue) return '';
    const exactMatch = options.find((option) => normalizeOption(option) === normalizeOption(currentValue));
    return exactMatch || currentValue;
  };

  // 🔥 ABSOLUTELY REQUIRED
  useEffect(() => {
    if (open && profile) {
      reset({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phone || '',
        gender: profile.gender || profile.sex || '',
        counselorId: profile?.counselorDetails?.id || profile?.counselorId || '',
        branch: derivedBranch,
        section: profile?.section || '',
        year: derivedYearLabel || (typeof profile.year === 'string' ? profile.year : ''),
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
        socialLinks: socialLinksToFormValues(profile.socialLinks || {}),
        parentDetails: {
          name: profile.parentDetails?.name || '',
          email: profile.parentDetails?.email || '',
          phone: profile.parentDetails?.phone || '',
          relation: profile.parentDetails?.relation || ''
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
            college: profile.education?.graduation?.college || derivedCollege,
            branch: profile.education?.graduation?.branch || derivedBranch,
            startYear: profile.education?.graduation?.startYear || derivedAdmissionYear || academic.joiningYear,
            expectedGraduation: profile.education?.graduation?.expectedGraduation || derivedPassoutYear || academic.passoutYear,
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
  }, [open, profile, reset, derivedBranch, derivedCollege, derivedAdmissionYear, derivedPassoutYear, derivedYearLabel, academic.joiningYear, academic.passoutYear]);


  const branches = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const sections = ['A', 'B', 'C', 'D', 'Other'];
  const streams = ['Science', 'Commerce', 'Arts', 'Vocational', 'Other'];
  const genderOptions = ['Male', 'Female', 'Other'];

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
  const [counselorOptions, setCounselorOptions] = useState([]);
  const [counselorLoading, setCounselorLoading] = useState(false);

  const boardQuery = useDebounce((watch('education.tenth.board') || watch('education.twelfth.board') || '').trim(), 250);
  const collegeQuery = useDebounce(watch('education.graduation.college') || '', 300);
  const tenthSchoolQuery = useDebounce(watch('education.tenth.school') || '', 300);
  const twelfthSchoolQuery = useDebounce(watch('education.twelfth.school') || '', 300);

  const onSubmit = (data) => {
    return onSave({
      ...data,
      year: derivedYearLabel || data.year,
      socialLinks: socialFormValuesToPayload(data.socialLinks || {}),
      education: {
        ...(data.education || {}),
        graduation: {
          ...(data.education?.graduation || {}),
          college: data.education?.graduation?.college || derivedCollege,
          branch: data.education?.graduation?.branch || derivedBranch,
          startYear: data.education?.graduation?.startYear || derivedAdmissionYear || academic.joiningYear,
          expectedGraduation:
            data.education?.graduation?.expectedGraduation || derivedPassoutYear || academic.passoutYear,
        },
      },
    });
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

  useEffect(() => {
    let cancelled = false;

    const loadCounselors = async () => {
      setCounselorLoading(true);
      try {
        const counselors = await studentService.getCounselors();
        if (!cancelled) {
          setCounselorOptions(Array.isArray(counselors) ? counselors : []);
        }
      } catch {
        if (!cancelled) {
          setCounselorOptions([]);
        }
      } finally {
        if (!cancelled) setCounselorLoading(false);
      }
    };

    loadCounselors();
    return () => {
      cancelled = true;
    };
  }, []);

  // watch selected state to populate districts
  const selectedState = watch('address.state');
  const districtsForState = indiaDistricts[selectedState] || [];
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState('');
  const lastFetchedPinRef = useRef(null);

  const watchedPincode = watch('address.pincode');

  useEffect(() => {
    const pincode = String(watchedPincode || '').replace(/\D/g, '').slice(0, 6);
    if (!pincode || pincode.length !== 6) {
      setPinError('');
      return;
    }

    if (lastFetchedPinRef.current === pincode) return; // already fetched

    const applyPinLookup = (entry) => {
      const postOffice = Array.isArray(entry?.PostOffice) ? entry.PostOffice[0] : null;
      const place = Array.isArray(entry?.places) ? entry.places[0] : null;

      const city = postOffice?.Name || postOffice?.Block || place?.place_name || place?.place || '';
      const district = postOffice?.District || place?.district || place?.district_name || '';
      const state = postOffice?.State || place?.state || place?.state_name || '';

      if (city) setValue('address.city', city, { shouldDirty: true });
      if (district) setValue('address.district', district, { shouldDirty: true });
      if (state) setValue('address.state', state, { shouldDirty: true });

      return Boolean(city || district || state);
    };

    const fetchPin = async () => {
      setPinLoading(true);
      setPinError('');

      const sources = [
        `https://api.postalpincode.in/pincode/${pincode}`,
        `https://api.zippopotam.us/in/${pincode}`,
        `https://api.worldpostallocations.com/pincode?postalcode=${pincode}&countrycode=IN`,
      ];

      try {
        let matched = false;

        for (const url of sources) {
          const res = await fetch(url, { headers: { Accept: 'application/json' } });
          if (!res.ok) {
            continue;
          }

          const json = await res.json();
          if (Array.isArray(json)) {
            matched = applyPinLookup(json[0]);
          } else {
            matched = applyPinLookup(json);
          }

          if (matched) {
            lastFetchedPinRef.current = pincode;
            break;
          }
        }

        if (!matched) {
          setPinError('PIN lookup could not resolve city/state automatically. You can continue manually.');
        }
      } catch (err) {
        setPinError('PIN lookup temporarily unavailable. You can continue manually.');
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
      <DialogTitle id="profile-edit-dialog-title" sx={{ pb: 1 }}>
        {isCompletingProfile ? 'Complete your profile' : 'Edit profile'}
        <Typography
          id="profile-edit-dialog-description"
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.75, fontWeight: 400 }}
        >
          {isCompletingProfile
            ? 'Fill only what is still missing. Identity details from your Microsoft / VVIT email stay locked.'
            : 'Update details your counselor needs. Account identity from email stays read-only.'}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Box component="form" id="profile-form" onSubmit={handleSubmit(onSubmit)}>
          <Alert severity="info" sx={{ mb: 2 }} icon={<LockIcon fontSize="inherit" />}>
            Locked rows come from Microsoft / your VVIT email (including joining year → current year of study and pass-out = joining + 4).
            Fill only the sections below that are still empty.
          </Alert>

          {missingFieldDetails.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                Still incomplete for profile completion:
              </Typography>
              <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                {missingFieldDetails.map((field) => (
                  <Chip key={field.key} size="small" color="warning" variant="outlined" label={field.label} />
                ))}
              </Stack>
            </Box>
          )}

          {/* 1. LOCKED IDENTITY */}
          <Typography variant="subtitle1" sx={{ mt: 1, fontWeight: 700 }}>
            1. From your account (read-only)
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            These are already known from login / VVIT email — shown for review, not editable.
          </Typography>

          <Grid container spacing={2}>
            {hasSyncedName ? (
              <>
                <Grid size={6}>
                  <TextField
                    fullWidth
                    label="First Name"
                    {...register('firstName')}
                    disabled
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid size={6}>
                  <TextField
                    fullWidth
                    label="Last Name"
                    {...register('lastName')}
                    disabled
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
              </>
            ) : null}
            <Grid size={6}>
              <TextField fullWidth label="Email" value={profile?.email || ''} disabled />
            </Grid>
            {hasSyncedPhone && (
              <Grid size={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  {...register('phone')}
                  disabled
                  InputProps={{ readOnly: true }}
                  helperText="Synced from login"
                />
              </Grid>
            )}
            <Grid size={6}>
              <TextField
                fullWidth
                label="Roll Number"
                value={profile?.rollNumber || ''}
                disabled
                helperText="From VVIT email"
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Branch"
                value={derivedBranchLabel || ''}
                disabled
                helperText="From VVIT email (program code)"
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="College"
                value={derivedCollege || 'VVIT'}
                disabled
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Joining / academic year"
                value={academic.joiningYear || derivedAdmissionYear || ''}
                disabled
                helperText="From VVIT email"
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Expected pass-out year"
                value={derivedPassoutYear || academic.passoutYear || ''}
                disabled
                helperText="Joining year + 4"
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Current year of study"
                value={derivedYearLabel || ''}
                disabled
                helperText="Calculated from joining year vs today"
              />
            </Grid>
            <Grid size={12}>
              <Controller
                name="counselorId"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={counselorOptions}
                    loading={counselorLoading}
                    value={counselorOptions.find((item) => String(item.id) === String(field.value)) || null}
                    onChange={(_, value) => field.onChange(value?.id || '')}
                    disabled
                    getOptionLabel={(option) => {
                      if (!option) return '';
                      const branch = option.branch || option.department;
                      return branch ? `${option.name} (${branch})` : option.name;
                    }}
                    isOptionEqualToValue={(option, value) => String(option.id) === String(value?.id)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Counselor"
                        helperText="Selected during onboarding"
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {counselorLoading ? <CircularProgress color="inherit" size={16} /> : null}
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
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* 2. CONTACT + ACADEMIC TO COMPLETE */}
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            2. Contact & academics to complete
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Gender, section, CGPA, and backlogs are not in your email — fill these here.
          </Typography>

          <Grid container spacing={2}>
            {!hasSyncedPhone && (
              <Grid size={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  placeholder="10-digit mobile number"
                  {...register('phone')}
                  error={!!errors.phone}
                  helperText={errors.phone?.message || 'Required for counselor contact'}
                />
              </Grid>
            )}

            {!hasSyncedName && (
              <>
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
              </>
            )}

            <Grid size={6}>
              <Controller
                name="gender"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    required
                    label="Gender"
                    error={!!errors.gender}
                    helperText={
                      errors.gender?.message ||
                      'Required for drive eligibility matching'
                    }
                  >
                    <MenuItem value=""><em>Select gender</em></MenuItem>
                    {genderOptions.map((option) => (
                      <MenuItem key={option} value={option}>{option}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="section"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    label="Section"
                    error={!!errors.section}
                    helperText={
                      errors.section?.message ||
                      'Required — class section (A/B/C/D). Not taken from email.'
                    }
                  >
                    <MenuItem value=""><em>Select section</em></MenuItem>
                    {sections.map((section) => (
                      <MenuItem key={section} value={section}>{section}</MenuItem>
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
                helperText="Current CGPA (0–10 scale)"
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

          <Divider sx={{ my: 3 }} />

          {/* 3. PARENT */}
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            3. Parent / guardian
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Recommended for counselor verification.
          </Typography>
          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Parent / Guardian Name"
                {...register('parentDetails.name')}
                error={!!errors['parentDetails?.name']}
                helperText={errors.parentDetails?.name?.message || 'Optional but recommended'}
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Parent / Guardian Email"
                {...register('parentDetails.email')}
                error={!!errors.parentDetails?.email}
                helperText={errors.parentDetails?.email?.message || ''}
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Parent / Guardian Phone"
                {...register('parentDetails.phone')}
                error={!!errors.parentDetails?.phone}
                helperText={errors.parentDetails?.phone?.message || ''}
              />
            </Grid>
            <Grid size={6}>
              <TextField
                fullWidth
                label="Relation"
                {...register('parentDetails.relation')}
                error={!!errors.parentDetails?.relation}
                helperText={errors.parentDetails?.relation?.message || ''}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            4. Education details
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            Fill 10th / 12th yourself. Graduation college, branch, and years stay locked from your VVIT email.
          </Typography>
          {lookupFallbackMode && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Live lookup is temporarily unavailable. Manual typing is enabled for school fields.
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
                    autoHighlight
                    autoSelect
                    options={boardOptions}
                    loading={boardLoading}
                    inputValue={field.value || ''}
                    onInputChange={(_, value) => field.onChange(resolveAutocompleteValue(boardOptions, value))}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? resolveAutocompleteValue(boardOptions, value) : (value || ''))}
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
                    autoHighlight
                    autoSelect
                    options={schoolOptions}
                    loading={schoolLoading}
                    value={field.value || ''}
                    onInputChange={(_, value) => field.onChange(resolveAutocompleteValue(schoolOptions, value))}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? resolveAutocompleteValue(schoolOptions, value) : (value || ''))}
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
                    autoHighlight
                    autoSelect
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
                    autoHighlight
                    autoSelect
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
                    autoHighlight
                    autoSelect
                    options={streams}
                    inputValue={field.value || ''}
                      onInputChange={(_, value) => field.onChange(resolveAutocompleteValue(streams, value))}
                      onChange={(_, value) => field.onChange(typeof value === 'string' ? resolveAutocompleteValue(streams, value) : (value || ''))}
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
                    autoHighlight
                    autoSelect
                    options={collegeOptions}
                    loading={collegeLoading}
                    value={field.value || ''}
                    disabled
                    onInputChange={(_, value) => field.onChange(resolveAutocompleteValue(collegeOptions, value))}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? resolveAutocompleteValue(collegeOptions, value) : (value || ''))}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        label="College / University"
                        placeholder="Derived from VVIT email"
                        helperText="Synced from student email"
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
                    autoHighlight
                    autoSelect
                    options={branches}
                    inputValue={field.value || ''}
                      disabled
                    onInputChange={(_, value) => field.onChange(resolveAutocompleteValue(branches, value))}
                    onChange={(_, value) => field.onChange(typeof value === 'string' ? resolveAutocompleteValue(branches, value) : (value || ''))}
                    renderInput={(params) => (
                      <TextField {...params} label="Branch / Department" placeholder="Synced from VVIT email" helperText="Derived from VVIT student email" />
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Start Year" disabled {...register('education.graduation.startYear')} helperText="Synced from VVIT email" />
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="number" label="Expected Graduation Year" disabled {...register('education.graduation.expectedGraduation')} helperText="Synced from VVIT email" />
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
          <Divider sx={{ my: 3 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            5. Address
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Used for placement communication and records.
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
                inputProps={{ maxLength: 6, inputMode: 'numeric', pattern: '[0-9]*' }}
                {...register('address.pincode')} 
                error={!!errors.address?.pincode}
                helperText={pinLoading ? 'Verifying PIN code...' : (errors.address?.pincode?.message || pinError || 'Enter 6-digit PIN code')}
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
          <Divider sx={{ my: 3 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            6. Social links & profiles
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            Enter only your username / handle. We attach the base URL automatically (optional).
          </Typography>

          <Grid container spacing={2}>
            {['linkedin', 'github', 'twitter', 'leetcode', 'youtube'].map((key) => {
              const meta = SOCIAL_PLATFORMS[key];
              return (
                <Grid size={6} key={key}>
                  <TextField
                    fullWidth
                    label={meta.label}
                    placeholder={meta.placeholder}
                    {...register(`socialLinks.${key}`)}
                    error={!!errors.socialLinks?.[key]}
                    helperText={errors.socialLinks?.[key]?.message || `Username only`}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                            {meta.prefix}
                          </Typography>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              );
            })}
            <Grid size={6}>
              <TextField
                fullWidth
                label={SOCIAL_PLATFORMS.portfolio.label}
                placeholder={SOCIAL_PLATFORMS.portfolio.placeholder}
                {...register('socialLinks.portfolio')}
                error={!!errors.socialLinks?.portfolio}
                helperText={errors.socialLinks?.portfolio?.message || 'Site domain only, e.g. mysite.com'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography variant="caption" color="text.secondary">
                        {SOCIAL_PLATFORMS.portfolio.prefix}
                      </Typography>
                    </InputAdornment>
                  ),
                }}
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
          {isLoading ? 'Saving…' : isCompletingProfile ? 'Save progress' : 'Save changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProfileEdit;
