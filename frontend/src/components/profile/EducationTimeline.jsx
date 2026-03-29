import {
  Box,
  Paper,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Divider,
  Card,
  CardContent,
  Stack,
  Chip,
  useTheme
} from '@mui/material';
import { Edit, School } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { elevatedSurfaceStyle, interactiveLiftStyle } from '../../theme/designSystem';

const EducationTimeline = ({ education = {}, onUpdate, isLoading }) => {
  const theme = useTheme();
  const [dialogOpen, setDialogOpen] = useState(false);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      tenth: { 
        board: '', 
        school: '', 
        year: '', 
        percentage: '' 
      },
      twelfth: { 
        board: '', 
        school: '', 
        year: '', 
        percentage: '', 
        stream: '' 
      },
      graduation: { 
        college: '', 
        branch: '', 
        startYear: '', 
        expectedGraduation: '', 
        currentCgpa: '',
        semesterGrades: []
      }
    }
  });

  // Reset form when dialog opens with current education data
  useEffect(() => {
    if (dialogOpen && education) {
      reset({
        tenth: { 
          board: education?.tenth?.board || '', 
          school: education?.tenth?.school || '', 
          year: education?.tenth?.year || '', 
          percentage: education?.tenth?.percentage || '' 
        },
        twelfth: { 
          board: education?.twelfth?.board || '', 
          school: education?.twelfth?.school || '', 
          year: education?.twelfth?.year || '', 
          percentage: education?.twelfth?.percentage || '', 
          stream: education?.twelfth?.stream || '' 
        },
        graduation: { 
          college: education?.graduation?.college || '', 
          branch: education?.graduation?.branch || '', 
          startYear: education?.graduation?.startYear || '', 
          expectedGraduation: education?.graduation?.expectedGraduation || '', 
          currentCgpa: education?.graduation?.currentCgpa || '',
          semesterGrades: education?.graduation?.semesterGrades || []
        }
      });
    }
  }, [dialogOpen, education, reset]);

  const onSubmit = (data) => {
    onUpdate(data);
    setDialogOpen(false);
  };

  const handleClose = () => {
    reset();
    setDialogOpen(false);
  };

  const { tenth, twelfth, graduation } = education;

  return (
    <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
          Education Timeline
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={() => setDialogOpen(true)}
          size="small"
        >
          Edit Education
        </Button>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Grid container spacing={2}>
        {/* Graduation */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), height: '100%' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <School color="primary" sx={{ fontSize: '1.25rem' }} />
                <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                  Graduation
                </Typography>
              </Box>
              {graduation?.college ? (
                <>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {graduation.college}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    {graduation.branch}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    {graduation.startYear} - {graduation.expectedGraduation} (Expected)
                  </Typography>
                  <Box sx={{ mt: 1.5 }}>
                    <Chip 
                      label={`CGPA: ${graduation.currentCgpa || 'N/A'}`} 
                      color="primary" 
                      size="small"
                      sx={{ height: 22, fontSize: '0.75rem' }}
                    />
                  </Box>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                  No graduation details added
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* 12th Standard */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), height: '100%' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <School color="secondary" sx={{ fontSize: '1.25rem' }} />
                <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                  12th Standard / Diploma
                </Typography>
              </Box>
              {twelfth?.school ? (
                <>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {twelfth.school}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    {twelfth.board} • {twelfth.stream}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    Year: {twelfth.year}
                  </Typography>
                  <Box sx={{ mt: 1.5 }}>
                    <Chip 
                      label={`${(() => {
                        const pct = twelfth.percentage;
                        if (typeof pct === 'number' && pct > 100) {
                          return (pct / 10).toFixed(1);
                        }
                        return pct || 'N/A';
                      })()}%`} 
                      color="secondary" 
                      size="small"
                      sx={{ height: 22, fontSize: '0.75rem' }}
                    />
                  </Box>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                  No 12th standard details added
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* 10th Standard */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), height: '100%' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <School sx={{ fontSize: '1.25rem' }} />
                <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                  10th Standard
                </Typography>
              </Box>
              {tenth?.school ? (
                <>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {tenth.school}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    {tenth.board}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                    Year: {tenth.year}
                  </Typography>
                  <Box sx={{ mt: 1.5 }}>
                    <Chip 
                      label={`${(() => {
                        const pct = tenth.percentage;
                        if (typeof pct === 'number' && pct > 100) {
                          return (pct / 10).toFixed(1);
                        }
                        return pct || 'N/A';
                      })()}%`} 
                      size="small"
                      sx={{ height: 22, fontSize: '0.75rem' }}
                    />
                  </Box>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                  No 10th standard details added
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Edit Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={handleClose} 
        maxWidth="md" 
        fullWidth
        disableEnforceFocus
        aria-labelledby="education-dialog-title"
        aria-describedby="education-dialog-description"
      >
        <DialogTitle id="education-dialog-title">Edit Education Details</DialogTitle>

        <DialogContent dividers>
          <form id="education-form" onSubmit={handleSubmit(onSubmit)}>
            {/* 10th Standard */}
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              10th Standard
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={6}>
                <Controller
                  name="tenth.board"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Board" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="tenth.school"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="School Name" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="tenth.year"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Passing Year" type="number" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="tenth.percentage"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Percentage/CGPA" type="number" />
                  )}
                />
              </Grid>
            </Grid>

            {/* 12th Standard */}
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              12th Standard / Diploma
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={6}>
                <Controller
                  name="twelfth.board"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Board" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="twelfth.school"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="School Name" />
                  )}
                />
              </Grid>
              <Grid size={4}>
                <Controller
                  name="twelfth.year"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Passing Year" type="number" />
                  )}
                />
              </Grid>
              <Grid size={4}>
                <Controller
                  name="twelfth.percentage"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Percentage/CGPA" type="number" />
                  )}
                />
              </Grid>
              <Grid size={4}>
                <Controller
                  name="twelfth.stream"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Stream" placeholder="e.g., Science (PCM)" />
                  )}
                />
              </Grid>
            </Grid>

            {/* Graduation */}
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Graduation
            </Typography>
            <Grid container spacing={2}>
              <Grid size={12}>
                <Controller
                  name="graduation.college"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="College/University Name" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="graduation.branch"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Branch/Specialization" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="graduation.currentCgpa"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Current CGPA" type="number" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="graduation.startYear"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Start Year" type="number" />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="graduation.expectedGraduation"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Expected Graduation" type="number" />
                  )}
                />
              </Grid>
            </Grid>
          </form>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="education-form"
            variant="contained"
            disabled={isLoading}
          >
            Save Education Details
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default EducationTimeline;
