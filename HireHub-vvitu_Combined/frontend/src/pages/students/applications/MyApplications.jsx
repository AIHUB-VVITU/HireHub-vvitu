import { Box, Typography, Paper, Grid, Button, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Business as BusinessIcon, Work as WorkIcon } from '@mui/icons-material';
import { applicationService } from '../../../services/applicationService';
import ApplicationsList from '../../../components/applications/ApplicationsList';
import EmptyState from '../../../components/common/EmptyState';

const MyApplications = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  
  // Fetch applications
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['myApplications'],
    queryFn: applicationService.getMyApplications
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['applicationStats'],
    queryFn: applicationService.getApplicationStats
  });

  return (
    <Box>
      {/* Gradient Hero Section */}
      <Box
        sx={{
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
            : 'linear-gradient(135deg, #2C4A7C 0%, #0070C0 100%)',
          borderRadius: 3,
          p: 3,
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: theme.palette.mode === 'dark'
            ? '0 8px 32px rgba(0, 0, 0, 0.4)'
            : '0 8px 32px rgba(44, 74, 124, 0.4)',
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: theme.palette.mode === 'dark'
                ? 'rgba(96, 165, 250, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: theme.palette.mode === 'dark'
                ? '2px solid rgba(96, 165, 250, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            }}
          >
            <WorkIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 1 }}>
              My Applications
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              Track all your application statuses and next steps
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Statistics */}
      {stats && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper 
              sx={{ 
                p: 3, 
                textAlign: 'center',
                borderRadius: 3,
                background: theme.palette.mode === 'dark'
                  ? 'rgba(26, 31, 46, 0.6)'
                  : '#fff',
                border: theme.palette.mode === 'dark'
                  ? '1px solid rgba(96, 165, 250, 0.1)'
                  : '1px solid rgba(0, 0, 0, 0.08)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 4px 20px rgba(0, 0, 0, 0.3)'
                  : '0 2px 8px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                    : '0 4px 16px rgba(0, 0, 0, 0.12)',
                }
              }}
            >
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700, mb: 0.5 }}>{stats.total}</Typography>
              <Typography variant="body2" color="text.secondary">Total</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper 
              sx={{ 
                p: 3, 
                textAlign: 'center',
                borderRadius: 3,
                background: theme.palette.mode === 'dark'
                  ? 'rgba(26, 31, 46, 0.6)'
                  : '#fff',
                border: theme.palette.mode === 'dark'
                  ? '1px solid rgba(52, 211, 153, 0.1)'
                  : '1px solid rgba(0, 0, 0, 0.08)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 4px 20px rgba(0, 0, 0, 0.3)'
                  : '0 2px 8px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                    : '0 4px 16px rgba(0, 0, 0, 0.12)',
                }
              }}
            >
              <Typography variant="h4" color="info.main" sx={{ fontWeight: 700, mb: 0.5 }}>{stats.shortlisted}</Typography>
              <Typography variant="body2" color="text.secondary">Shortlisted</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper 
              sx={{ 
                p: 3, 
                textAlign: 'center',
                borderRadius: 3,
                background: theme.palette.mode === 'dark'
                  ? 'rgba(26, 31, 46, 0.6)'
                  : '#fff',
                border: theme.palette.mode === 'dark'
                  ? '1px solid rgba(251, 191, 36, 0.1)'
                  : '1px solid rgba(0, 0, 0, 0.08)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 4px 20px rgba(0, 0, 0, 0.3)'
                  : '0 2px 8px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                    : '0 4px 16px rgba(0, 0, 0, 0.12)',
                }
              }}
            >
              <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700, mb: 0.5 }}>{stats.interview}</Typography>
              <Typography variant="body2" color="text.secondary">Interviews</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper 
              sx={{ 
                p: 3, 
                textAlign: 'center',
                borderRadius: 3,
                background: theme.palette.mode === 'dark'
                  ? 'rgba(26, 31, 46, 0.6)'
                  : '#fff',
                border: theme.palette.mode === 'dark'
                  ? '1px solid rgba(52, 211, 153, 0.1)'
                  : '1px solid rgba(0, 0, 0, 0.08)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 4px 20px rgba(0, 0, 0, 0.3)'
                  : '0 2px 8px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                    : '0 4px 16px rgba(0, 0, 0, 0.12)',
                }
              }}
            >
              <Typography variant="h4" color="success.main" sx={{ fontWeight: 700, mb: 0.5 }}>{stats.selected}</Typography>
              <Typography variant="body2" color="text.secondary">Selected</Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Applications List */}
      {!isLoading && applications.length === 0 ? (
        <EmptyState
          icon={<BusinessIcon sx={{ fontSize: 64 }} />}
          title="No Applications Yet"
          message="Start applying to placement drives to track your progress here. Browse active drives and apply to opportunities that match your profile."
          action={
            <Button 
              variant="contained" 
              size="large"
              onClick={() => navigate('/student/drives')}
              sx={{ mt: 2 }}
            >
              Browse Active Drives
            </Button>
          }
        />
      ) : (
        <ApplicationsList applications={applications} isLoading={isLoading} />
      )}
    </Box>
  );
};

export default MyApplications;
