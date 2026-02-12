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
  IconButton,
  Card,
  CardContent,
  Divider,
  Alert,
  Tabs,
  Tab,
  Stack
} from '@mui/material';
import { Add, Delete, EmojiEvents, VerifiedUser } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';

const AchievementCard = ({ achievement, onDelete }) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              {achievement.title}
            </Typography>
            {achievement.organization && (
              <Typography variant="body2" color="primary" gutterBottom>
                {achievement.organization}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              {achievement.date}
            </Typography>
            {achievement.description && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {achievement.description}
              </Typography>
            )}
            {achievement.category && (
              <Chip label={achievement.category} size="small" sx={{ mt: 1 }} />
            )}
          </Box>
          <IconButton size="small" color="error" onClick={() => onDelete(achievement.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
};

const CertificationCard = ({ certification, onDelete }) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              {certification.name}
            </Typography>
            {certification.platform && (
              <Typography variant="body2" color="primary" gutterBottom>
                {certification.platform}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block">
              Completed: {certification.completionDate}
            </Typography>
            {certification.expiryDate && (
              <Typography variant="caption" color="text.secondary" display="block">
                Expires: {certification.expiryDate}
              </Typography>
            )}
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              {certification.credentialId && (
                <Chip label={`ID: ${certification.credentialId}`} size="small" variant="outlined" />
              )}
              {certification.credentialUrl && (
                <Button 
                  size="small" 
                  href={certification.credentialUrl} 
                  target="_blank"
                  variant="text"
                >
                  View Credential
                </Button>
              )}
            </Stack>
          </Box>
          <IconButton size="small" color="error" onClick={() => onDelete(certification.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
};

const AchievementDialog = ({ open, onClose, onSave, isLoading }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      title: '',
      organization: '',
      date: '',
      description: '',
      category: ''
    }
  });

  const onSubmit = (data) => {
    onSave(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add New Achievement</DialogTitle>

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
          Add Achievement
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CertificationDialog = ({ open, onClose, onSave, isLoading }) => {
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

  const onSubmit = (data) => {
    onSave(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add New Certification</DialogTitle>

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
          Add Certification
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const AchievementsCertifications = ({ 
  achievements = [], 
  certifications = [],
  onAddAchievement,
  onDeleteAchievement,
  onAddCertification,
  onDeleteCertification,
  isLoading 
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false);
  const [certificationDialogOpen, setCertificationDialogOpen] = useState(false);

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab 
            label={`Achievements (${achievements.length})`} 
            icon={<EmojiEvents />} 
            iconPosition="start"
          />
          <Tab 
            label={`Certifications (${certifications.length})`} 
            icon={<VerifiedUser />} 
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {/* Achievements Tab */}
      {tabValue === 0 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Achievements
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setAchievementDialogOpen(true)}
            >
              Add Achievement
            </Button>
          </Box>

          {achievements.length === 0 ? (
            <Alert severity="info">
              No achievements added yet. Showcase your awards and accomplishments!
            </Alert>
          ) : (
            achievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                onDelete={onDeleteAchievement}
              />
            ))
          )}
        </Box>
      )}

      {/* Certifications Tab */}
      {tabValue === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Certifications
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCertificationDialogOpen(true)}
            >
              Add Certification
            </Button>
          </Box>

          {certifications.length === 0 ? (
            <Alert severity="info">
              No certifications added yet. Add professional certifications to boost your profile!
            </Alert>
          ) : (
            certifications.map((certification) => (
              <CertificationCard
                key={certification.id}
                certification={certification}
                onDelete={onDeleteCertification}
              />
            ))
          )}
        </Box>
      )}

      {/* Dialogs */}
      <AchievementDialog
        open={achievementDialogOpen}
        onClose={() => setAchievementDialogOpen(false)}
        onSave={(data) => {
          onAddAchievement(data);
          setAchievementDialogOpen(false);
        }}
        isLoading={isLoading}
      />

      <CertificationDialog
        open={certificationDialogOpen}
        onClose={() => setCertificationDialogOpen(false)}
        onSave={(data) => {
          onAddCertification(data);
          setCertificationDialogOpen(false);
        }}
        isLoading={isLoading}
      />
    </Paper>
  );
};

export default AchievementsCertifications;
