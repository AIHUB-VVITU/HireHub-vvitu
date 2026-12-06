import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Divider,
  Chip,
  Stack,
  Link,
  Button,
  CircularProgress,
  Alert,
  MenuItem,
  Menu,
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  Email,
  Phone,
  School,
  LocationOn,
  LinkedIn,
  GitHub,
  Language,
  Twitter,
  Code,
  YouTube,
  Description,
  OpenInNew,
  FamilyRestroom,
  Assignment,
  Person as PersonIcon,
  Download,
  ArrowBack,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import {
  getAssignedStudents,
  getStudentDetails,
  downloadCounselorStudentProfileDocument,
  getCounselorStudentRoundResults,
} from '../../services/counselorService';
import EducationTimeline from '../../components/profile/EducationTimeline';
import SkillsManager from '../../components/profile/SkillsManager';
import ProjectsSection from '../../components/profile/ProjectsSection';
import ExperienceSection from '../../components/profile/ExperienceSection';
import AchievementsCertifications from '../../components/profile/AchievementsCertifications';
import {
  pageBackgroundStyle,
  pageShellSx,
  heroSectionStyle,
  elevatedSurfaceStyle,
  interactiveLiftStyle,
} from '../../theme/designSystem';
import { downloadCounselorOfficialWorkbook } from '../../services/officialWorkbookExports';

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

const normalizeUrl = (url) => {
  if (!url) return '';
  const val = String(url).trim();
  if (!val) return '';
  return val.startsWith('http') ? val : `https://${val}`;
};

const noop = () => {};

export default function CounselorStudentDetail() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { studentKey: rawStudentKey } = useParams();
  const studentKey = decodeURIComponent(String(rawStudentKey || '').trim());

  const [students, setStudents] = useState([]);
  const [selectedStudentData, setSelectedStudentData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadAnchorEl, setDownloadAnchorEl] = useState(null);

  useEffect(() => {
    const loadRoster = async () => {
      try {
        const response = await getAssignedStudents();
        if (response?.success) {
          setStudents(Array.isArray(response.students) ? response.students : []);
        }
      } catch {
        // Roster is only needed for workbook export; detail fetch is independent.
      }
    };
    loadRoster();
  }, []);

  useEffect(() => {
    const loadDetails = async () => {
      if (!studentKey) {
        setSelectedStudentData(null);
        setDetailLoading(false);
        setError('Missing student roll number');
        return;
      }
      try {
        setDetailLoading(true);
        const response = await getStudentDetails(studentKey);
        if (response?.success) {
          setSelectedStudentData(response);
          setError(null);
        }
      } catch (err) {
        const message = err?.message || 'Failed to load student details';
        setSelectedStudentData(null);
        setError(message);
        toast.error(message);
      } finally {
        setDetailLoading(false);
      }
    };

    loadDetails();
  }, [studentKey]);

  const student = selectedStudentData?.student || {};
  const parent = selectedStudentData?.parent || {};
  const profileDocuments = Array.isArray(selectedStudentData?.profileDocuments) ? selectedStudentData.profileDocuments : [];
  const appStats = selectedStudentData?.applicationStats || {};
  const profileId = student.id || selectedStudentData?.student?.id || studentKey;
  const displayName = `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Student Profile';
  const yearLabel = student.year || student.currentYear || student.batch || 'Year';
  const branchLabel =
    student.branchName && student.programCode && student.branchName !== student.programCode
      ? `${student.branchName} (${student.programCode})`
      : student.branchName || student.programCode || student.branch || 'Branch';

  const initials = useMemo(() => {
    const parts = `${student.firstName || ''} ${student.lastName || ''}`.trim().split(/\s+/).filter(Boolean);
    return `${parts[0]?.[0] || ''}${parts[1]?.[0] || ''}`.toUpperCase() || 'SP';
  }, [student.firstName, student.lastName]);

  const socialLinks = [
    { key: 'linkedin', label: 'LinkedIn', value: student.linkedinUrl || student.socialLinks?.linkedin, icon: LinkedIn, cta: 'View Profile' },
    { key: 'github', label: 'GitHub', value: student.githubUrl || student.socialLinks?.github, icon: GitHub, cta: 'View Profile' },
    { key: 'portfolio', label: 'Portfolio', value: student.portfolioUrl || student.socialLinks?.portfolio, icon: Language, cta: 'Visit Website' },
    { key: 'twitter', label: 'Twitter/X', value: student.socialLinks?.twitter, icon: Twitter, cta: 'View Profile' },
    { key: 'leetcode', label: 'LeetCode', value: student.socialLinks?.leetcode, icon: Code, cta: 'View Profile' },
    { key: 'youtube', label: 'YouTube', value: student.socialLinks?.youtube, icon: YouTube, cta: 'View Channel' },
  ]
    .map((item) => ({ ...item, value: normalizeUrl(item.value) }))
    .filter((item) => !!item.value);

  const profileCompletionPercent = Math.min(
    100,
    Math.round(
      ((Array.isArray(student.skills) && student.skills.length > 0 ? 55 : 35) +
        (Array.isArray(student.projects) ? student.projects.length * 8 : 0) +
        (Array.isArray(student.experience) ? student.experience.length * 8 : 0))
    )
  );

  const openProfileDocument = async (doc) => {
    const docId = doc?.id || doc?._id;
    if (!docId || !profileId) return;

    try {
      const response = await downloadCounselorStudentProfileDocument(profileId, docId);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      toast.error('Unable to open document');
    }
  };

  const handleDownloadMenuOpen = (event) => {
    setDownloadAnchorEl(event.currentTarget);
  };

  const handleDownloadMenuClose = () => {
    setDownloadAnchorEl(null);
  };

  const handleExportOfficialCsv = async () => {
    try {
      await downloadCounselorOfficialWorkbook({
        title: 'Counselor Assigned Students BI Workbook',
        selectedStudentData,
        students,
        fetchStudentDetails: getStudentDetails,
        fetchRoundResults: getCounselorStudentRoundResults,
      });
      toast.success('Assigned students BI workbook downloaded');
    } catch (err) {
      console.error('Failed to export assigned students Excel:', err);
      toast.error(err.message || 'Failed to export assigned students workbook');
    } finally {
      handleDownloadMenuClose();
    }
  };

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, pb: 5 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box sx={heroSectionStyle(theme)}>
          <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: theme.palette.mode === 'dark' ? '2px solid rgba(96, 165, 250, 0.3)' : '2px solid rgba(255, 255, 255, 0.3)',
              }}
            >
              <PersonIcon sx={{ fontSize: 40, color: '#fff' }} />
            </Box>

            <Box sx={{ flex: 1, minWidth: 220 }}>
              <Button
                size="small"
                startIcon={<ArrowBack />}
                onClick={() => navigate('/counselor/students')}
                sx={{ color: 'rgba(255,255,255,0.92)', mb: 0.75, px: 0, minWidth: 0 }}
              >
                Back to My Counselees
              </Button>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', mb: 0.3 }}>
                {displayName}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.92)' }}>
                {branchLabel} • {yearLabel}
                {student.section ? ` • Sec ${student.section}` : ''}
                {student.rollNumber || student.rollno ? ` • ${student.rollNumber || student.rollno}` : ''}
              </Typography>
            </Box>

            <Tooltip title="Download">
              <span>
                <IconButton
                  onClick={handleDownloadMenuOpen}
                  disabled={!selectedStudentData || detailLoading}
                  sx={{
                    color: '#fff',
                    bgcolor: 'rgba(255,255,255,0.16)',
                    border: '1px solid rgba(255,255,255,0.35)',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.24)' },
                  }}
                >
                  <Download />
                </IconButton>
              </span>
            </Tooltip>
            <Menu
              anchorEl={downloadAnchorEl}
              open={Boolean(downloadAnchorEl)}
              onClose={handleDownloadMenuClose}
            >
              <MenuItem onClick={handleExportOfficialCsv}>Export BI Workbook</MenuItem>
            </Menu>
          </Box>

          {selectedStudentData && (
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.6 }}>
              <Chip label={`Total Applications: ${appStats.total || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Shortlisted: ${appStats.shortlisted || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Interviews: ${appStats.interviews || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Selected: ${appStats.selected || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip
                icon={<Assignment sx={{ color: '#fff !important' }} />}
                label="Open Applications"
                size="small"
                clickable
                onClick={() => {
                  const key = student.rollNumber || student.rollno || profileId;
                  if (key) navigate(`/counselor/applications/${encodeURIComponent(key)}`);
                }}
                sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }}
              />
            </Stack>
          )}
        </Box>

        {detailLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : !selectedStudentData ? (
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, borderRadius: 3 }}>
            <Alert severity="info">
              Student profile could not be loaded. Return to My Counselees and try another record.
            </Alert>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), p: { xs: 2, md: 2.5 }, borderRadius: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.2, flexWrap: 'wrap' }}>
                    <Avatar
                      src={student.profilePhoto || ''}
                      sx={{
                        width: 84,
                        height: 84,
                        fontSize: 34,
                        border: '2px solid',
                        borderColor: 'divider',
                      }}
                    >
                      {initials}
                    </Avatar>

                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.3 }}>
                        {displayName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {branchLabel} • {yearLabel}
                        {student.section ? ` • Sec ${student.section}` : ''}
                      </Typography>
                      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                        <Chip label={`CGPA: ${student.cgpa || 'N/A'}`} size="small" />
                        <Chip label={`Roll: ${student.rollNumber || student.rollno || 'N/A'}`} size="small" />
                        <Chip label={`Profile Completion: ${profileCompletionPercent}%`} size="small" />
                        <Chip label="Read-only" size="small" color="info" variant="outlined" />
                      </Stack>
                    </Box>
                  </Box>
                </Box>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), p: { xs: 2, md: 2.5 }, borderRadius: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 0.5 }}>
                  Contact Information
                </Typography>
                <Divider sx={{ mb: 1.5 }} />
                <InfoRow icon={Email} label="Email" value={student.email} />
                <InfoRow icon={Phone} label="Phone" value={student.phone} />
                <InfoRow icon={School} label="Roll Number" value={student.rollNumber || student.rollno} />
                <InfoRow
                  icon={LocationOn}
                  label="Address"
                  value={
                    student?.address
                      ? `${student.address.city || ''}${student.address.city && student.address.state ? ', ' : ''}${student.address.state || ''}`
                      : null
                  }
                />
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), p: { xs: 2, md: 2.5 }, borderRadius: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FamilyRestroom color="primary" />
                  Parent / Guardian Details
                </Typography>
                <Divider sx={{ mb: 1.5 }} />
                <InfoRow icon={School} label="Name" value={parent.name} />
                <InfoRow icon={Email} label="Email" value={parent.email} />
                <InfoRow icon={Phone} label="Phone" value={parent.phone} />
                <InfoRow icon={FamilyRestroom} label="Relation" value={parent.relation} />
                {parent.email && (
                  <Button variant="outlined" size="small" startIcon={<Email />} href={`mailto:${parent.email}`} sx={{ mt: 0.8 }}>
                    Contact Parent
                  </Button>
                )}
              </Paper>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), p: { xs: 2, md: 2.5 }, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>Social Links</Typography>
                <Divider sx={{ mb: 1.5 }} />
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.2 }}>
                  {socialLinks.length > 0 ? socialLinks.map(({ key, label, value, icon: Icon, cta }) => (
                    <Link
                      key={key}
                      href={value}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ display: 'flex', alignItems: 'center', gap: 1.2, textDecoration: 'none', p: 1.1, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                    >
                      <Icon color="primary" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {label}
                        </Typography>
                        <Typography variant="body2">{cta}</Typography>
                      </Box>
                    </Link>
                  )) : (
                    <Typography variant="body2" color="text.secondary">No social links added yet</Typography>
                  )}
                </Box>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), p: { xs: 2, md: 2.5 }, borderRadius: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Description color="primary" />
                    Profile Documents
                  </Typography>
                  <Chip size="small" label="Read-only" color="info" variant="outlined" />
                </Box>
                <Divider sx={{ mb: 1.8 }} />

                <Grid container spacing={1.2}>
                  {profileDocuments.length > 0 ? profileDocuments.map((doc) => (
                    <Grid key={doc.id || doc._id} size={{ xs: 12, md: 6, lg: 4 }}>
                      <Paper variant="outlined" sx={{ p: 1.2, borderRadius: 2, height: '100%' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                          {doc.documentType || 'Document'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.1 }}>
                          {doc.name || doc.fileName || 'Profile Document'}
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<OpenInNew fontSize="small" />}
                          onClick={() => openProfileDocument(doc)}
                        >
                          View
                        </Button>
                      </Paper>
                    </Grid>
                  )) : (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="body2" color="text.secondary">No profile documents available yet.</Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <EducationTimeline education={student.education || {}} readOnly />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <SkillsManager skills={student.skills || []} onSkillsChange={noop} readOnly />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <ProjectsSection projects={student.projects || []} onAdd={noop} onUpdate={noop} onDelete={noop} readOnly />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <ExperienceSection experience={student.experience || []} onAdd={noop} onUpdate={noop} onDelete={noop} readOnly />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <AchievementsCertifications
                achievements={student.achievements || []}
                certifications={student.certifications || []}
                onAddAchievement={noop}
                onUpdateAchievement={noop}
                onDeleteAchievement={noop}
                onAddCertification={noop}
                onUpdateCertification={noop}
                onDeleteCertification={noop}
                readOnly
              />
            </Grid>
          </Grid>
        )}
    </Box>
  );
}
