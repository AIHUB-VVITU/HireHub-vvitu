import { useState, useEffect } from 'react';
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
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  useTheme
} from '@mui/material';
import { Add, Edit, Delete, Work, CalendarToday } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { elevatedSurfaceStyle, softInsetStyle, interactiveLiftStyle } from '../../theme/designSystem';

const ExperienceCard = ({ experience, onEdit, onDelete }) => {
  return (
    <Card sx={(theme) => ({ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), mb: 0, height: '100%', display: 'flex', flexDirection: 'column' })}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>
              {experience.role}
            </Typography>
            <Typography variant="body2" color="primary" gutterBottom>
              {experience.company}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <CalendarToday fontSize="small" color="action" sx={{ fontSize: '0.9rem' }} />
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                {experience.startDate} - {experience.current ? 'Present' : experience.endDate}
              </Typography>
              {experience.location && (
                <Chip label={experience.location} size="small" sx={{ height: 20 }} />
              )}
            </Box>

            {experience.description && (
              <Typography variant="body2" sx={{ mt: 1, mb: 1, fontSize: '0.875rem' }}>
                {experience.description}
              </Typography>
            )}

            {experience.skills && experience.skills.length > 0 && (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {experience.skills.map((skill, index) => (
                  <Chip key={index} label={skill} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.75rem' }} />
                ))}
              </Stack>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 0.5 }}>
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
    defaultValues: {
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

  // Reset form when experience changes (for editing)
  useEffect(() => {
    if (open) {
      if (experience) {
        // Format dates for month input (YYYY-MM)
        const formatDateForInput = (dateStr) => {
          if (!dateStr) return '';
          // If already in YYYY-MM format, return as is
          if (dateStr.match(/^\d{4}-\d{2}$/)) return dateStr;
          // If in other format, try to parse
          try {
            const date = new Date(dateStr);
            if (!isNaN(date.getTime())) {
              const year = date.getFullYear();
              const month = String(date.getMonth() + 1).padStart(2, '0');
              return `${year}-${month}`;
            }
          } catch (e) {
            // If parsing fails, try to extract YYYY-MM from string
            const match = dateStr.match(/(\d{4})-(\d{2})/);
            if (match) return `${match[1]}-${match[2]}`;
          }
          return '';
        };

        reset({
          company: experience.company || '',
          role: experience.role || '',
          startDate: formatDateForInput(experience.startDate),
          endDate: formatDateForInput(experience.endDate),
          current: experience.current || false,
          location: experience.location || '',
          description: experience.description || ''
        });
      } else {
        // Reset to empty form for new experience
        reset({
          company: '',
          role: '',
          startDate: '',
          endDate: '',
          current: false,
          location: '',
          description: ''
        });
      }
    }
  }, [open, experience, reset]);

  const onSubmit = (data) => {
    onSave(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
      disableEnforceFocus
      aria-labelledby="experience-dialog-title"
      aria-describedby="experience-dialog-description"
    >
      <DialogTitle id="experience-dialog-title">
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
                    type="date"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    InputLabelProps={{
                      shrink: true
                    }}
                    sx={{
                      '& input[type="date"]::-webkit-calendar-picker-indicator': {
                        filter: 'invert(0.5)'
                      }
                    }}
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
                    type="date"
                    disabled={isCurrent}
                    error={!!fieldState.error}
                    InputLabelProps={{
                      shrink: true
                    }}
                    helperText={fieldState.error?.message}
                    sx={{
                      '& input[type="date"]::-webkit-calendar-picker-indicator': {
                        filter: 'invert(0.5)'
                      }
                    }}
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
  const theme = useTheme();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);

  // Remove duplicates based on company + role + startDate
  const uniqueExperiences = experience.filter((exp, index, self) => 
    index === self.findIndex((e) => 
      e.company === exp.company && 
      e.role === exp.role && 
      e.startDate === exp.startDate &&
      (e.id === exp.id || (!e.id && !exp.id))
    )
  );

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
    <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Work color="primary" sx={{ fontSize: '1.25rem' }} />
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
            Experience & Internships
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setDialogOpen(true)}
          size="small"
        >
          Add Experience
        </Button>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {uniqueExperiences.length === 0 ? (
        <Alert severity="info">
          No experience added yet. Add internships or work experience to strengthen your profile!
        </Alert>
      ) : (
        <TableContainer sx={{ ...softInsetStyle(theme), maxHeight: 500, borderRadius: 2 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'primary.lighter', py: 1.5 }}>Company</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'primary.lighter', py: 1.5 }}>Role</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'primary.lighter', py: 1.5 }}>Duration</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'primary.lighter', py: 1.5 }}>Skills</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'primary.lighter', py: 1.5, width: 120 }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {uniqueExperiences.map((exp) => (
                <TableRow 
                  key={exp.id || `${exp.company}-${exp.role}-${exp.startDate}`}
                  sx={{ 
                    '&:hover': { bgcolor: 'action.hover' },
                    '& td': { py: 2 }
                  }}
                >
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {exp.company}
                    </Typography>
                    {exp.location && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        📍 {exp.location}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {exp.role}
                    </Typography>
                    {exp.description && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {exp.description.length > 60 ? exp.description.substring(0, 60) + '...' : exp.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                    </Typography>
                    {exp.current && (
                      <Chip label="Current" size="small" color="success" sx={{ height: 18, fontSize: '0.7rem', mt: 0.5 }} />
                    )}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {exp.skills && exp.skills.slice(0, 3).map((skill, index) => (
                        <Chip key={index} label={skill} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
                      ))}
                      {exp.skills && exp.skills.length > 3 && (
                        <Chip label={`+${exp.skills.length - 3}`} size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(exp)}>
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => onDelete(exp.id)}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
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
