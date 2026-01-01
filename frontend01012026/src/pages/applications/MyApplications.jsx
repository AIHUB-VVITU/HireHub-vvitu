import { Box, Typography, Paper, Grid } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { applicationService } from '../../services/applicationService';
import ApplicationsList from '../../components/applications/ApplicationsList';

const MyApplications = () => {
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
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
        My Applications
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Track all your application statuses and next steps
      </Typography>

      {/* Statistics */}
      {stats && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="primary">{stats.total}</Typography>
              <Typography variant="body2" color="text.secondary">Total</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">{stats.shortlisted}</Typography>
              <Typography variant="body2" color="text.secondary">Shortlisted</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">{stats.interview}</Typography>
              <Typography variant="body2" color="text.secondary">Interviews</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">{stats.selected}</Typography>
              <Typography variant="body2" color="text.secondary">Selected</Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Applications List */}
      <ApplicationsList applications={applications} isLoading={isLoading} />
    </Box>
  );
};

export default MyApplications;
