import { Box, Card, CardContent, Typography, Grid, LinearProgress } from '@mui/material';
import {
  TrendingUp,
  CheckCircle,
  Schedule,
  Timer
} from '@mui/icons-material';

const PerformanceMetricsWidget = ({ applications = [] }) => {
  const total = applications.length;
  const shortlisted = applications.filter(a => a.status === 'shortlisted').length;
  const interviewed = applications.filter(a => a.status === 'interview').length;
  const selected = applications.filter(a => a.status === 'selected').length;

  let totalDays = 0;
  let count = 0;

  applications.forEach(app => {
    if (app.appliedAt && app.shortlistedDate) {
      const diff = (new Date(app.shortlistedDate) - new Date(app.appliedAt)) / (1000 * 60 * 60 * 24);
      if (diff > 0) {
        totalDays += diff;
        count++;
      }
    }
  });

  const avgResponse = count ? `${Math.round(totalDays / count)} days` : 'N/A';

  const metrics = [
    { title: 'Shortlist Rate', value: `${total ? Math.round((shortlisted / total) * 100) : 0}%`, icon: TrendingUp },
    { title: 'Selection Rate', value: `${shortlisted ? Math.round((selected / shortlisted) * 100) : 0}%`, icon: CheckCircle },
    { title: 'Interview Rate', value: `${shortlisted ? Math.round((interviewed / shortlisted) * 100) : 0}%`, icon: Schedule },
    { title: 'Avg Response Time', value: avgResponse, icon: Timer }
  ];

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Performance Metrics
        </Typography>

        <Grid container spacing={3}>
          {metrics.map((m, i) => {
            const Icon = m.icon;
            return (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
                <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption">{m.title}</Typography>
                    <Icon fontSize="small" />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {m.value}
                  </Typography>
                  {m.value !== 'N/A' && (
                    <LinearProgress
                      variant="determinate"
                      value={parseInt(m.value)}
                      sx={{ mt: 1 }}
                    />
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default PerformanceMetricsWidget;
