import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  useTheme,
  Stack,
  Card,
  CardContent,
  Button
} from '@mui/material';
import {
  School as SchoolIcon,
  Person as PersonIcon,
  Code as CodeIcon,
  CheckCircle as CheckCircleIcon,
  FolderOpen as FolderOpenIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  Badge as BadgeIcon
} from '@mui/icons-material';
import { getChildProfile } from '../../services/parentService';
import toast from 'react-hot-toast';
import {
  pageBackgroundStyle,
  heroSectionStyle,
  elevatedSurfaceStyle,
  interactiveLiftStyle,
} from '../../theme/designSystem';

const ChildProfile = () => {
  const theme = useTheme();
  const cardSurfaceStyle = {
    ...elevatedSurfaceStyle(theme),
    ...interactiveLiftStyle(theme),
    borderRadius: 2.5,
    height: '100%',
  };
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const response = await getChildProfile();
      if (response.success) {
        setProfileData(response);
        setError(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load profile');
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      selected: 'success',
      shortlisted: 'info',
      applied: 'warning',
      pending: 'default',
      rejected: 'error',
      placed: 'success',
      active: 'success',
      unplaced: 'warning'
    };
    return colors[status?.toLowerCase()] || 'default';
  };

  const getStatusIcon = (status) => {
    const icons = {
      selected: '✓',
      shortlisted: '→',
      applied: '📝',
      pending: '⏳',
      rejected: '✗',
      placed: '✓✓',
      active: '✓',
      unplaced: '○'
    };
    return icons[status?.toLowerCase()] || '?';
  };

  if (loading) {
    return (
      <Box sx={pageBackgroundStyle(theme)}>
        <Container maxWidth="lg" sx={{ py: 6, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Container>
      </Box>
    );
  }

  const profile = profileData?.profile || {};
  const stats = profileData?.applicationStats || {};
  const history = profileData?.applicationHistory || [];

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      {/* Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Box sx={{ width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255, 255, 255, 0.2)' }}>
              <PersonIcon sx={{ fontSize: 48, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#fff', mb: 0.5 }}>
                {profile.name || 'Student Profile'}
              </Typography>
              <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 400 }}>
                {profile.branch} · {profile.year}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      <Container maxWidth="lg" sx={{ pb: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          {/* PERSONAL INFO */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={cardSurfaceStyle}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <PersonIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                  <Typography variant="subtitle2" fontWeight={700}>Personal</Typography>
                </Box>
                <Stack spacing={1.2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Roll Number</Typography>
                    <Typography variant="body2" fontWeight={600}>{profile.rollNumber || '--'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Email</Typography>
                    <Typography variant="caption" sx={{ wordBreak: 'break-word', display: 'block' }}>
                      {profile.email || '--'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Phone</Typography>
                    <Typography variant="body2" fontWeight={600}>{profile.phone || '--'}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* ACADEMIC INFO */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={cardSurfaceStyle}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <SchoolIcon sx={{ fontSize: 20, color: 'info.main' }} />
                  <Typography variant="subtitle2" fontWeight={700}>Academics</Typography>
                </Box>
                <Stack spacing={1.2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Branch</Typography>
                    <Typography variant="body2" fontWeight={600}>{profile.branch || '--'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">CGPA</Typography>
                    <Typography variant="body2" fontWeight={600}>{profile.cgpa !== 'N/A' ? profile.cgpa : '--'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Backlogs</Typography>
                    <Typography variant="body2" fontWeight={600}>{profile.activeBacklogs || profile.backlogs || 0}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* APPLICATION STATS */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={cardSurfaceStyle}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <FolderOpenIcon sx={{ fontSize: 20, color: 'warning.main' }} />
                  <Typography variant="subtitle2" fontWeight={700}>Applications</Typography>
                </Box>
                <Stack spacing={1.2}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Total</Typography>
                      <Typography variant="h6" fontWeight={700}>{stats.total || 0}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Selected</Typography>
                      <Typography variant="h6" fontWeight={700} sx={{ color: 'success.main' }}>{stats.selected || 0}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Shortlist</Typography>
                      <Typography variant="h6" fontWeight={700} sx={{ color: 'info.main' }}>{stats.shortlisted || 0}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Rejected</Typography>
                      <Typography variant="h6" fontWeight={700} sx={{ color: 'error.main' }}>{stats.rejected || 0}</Typography>
                    </Box>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* PLACEMENT STATUS */}
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                ...cardSurfaceStyle,
                background: profile.placementStatus === 'placed'
                  ? 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)'
                  : cardSurfaceStyle.bgcolor,
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <CheckCircleIcon sx={{ fontSize: 20, color: profile.placementStatus === 'placed' ? 'success.main' : 'warning.main' }} />
                  <Typography variant="subtitle2" fontWeight={700}>Placement</Typography>
                </Box>
                <Stack spacing={1.2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Chip
                      label={profile.placementStatus?.toUpperCase() || 'N/A'}
                      size="small"
                      color={getStatusColor(profile.placementStatus)}
                      variant="filled"
                      sx={{ mt: 0.5, height: 24 }}
                    />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Eligible</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {profile.isEligible ? '✓ Yes' : '✗ No'}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* SKILLS */}
          {profile.skills && profile.skills.length > 0 && (
            <Grid item xs={12} md={6}>
              <Card sx={cardSurfaceStyle}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <CodeIcon sx={{ fontSize: 20, color: 'success.main' }} />
                    <Typography variant="subtitle2" fontWeight={700}>Technical Skills</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {profile.skills.map((skill, idx) => (
                      <Chip key={idx} label={skill} size="small" variant="outlined" sx={{ bgcolor: 'action.hover' }} />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* CERTIFICATIONS */}
          {profile.certifications && profile.certifications.length > 0 && (
            <Grid item xs={12} md={6}>
              <Card sx={cardSurfaceStyle}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <BadgeIcon sx={{ fontSize: 20, color: 'secondary.main' }} />
                    <Typography variant="subtitle2" fontWeight={700}>Certifications</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {profile.certifications.map((cert, idx) => (
                      <Chip key={idx} label={cert} size="small" color="secondary" variant="outlined" />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* LINKS */}
          {(profile.resumeUrl || profile.linkedinUrl || profile.githubUrl) && (
            <Grid item xs={12}>
              <Card sx={{ ...elevatedSurfaceStyle(theme), borderRadius: 2.5 }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Online Profiles</Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {profile.resumeUrl && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<FolderOpenIcon />}
                        href={profile.resumeUrl}
                        target="_blank"
                      >
                        Resume
                      </Button>
                    )}
                    {profile.linkedinUrl && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<LinkedInIcon />}
                        href={profile.linkedinUrl}
                        target="_blank"
                      >
                        LinkedIn
                      </Button>
                    )}
                    {profile.githubUrl && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<GitHubIcon />}
                        href={profile.githubUrl}
                        target="_blank"
                      >
                        GitHub
                      </Button>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* RECENT APPLICATIONS */}
          {history.length > 0 && (
            <Grid item xs={12}>
              <Card sx={{ ...elevatedSurfaceStyle(theme), borderRadius: 2.5 }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Recent Applications</Typography>
                  <Stack spacing={1}>
                    {history.slice(0, 4).map((app, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          p: 1.5,
                          bgcolor: 'action.hover',
                          borderRadius: 1.5
                        }}
                      >
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" fontWeight={600}>{app.company || 'Unknown'}</Typography>
                          <Typography variant="caption" color="text.secondary">{app.role || 'N/A'}</Typography>
                        </Box>
                        <Chip
                          label={`${getStatusIcon(app.status)} ${app.status}`}
                          size="small"
                          color={getStatusColor(app.status)}
                          variant="filled"
                          sx={{ height: 24 }}
                        />
                      </Box>
                    ))}
                    {history.length > 4 && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        +{history.length - 4} more applications
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
};

export default ChildProfile;
