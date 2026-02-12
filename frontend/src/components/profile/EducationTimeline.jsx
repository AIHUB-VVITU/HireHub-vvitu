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
  Chip
} from '@mui/material';
import { Edit, School } from '@mui/icons-material';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';

const EducationTimeline = ({ education = {}, onUpdate, isLoading }) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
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
    }
  });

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
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Education Timeline
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={() => setDialogOpen(true)}
        >
          Edit Education
        </Button>
      </Box>

      <Divider sx={{ mb: 3 }} />

      <Stack spacing={2}>
        {/* Graduation */}
        <Card variant="outlined">
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <School color="primary" />
              <Typography variant="h6">
                Graduation
              </Typography>
            </Box>
            {graduation?.college ? (
              <>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {graduation.college}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {graduation.branch}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {graduation.startYear} - {graduation.expectedGraduation} (Expected)
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Chip 
                    label={`CGPA: ${graduation.currentCgpa || 'N/A'}`} 
                    color="primary" 
                    size="small"
                  />
                </Box>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No graduation details added
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* 12th Standard */}
        <Card variant="outlined">
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <School color="secondary" />
              <Typography variant="h6">
                12th Standard / Diploma
              </Typography>
            </Box>
            {twelfth?.school ? (
              <>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {twelfth.school}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {twelfth.board} • {twelfth.stream}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Year: {twelfth.year}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Chip 
                    label={`${twelfth.percentage}%`} 
                    color="secondary" 
                    size="small"
                  />
                </Box>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No 12th standard details added
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* 10th Standard */}
        <Card variant="outlined">
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <School />
              <Typography variant="h6">
                10th Standard
              </Typography>
            </Box>
            {tenth?.school ? (
              <>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {tenth.school}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {tenth.board}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Year: {tenth.year}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Chip 
                    label={`${tenth.percentage}%`} 
                    size="small"
                  />
                </Box>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No 10th standard details added
              </Typography>
            )}
          </CardContent>
        </Card>
      </Stack>

      {/* Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Education Details</DialogTitle>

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
