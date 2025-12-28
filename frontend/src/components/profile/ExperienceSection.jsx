import { useState } from 'react';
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
  Chip,
  Stack,
  IconButton,
  Card,
  CardContent,
  Divider,
  Alert,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { Add, Edit, Delete, Work, CalendarToday } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';

const ExperienceCard = ({ experience, onEdit, onDelete }) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {experience.role}
            </Typography>
            <Typography variant="body1" color="primary" gutterBottom>
              {experience.company}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CalendarToday fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {experience.startDate} - {experience.current ? 'Present' : experience.endDate}
              </Typography>
              {experience.location && (
                <Chip label={experience.location} size="small" />
              )}
            </Box>

            {experience.description && (
              <Typography variant="body2" sx={{ mt: 1.5, mb: 2 }}>
                {experience.description}
              </Typography>
            )}

            {experience.skills && experience.skills.length > 0 && (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                {experience.skills.map((skill, index) => (
                  <Chip key={index} label={skill} size="small" variant="outlined" />
                ))}
              </Stack>
            )}
          </Box>

          <Box>
            <IconButton size="small" onClick={() => onEdit(experience)}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => onDelete(experience.id)}>
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const ExperienceDialog = ({ open, onClose, onSave, experience, isLoading }) => {
  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: experience || {
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      current: false,
      location: '',
      description: ''
    }
  });

  const isCurrent = watch('current');

  const onSubmit = (data) => {
    onSave(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {experience ? 'Edit Experience' : 'Add New Experience'}
      </DialogTitle>

      <DialogContent dividers>
        <form id="experience-form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <Controller
                name="company"
                control={control}
                rules={{ required: 'Company name is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Company Name *"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={12}>
              <Controller
                name="role"
                control={control}
                rules={{ required: 'Role is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Role/Position *"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="startDate"
                control={control}
                rules={{ required: 'Start date is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Start Date *"
                    type="month"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="endDate"
                control={control}
                rules={{ 
                  validate: (value) => {
                    if (!isCurrent && !value) {
                      return 'End date is required';
                    }
                    return true;
                  }
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="End Date"
                    type="month"
                    disabled={isCurrent}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="current"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Currently working here"
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Location"
                    placeholder="e.g., Remote, Hyderabad"
                  />
                )}
              />
            </Grid>

            <Grid size={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={4}
                    label="Description"
                    placeholder="Describe your responsibilities and achievements..."
                  />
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
          form="experience-form"
          variant="contained"
          disabled={isLoading}
        >
          {experience ? 'Update' : 'Add'} Experience
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ExperienceSection = ({ experience = [], onAdd, onUpdate, onDelete, isLoading }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);

  const handleEdit = (exp) => {
    setEditingExperience(exp);
    setDialogOpen(true);
  };

  const handleSave = (expData) => {
    if (editingExperience) {
      onUpdate(editingExperience.id, expData);
    } else {
      onAdd(expData);
    }
    setDialogOpen(false);
    setEditingExperience(null);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setEditingExperience(null);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Work color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Experience & Internships
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setDialogOpen(true)}
        >
          Add Experience
        </Button>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {experience.length === 0 ? (
        <Alert severity="info">
          No experience added yet. Add internships or work experience to strengthen your profile!
        </Alert>
      ) : (
        experience.map((exp) => (
          <ExperienceCard
            key={exp.id}
            experience={exp}
            onEdit={handleEdit}
            onDelete={onDelete}
          />
        ))
      )}

      <ExperienceDialog
        open={dialogOpen}
        onClose={handleClose}
        onSave={handleSave}
        experience={editingExperience}
        isLoading={isLoading}
      />
    </Paper>
  );
};

export default ExperienceSection;
