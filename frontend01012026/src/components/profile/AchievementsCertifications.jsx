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
  IconButton,
  Card,
  CardContent,
  Divider,
  Alert,
  Tabs,
  Tab,
  Stack
} from '@mui/material';
import { Add, Delete, EmojiEvents, VerifiedUser, Edit } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';

const AchievementCard = ({ achievement, onEdit, onDelete }) => {
  return (
    <Card sx={{ mb: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5, fontSize: '1rem' }}>
              {achievement.title}
            </Typography>
            {achievement.organization && (
              <Typography variant="body2" color="primary" gutterBottom sx={{ fontSize: '0.875rem' }}>
                {achievement.organization}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom sx={{ fontSize: '0.75rem' }}>
              {achievement.date}
            </Typography>
            {achievement.description && (
              <Typography variant="body2" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                {achievement.description}
              </Typography>
            )}
            {achievement.category && (
              <Chip label={achievement.category} size="small" sx={{ mt: 0.5, height: 20, fontSize: '0.75rem' }} />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={() => onEdit(achievement)}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => onDelete(achievement.id)}>
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const CertificationCard = ({ certification, onEdit, onDelete }) => {
  return (
    <Card sx={{ mb: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5, fontSize: '1rem' }}>
              {certification.name}
            </Typography>
            {certification.platform && (
              <Typography variant="body2" color="primary" gutterBottom sx={{ fontSize: '0.875rem' }}>
                {certification.platform}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: '0.75rem' }}>
              Completed: {certification.completionDate}
            </Typography>
            {certification.expiryDate && (
              <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: '0.75rem' }}>
                Expires: {certification.expiryDate}
              </Typography>
            )}
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              {certification.credentialId && (
                <Chip label={`ID: ${certification.credentialId}`} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.75rem' }} />
              )}
              {certification.credentialUrl && (
                <Button 
                  size="small" 
                  href={certification.credentialUrl} 
                  target="_blank"
                  variant="text"
                  sx={{ fontSize: '0.75rem', p: 0.5 }}
                >
                  View Credential
                </Button>
              )}
            </Stack>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={() => onEdit(certification)}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => onDelete(certification.id)}>
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const AchievementDialog = ({ open, onClose, onSave, achievement, isLoading }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      title: '',
      organization: '',
      date: '',
      description: '',
      category: ''
    }
  });

  // Populate form when editing
  useEffect(() => {
    if (achievement && open) {
      reset({
        title: achievement.title || '',
        organization: achievement.organization || '',
        date: achievement.date || '',
        description: achievement.description || '',
        category: achievement.category || ''
      });
    } else if (!achievement && open) {
      reset({
        title: '',
        organization: '',
        date: '',
        description: '',
        category: ''
      });
    }
  }, [achievement, open, reset]);

  const onSubmit = (data) => {
    onSave(achievement ? { ...data, id: achievement.id } : data);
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
      maxWidth="sm" 
      fullWidth
      disableEnforceFocus
      aria-labelledby="achievement-dialog-title"
      aria-describedby="achievement-dialog-description"
    >
      <DialogTitle id="achievement-dialog-title">
        {achievement ? 'Edit Achievement' : 'Add New Achievement'}
      </DialogTitle>

      <DialogContent dividers>
        <form id="achievement-form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <Controller
                name="title"
                control={control}
                rules={{ required: 'Title is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Achievement Title *"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="organization"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Organization"
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="date"
                control={control}
                rules={{ required: 'Date is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Date *"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldState.error}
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

            <Grid size={12}>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    select
                    label="Category"
                    SelectProps={{ native: true }}
                    InputLabelProps={{ shrink: true }}
                  >
                    <option value="">Select Category</option>
                    <option value="Academic">Academic</option>
                    <option value="Technical">Technical</option>
                    <option value="Sports">Sports</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Leadership">Leadership</option>
                  </TextField>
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
                    rows={3}
                    label="Description"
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
          form="achievement-form"
          variant="contained"
          disabled={isLoading}
        >
          {achievement ? 'Update Achievement' : 'Add Achievement'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CertificationDialog = ({ open, onClose, onSave, certification, isLoading }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      name: '',
      platform: '',
      completionDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: ''
    }
  });

  // Populate form when editing
  useEffect(() => {
    if (certification && open) {
      reset({
        name: certification.name || '',
        platform: certification.platform || '',
        completionDate: certification.completionDate || '',
        expiryDate: certification.expiryDate || '',
        credentialId: certification.credentialId || '',
        credentialUrl: certification.credentialUrl || ''
      });
    } else if (!certification && open) {
      reset({
        name: '',
        platform: '',
        completionDate: '',
        expiryDate: '',
        credentialId: '',
        credentialUrl: ''
      });
    }
  }, [certification, open, reset]);

  const onSubmit = (data) => {
    onSave(certification ? { ...data, id: certification.id } : data);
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
      maxWidth="sm" 
      fullWidth
      disableEnforceFocus
      aria-labelledby="certification-dialog-title"
      aria-describedby="certification-dialog-description"
    >
      <DialogTitle id="certification-dialog-title">
        {certification ? 'Edit Certification' : 'Add New Certification'}
      </DialogTitle>

      <DialogContent dividers>
        <form id="certification-form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <Controller
                name="name"
                control={control}
                rules={{ required: 'Certification name is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Certification Name *"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="platform"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Platform/Provider"
                    placeholder="e.g., Coursera, AWS"
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="completionDate"
                control={control}
                rules={{ required: 'Completion date is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Completion Date *"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldState.error}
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
                name="expiryDate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Expiry Date (if any)"
                    type="date"
                    InputLabelProps={{ shrink: true }}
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
                name="credentialId"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Credential ID"
                  />
                )}
              />
            </Grid>

            <Grid size={12}>
              <Controller
                name="credentialUrl"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Credential URL"
                    placeholder="https://..."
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
          form="certification-form"
          variant="contained"
          disabled={isLoading}
        >
          {certification ? 'Update Certification' : 'Add Certification'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const AchievementsCertifications = ({ 
  achievements = [], 
  certifications = [],
  onAddAchievement,
  onUpdateAchievement,
  onDeleteAchievement,
  onAddCertification,
  onUpdateCertification,
  onDeleteCertification,
  isLoading 
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false);
  const [certificationDialogOpen, setCertificationDialogOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState(null);
  const [editingCertification, setEditingCertification] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState(''); // 'achievement' or 'certification'

  const handleEditAchievement = (achievement) => {
    setEditingAchievement(achievement);
    setAchievementDialogOpen(true);
  };

  const handleEditCertification = (certification) => {
    setEditingCertification(certification);
    setCertificationDialogOpen(true);
  };

  const handleDeleteClick = (item, type) => {
    setItemToDelete(item);
    setDeleteType(type);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteType === 'achievement') {
      onDeleteAchievement(itemToDelete.id);
    } else if (deleteType === 'certification') {
      onDeleteCertification(itemToDelete.id);
    }
    setDeleteConfirmOpen(false);
    setItemToDelete(null);
    setDeleteType('');
  };

  const handleCloseAchievementDialog = () => {
    setAchievementDialogOpen(false);
    setEditingAchievement(null);
  };

  const handleCloseCertificationDialog = () => {
    setCertificationDialogOpen(false);
    setEditingCertification(null);
  };

  const handleSaveAchievement = (data) => {
    if (editingAchievement) {
      onUpdateAchievement(data.id, data);
    } else {
      onAddAchievement(data);
    }
    handleCloseAchievementDialog();
  };

  const handleSaveCertification = (data) => {
    if (editingCertification) {
      onUpdateCertification(data.id, data);
    } else {
      onAddCertification(data);
    }
    handleCloseCertificationDialog();
  };

  // Remove duplicates based on title/name
  const uniqueAchievements = achievements.filter((ach, index, self) => 
    index === self.findIndex((a) => 
      a.title === ach.title &&
      (a.id === ach.id || (!a.id && !ach.id))
    )
  );

  const uniqueCertifications = certifications.filter((cert, index, self) => 
    index === self.findIndex((c) => 
      c.name === cert.name &&
      (c.id === cert.id || (!c.id && !cert.id))
    )
  );

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab 
            label={`Achievements (${uniqueAchievements.length})`} 
            icon={<EmojiEvents />} 
            iconPosition="start"
            sx={{ fontSize: '0.875rem', minHeight: 48 }}
          />
          <Tab 
            label={`Certifications (${uniqueCertifications.length})`} 
            icon={<VerifiedUser />} 
            iconPosition="start"
            sx={{ fontSize: '0.875rem', minHeight: 48 }}
          />
        </Tabs>
      </Box>

      {/* Achievements Tab */}
      {tabValue === 0 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
              Achievements
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setAchievementDialogOpen(true)}
              size="small"
            >
              Add Achievement
            </Button>
          </Box>

          {uniqueAchievements.length === 0 ? (
            <Alert severity="info">
              No achievements added yet. Showcase your awards and accomplishments!
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {uniqueAchievements.map((achievement) => (
                <Grid size={{ xs: 12, md: 6 }} key={achievement.id || achievement.title}>
                  <AchievementCard
                    achievement={achievement}
                    onEdit={handleEditAchievement}
                    onDelete={() => handleDeleteClick(achievement, 'achievement')}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Certifications Tab */}
      {tabValue === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
              Certifications
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCertificationDialogOpen(true)}
              size="small"
            >
              Add Certification
            </Button>
          </Box>

          {uniqueCertifications.length === 0 ? (
            <Alert severity="info">
              No certifications added yet. Add professional certifications to boost your profile!
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {uniqueCertifications.map((certification) => (
                <Grid size={{ xs: 12, md: 6 }} key={certification.id || certification.name}>
                  <CertificationCard
                    certification={certification}
                    onEdit={handleEditCertification}
                    onDelete={() => handleDeleteClick(certification, 'certification')}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Dialogs */}
      <AchievementDialog
        open={achievementDialogOpen}
        onClose={handleCloseAchievementDialog}
        onSave={handleSaveAchievement}
        achievement={editingAchievement}
        isLoading={isLoading}
      />

      <CertificationDialog
        open={certificationDialogOpen}
        onClose={handleCloseCertificationDialog}
        onSave={handleSaveCertification}
        certification={editingCertification}
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this {deleteType}? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default AchievementsCertifications;
