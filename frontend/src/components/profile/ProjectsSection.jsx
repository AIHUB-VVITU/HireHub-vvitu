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
  CardActions,
  Divider,
  Link,
  Alert
} from '@mui/material';
import { Add, Edit, Delete, GitHub, Language, Close } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';

const ProjectCard = ({ project, onEdit, onDelete }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {project.title}
          </Typography>
          <Box>
            <IconButton size="small" onClick={() => onEdit(project)}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => onDelete(project.id)}>
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {project.role && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {project.role}
            {project.teamSize && ` • Team of ${project.teamSize}`}
          </Typography>
        )}

        {(project.startDate || project.endDate) && (
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            {project.startDate} - {project.endDate || 'Present'}
          </Typography>
        )}

        <Typography variant="body2" sx={{ mt: 1.5, mb: 2 }}>
          {project.description}
        </Typography>

        {/* Tech Stack */}
        {project.techStack && project.techStack.length > 0 && (
          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
            {project.techStack.map((tech, index) => (
              <Chip key={index} label={tech} size="small" variant="outlined" />
            ))}
          </Stack>
        )}

        {/* Achievements */}
        {project.achievements && project.achievements.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
              Key Achievements:
            </Typography>
            {project.achievements.map((achievement, index) => (
              <Typography key={index} variant="caption" color="text.secondary" display="block">
                • {achievement}
              </Typography>
            ))}
          </Box>
        )}
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Stack direction="row" spacing={1}>
          {project.githubLink && (
            <Link href={project.githubLink} target="_blank" rel="noopener">
              <Button size="small" startIcon={<GitHub />}>
                Code
              </Button>
            </Link>
          )}
          {project.liveLink && (
            <Link href={project.liveLink} target="_blank" rel="noopener">
              <Button size="small" startIcon={<Language />}>
                Live Demo
              </Button>
            </Link>
          )}
        </Stack>
      </CardActions>
    </Card>
  );
};

const ProjectDialog = ({ open, onClose, onSave, project, isLoading }) => {
  const { control, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues: project || {
      title: '',
      description: '',
      techStack: [],
      startDate: '',
      endDate: '',
      githubLink: '',
      liveLink: '',
      role: '',
      teamSize: '',
      achievements: []
    }
  });

  const [techInput, setTechInput] = useState('');
  const [achievementInput, setAchievementInput] = useState('');

  const techStack = watch('techStack') || [];
  const achievements = watch('achievements') || [];

  const handleAddTech = () => {
    if (techInput.trim()) {
      setValue('techStack', [...techStack, techInput.trim()]);
      setTechInput('');
    }
  };

  const handleRemoveTech = (index) => {
    setValue('techStack', techStack.filter((_, i) => i !== index));
  };

  const handleAddAchievement = () => {
    if (achievementInput.trim()) {
      setValue('achievements', [...achievements, achievementInput.trim()]);
      setAchievementInput('');
    }
  };

  const handleRemoveAchievement = (index) => {
    setValue('achievements', achievements.filter((_, i) => i !== index));
  };

  const onSubmit = (data) => {
    onSave(data);
    reset();
  };

  const handleClose = () => {
    reset();
    setTechInput('');
    setAchievementInput('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {project ? 'Edit Project' : 'Add New Project'}
      </DialogTitle>

      <DialogContent dividers>
        <form id="project-form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <Controller
                name="title"
                control={control}
                rules={{ required: 'Project title is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Project Title *"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={12}>
              <Controller
                name="description"
                control={control}
                rules={{ required: 'Description is required' }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={3}
                    label="Description *"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Your Role" />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="teamSize"
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Team Size" type="number" />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Start Date" type="month" />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="End Date (leave empty if ongoing)" type="month" />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="githubLink"
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="GitHub Link" />
                )}
              />
            </Grid>

            <Grid size={6}>
              <Controller
                name="liveLink"
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Live Demo Link" />
                )}
              />
            </Grid>

            {/* Tech Stack */}
            <Grid size={12}>
              <Typography variant="subtitle2" gutterBottom>
                Tech Stack
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Add technology (e.g., React)"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTech())}
                />
                <Button onClick={handleAddTech} variant="outlined">
                  Add
                </Button>
              </Box>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {techStack.map((tech, index) => (
                  <Chip
                    key={index}
                    label={tech}
                    onDelete={() => handleRemoveTech(index)}
                    size="small"
                  />
                ))}
              </Stack>
            </Grid>

            {/* Achievements */}
            <Grid size={12}>
              <Typography variant="subtitle2" gutterBottom>
                Key Achievements
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Add achievement"
                  value={achievementInput}
                  onChange={(e) => setAchievementInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAchievement())}
                />
                <Button onClick={handleAddAchievement} variant="outlined">
                  Add
                </Button>
              </Box>
              <Stack spacing={0.5}>
                {achievements.map((achievement, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ flexGrow: 1 }}>
                      • {achievement}
                    </Typography>
                    <IconButton size="small" onClick={() => handleRemoveAchievement(index)}>
                      <Close fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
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
          form="project-form"
          variant="contained"
          disabled={isLoading}
        >
          {project ? 'Update' : 'Add'} Project
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ProjectsSection = ({ projects = [], onAdd, onUpdate, onDelete, isLoading }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const handleEdit = (project) => {
    setEditingProject(project);
    setDialogOpen(true);
  };

  const handleSave = (projectData) => {
    if (editingProject) {
      onUpdate(editingProject.id, projectData);
    } else {
      onAdd(projectData);
    }
    setDialogOpen(false);
    setEditingProject(null);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setEditingProject(null);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Projects
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setDialogOpen(true)}
        >
          Add Project
        </Button>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {projects.length === 0 ? (
        <Alert severity="info">
          No projects added yet. Add your first project to showcase your work!
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid size={{ xs: 12, md: 6 }} key={project.id}>
              <ProjectCard
                project={project}
                onEdit={handleEdit}
                onDelete={onDelete}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <ProjectDialog
        open={dialogOpen}
        onClose={handleClose}
        onSave={handleSave}
        project={editingProject}
        isLoading={isLoading}
      />
    </Paper>
  );
};

export default ProjectsSection;
