import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Avatar,
  Divider,
  Chip,
  Stack,
  Link,
  IconButton
} from '@mui/material';
import {
  Edit,
  Email,
  Phone,
  School,
  LocationOn,
  LinkedIn,
  GitHub,
  Language,
  CloudUpload,
  Download,
  CameraAlt
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentService } from '../../services/studentService';
import { documentService } from '../../services/documentService';
import toast from 'react-hot-toast';

// Import components
import ProfileEdit from '../../components/profile/ProfileEdit';
import ResumeUpload from '../../components/profile/ResumeUpload';
import SkillsManager from '../../components/profile/SkillsManager';
import ProfileCompletion from '../../components/profile/ProfileCompletion';
import ProfileStrength from '../../components/profile/ProfileStrength';
import ImprovementTips from '../../components/profile/ImprovementTips';
import ProfilePhotoUpload from '../../components/profile/ProfilePhotoUpload';
import ProjectsSection from '../../components/profile/ProjectsSection';
import EducationTimeline from '../../components/profile/EducationTimeline';
import ExperienceSection from '../../components/profile/ExperienceSection';
import AchievementsCertifications from '../../components/profile/AchievementsCertifications';
import Loading from '../../components/common/Loading';

const InfoRow = ({ icon: Icon, label, value }) => {
  if (!value) return null;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
      <Icon fontSize="small" color="action" />
      <Box>
        <Typography variant="caption" color="text.secondary" display="block">
          {label}
        </Typography>
        <Typography variant="body2">{value}</Typography>
      </Box>
    </Box>
  );
};

const ProfileView = () => {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  // Fetch student profile
  const { data: student, isLoading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  // Check if resume exists
  const { data: hasResume } = useQuery({
    queryKey: ['has-resume'],
    queryFn: documentService.hasResume,
  });

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: studentService.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Profile updated successfully');
      setEditDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  // Upload resume mutation
  const uploadResumeMutation = useMutation({
    mutationFn: documentService.uploadDocumentFormData,
    onSuccess: () => {
      queryClient.invalidateQueries(['has-resume']);
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Resume uploaded successfully');
      setResumeDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to upload resume');
    },
  });

  // Upload photo mutation
  const uploadPhotoMutation = useMutation({
    mutationFn: studentService.uploadProfilePhoto,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Profile photo uploaded successfully');
      setPhotoDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to upload photo');
    },
  });

  // Update skills mutation
  const updateSkillsMutation = useMutation({
    mutationFn: (skills) => studentService.updateProfile({ skills }),
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Skills updated successfully');
    },
    onError: () => {
      toast.error('Failed to update skills');
    },
  });

  // Update education mutation
  const updateEducationMutation = useMutation({
    mutationFn: (education) => studentService.updateProfile({ education }),
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Education details updated successfully');
    },
    onError: () => {
      toast.error('Failed to update education');
    },
  });

  // Projects mutations
  const addProjectMutation = useMutation({
    mutationFn: studentService.addProject,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Project added successfully');
    },
    onError: () => toast.error('Failed to add project'),
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }) => studentService.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Project updated successfully');
    },
    onError: () => toast.error('Failed to update project'),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: studentService.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Project deleted successfully');
    },
    onError: () => toast.error('Failed to delete project'),
  });

  // Experience mutations
  const addExperienceMutation = useMutation({
    mutationFn: studentService.addExperience,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Experience added successfully');
    },
    onError: () => toast.error('Failed to add experience'),
  });

  const updateExperienceMutation = useMutation({
    mutationFn: ({ id, data }) => studentService.updateExperience(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Experience updated successfully');
    },
    onError: () => toast.error('Failed to update experience'),
  });

  const deleteExperienceMutation = useMutation({
    mutationFn: studentService.deleteExperience,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Experience deleted successfully');
    },
    onError: () => toast.error('Failed to delete experience'),
  });

  // Achievements mutations
  const addAchievementMutation = useMutation({
    mutationFn: studentService.addAchievement,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Achievement added successfully');
    },
    onError: () => toast.error('Failed to add achievement'),
  });

  const updateAchievementMutation = useMutation({
    mutationFn: ({ id, data }) => studentService.updateAchievement(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Achievement updated successfully');
    },
    onError: () => toast.error('Failed to update achievement'),
  });

  const deleteAchievementMutation = useMutation({
    mutationFn: studentService.deleteAchievement,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Achievement deleted successfully');
    },
    onError: () => toast.error('Failed to delete achievement'),
  });

  // Certifications mutations
  const addCertificationMutation = useMutation({
    mutationFn: studentService.addCertification,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Certification added successfully');
    },
    onError: () => toast.error('Failed to add certification'),
  });

  const updateCertificationMutation = useMutation({
    mutationFn: ({ id, data }) => studentService.updateCertification(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Certification updated successfully');
    },
    onError: () => toast.error('Failed to update certification'),
  });

  const deleteCertificationMutation = useMutation({
    mutationFn: studentService.deleteCertification,
    onSuccess: () => {
      queryClient.invalidateQueries(['student-profile']);
      toast.success('Certification deleted successfully');
    },
    onError: () => toast.error('Failed to delete certification'),
  });

  if (isLoading) return <Loading />;

  return (
    <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          My Profile
        </Typography>
        <Button
          variant="contained"
          startIcon={<Edit />}
          onClick={() => setEditDialogOpen(true)}
        >
          Edit Profile
        </Button>
      </Box>

      <Grid container spacing={2}>
        {/* Profile Completion & Strength - Top Row */}
        <Grid size={{ xs: 12, md: 4 }}>
          <ProfileCompletion completion={student?.profileCompletion} />
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <ProfileStrength strength={student?.profileStrength} />
        </Grid>

        {/* Improvement Tips - Full Width Below */}
        <Grid size={{ xs: 12 }}>
          <ImprovementTips strength={student?.profileStrength} />
        </Grid>

        {/* Profile Header */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={student?.profilePhoto}
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: 'primary.main',
                    fontSize: 40,
                    cursor: 'pointer'
                  }}
                  onClick={() => setPhotoDialogOpen(true)}
                >
                  {!student?.profilePhoto && `${student?.firstName?.[0]}${student?.lastName?.[0]}`}
                </Avatar>
                <IconButton
                  size="small"
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    bgcolor: 'background.paper',
                    '&:hover': { bgcolor: 'background.paper' }
                  }}
                  onClick={() => setPhotoDialogOpen(true)}
                >
                  <CameraAlt fontSize="small" />
                </IconButton>
              </Box>

              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h5" gutterBottom>
                  {student?.firstName} {student?.lastName}
                </Typography>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  {student?.branch} • {student?.year}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  <Chip
                    label={`CGPA: ${student?.cgpa || 'N/A'}`}
                    color="primary"
                    size="small"
                  />
                  <Chip
                    label={`Backlogs: ${student?.backlogs || 0}`}
                    color={student?.backlogs > 0 ? 'error' : 'success'}
                    size="small"
                  />
                </Stack>
              </Box>

              <Box>
                <Button
                  variant="outlined"
                  startIcon={<CloudUpload />}
                  onClick={() => setResumeDialogOpen(true)}
                  disabled={hasResume}
                  sx={{ mb: 1 }}
                  fullWidth
                >
                  {hasResume ? 'Resume Uploaded' : 'Upload Resume'}
                </Button>

                {student?.resume && (
                  <Button
                    variant="text"
                    startIcon={<Download />}
                    size="small"
                    fullWidth
                  >
                    Download Resume
                  </Button>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Contact Information */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2, height: '100%', minHeight: '220px', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 0.5 }}>
              Contact Information
            </Typography>
            <Divider sx={{ mb: 1.5 }} />
            <Box sx={{ flex: 1 }}>
              <InfoRow icon={Email} label="Email" value={student?.email} />
              <InfoRow icon={Phone} label="Phone" value={student?.phone} />
              <InfoRow icon={School} label="Roll Number" value={student?.rollNumber} />
              <InfoRow
                icon={LocationOn}
                label="Address"
                value={
                  student?.address
                    ? `${student.address.city}, ${student.address.state}`
                    : null
                }
              />
            </Box>
          </Paper>
        </Grid>

        {/* Social Links */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2, height: '100%', minHeight: '220px', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 0.5 }}>
              Social Links
            </Typography>
            <Divider sx={{ mb: 1.5 }} />
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {student?.socialLinks?.linkedin && (
                <Link
                  href={student.socialLinks.linkedin}
                  target="_blank"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, textDecoration: 'none' }}
                >
                  <LinkedIn color="primary" />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      LinkedIn
                    </Typography>
                    <Typography variant="body2">View Profile</Typography>
                  </Box>
                </Link>
              )}
              {student?.socialLinks?.github && (
                <Link
                  href={student.socialLinks.github}
                  target="_blank"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, textDecoration: 'none' }}
                >
                  <GitHub color="primary" />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      GitHub
                    </Typography>
                    <Typography variant="body2">View Profile</Typography>
                  </Box>
                </Link>
              )}
              {student?.socialLinks?.portfolio && (
                <Link
                  href={student.socialLinks.portfolio}
                  target="_blank"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, textDecoration: 'none' }}
                >
                  <Language color="primary" />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Portfolio
                    </Typography>
                    <Typography variant="body2">Visit Website</Typography>
                  </Box>
                </Link>
              )}
              {(!student?.socialLinks?.linkedin && !student?.socialLinks?.github && !student?.socialLinks?.portfolio) && (
                <Typography variant="body2" color="text.secondary">
                  No social links added yet
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Academic Section Header */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.5, mb: 0.5 }}>
            <School sx={{ fontSize: 24, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              📚 Academic Information
            </Typography>
          </Box>
          <Divider sx={{ mb: 1 }} />
        </Grid>

        {/* Education Timeline */}
        <Grid size={{ xs: 12 }}>
          <EducationTimeline
            education={student?.education || {}}
            onUpdate={updateEducationMutation.mutate}
            isLoading={updateEducationMutation.isPending}
          />
        </Grid>

        {/* Skills Section */}
        <Grid size={{ xs: 12 }}>
          <SkillsManager
            skills={student?.skills || []}
            onSkillsChange={(skills) => updateSkillsMutation.mutate(skills)}
          />
        </Grid>

        {/* Professional Section Header */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2, mb: 0.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              💼 Professional Experience
            </Typography>
          </Box>
          <Divider sx={{ mb: 1 }} />
        </Grid>

        {/* Projects Section */}
        <Grid size={{ xs: 12 }}>
          <ProjectsSection
            projects={student?.projects || []}
            onAdd={addProjectMutation.mutate}
            onUpdate={(id, data) => updateProjectMutation.mutate({ id, data })}
            onDelete={deleteProjectMutation.mutate}
            isLoading={addProjectMutation.isPending || updateProjectMutation.isPending || deleteProjectMutation.isPending}
          />
        </Grid>

        {/* Experience Section */}
        <Grid size={{ xs: 12 }}>
          <ExperienceSection
            experience={student?.experience || []}
            onAdd={addExperienceMutation.mutate}
            onUpdate={(id, data) => updateExperienceMutation.mutate({ id, data })}
            onDelete={deleteExperienceMutation.mutate}
            isLoading={addExperienceMutation.isPending || updateExperienceMutation.isPending || deleteExperienceMutation.isPending}
          />
        </Grid>

        {/* Achievements Section Header */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2, mb: 0.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              🏆 Achievements & Recognition
            </Typography>
          </Box>
          <Divider sx={{ mb: 1 }} />
        </Grid>

        {/* Achievements & Certifications */}
        <Grid size={{ xs: 12 }}>
          <AchievementsCertifications
            achievements={student?.achievements || []}
            certifications={student?.certifications || []}
            onAddAchievement={addAchievementMutation.mutate}
            onUpdateAchievement={(id, data) => updateAchievementMutation.mutate({ id, data })}
            onDeleteAchievement={deleteAchievementMutation.mutate}
            onAddCertification={addCertificationMutation.mutate}
            onUpdateCertification={(id, data) => updateCertificationMutation.mutate({ id, data })}
            onDeleteCertification={deleteCertificationMutation.mutate}
            isLoading={
              addAchievementMutation.isPending ||
              updateAchievementMutation.isPending ||
              deleteAchievementMutation.isPending ||
              addCertificationMutation.isPending ||
              updateCertificationMutation.isPending ||
              deleteCertificationMutation.isPending
            }
          />
        </Grid>
      </Grid>

      {/* Dialogs */}
      <ProfileEdit
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        profile={student}
        onSave={updateMutation.mutate}
        isLoading={updateMutation.isPending}
      />

      <ResumeUpload
        open={resumeDialogOpen}
        onClose={() => setResumeDialogOpen(false)}
        onUpload={(formData) => uploadResumeMutation.mutate(formData)}
        isLoading={uploadResumeMutation.isPending}
      />

      <ProfilePhotoUpload
        open={photoDialogOpen}
        onClose={() => setPhotoDialogOpen(false)}
        onUpload={(formData) => uploadPhotoMutation.mutate(formData)}
        isLoading={uploadPhotoMutation.isPending}
        currentPhoto={student?.profilePhoto}
        userName={`${student?.firstName} ${student?.lastName}`}
      />
    </Box>
  );
};

export default ProfileView;
