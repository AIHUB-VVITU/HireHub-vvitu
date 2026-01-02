import { Box, Card, CardContent, Typography, Grid, LinearProgress, Stack, Chip, Divider, Alert } from '@mui/material';
import {
  TrendingUp,
  CheckCircle,
  EmojiEvents,
  Lightbulb,
  Assessment,
  ArrowUpward,
  ArrowDownward
} from '@mui/icons-material';

const PerformanceMetricsWidget = ({ applications = [] }) => {
  const total = applications.length;
  
  // Fix status checking
  const applied = applications.filter(a => {
    const status = (a.status || '').toLowerCase();
    return status === 'applied' || status === 'pending';
  }).length;
  
  const shortlisted = applications.filter(a => 
    (a.status || '').toLowerCase() === 'shortlisted'
  ).length;
  
  const interviewed = applications.filter(a => {
    const status = (a.status || '').toLowerCase();
    return status === 'interview' || status === 'interview_scheduled';
  }).length;
  
  const selected = applications.filter(a => 
    (a.status || '').toLowerCase() === 'selected'
  ).length;

  const rejected = applications.filter(a => 
    (a.status || '').toLowerCase() === 'rejected'
  ).length;

  // Calculate conversion rates
  const shortlistRate = total > 0 ? Math.round((shortlisted / total) * 100) : 0;
  const selectionRate = shortlisted > 0 ? Math.round((selected / shortlisted) * 100) : 0;
  const overallSuccessRate = total > 0 ? Math.round((selected / total) * 100) : 0;

  // Generate insights based on data
  const getInsights = () => {
    const insights = [];

    if (total === 0) {
      return [{
        type: 'info',
        text: '🎯 Start applying to drives to track your performance',
        action: 'Apply to at least 5 drives to get meaningful insights'
      }];
    }

    if (total < 5) {
      insights.push({
        type: 'warning',
        text: '📊 Apply to more drives',
        action: `You've applied to ${total} drive${total > 1 ? 's' : ''}. Apply to ${5 - total} more to improve your chances`
      });
    }

    if (shortlistRate < 20 && total >= 3) {
      insights.push({
        type: 'warning',
        text: '💡 Low shortlist rate',
        action: 'Improve your profile: Add more projects, update skills, and complete your resume'
      });
    }

    if (shortlistRate >= 30) {
      insights.push({
        type: 'success',
        text: '🌟 Great shortlist rate!',
        action: 'You\'re performing well. Keep applying to more drives'
      });
    }

    if (selected > 0) {
      insights.push({
        type: 'success',
        text: `🎉 ${selected} selection${selected > 1 ? 's' : ''}!`,
        action: 'Congratulations! Share your success story with peers'
      });
    }

    if (shortlisted > 0 && selected === 0 && interviewed === 0) {
      insights.push({
        type: 'info',
        text: '📅 Shortlisted but no interviews yet',
        action: 'Prepare for upcoming interviews. Practice common questions'
      });
    }

    return insights.length > 0 ? insights : [{
      type: 'info',
      text: '✨ Keep going!',
      action: 'Apply consistently and track your progress'
    }];
  };

  const insights = getInsights();

  // Benchmarks (industry averages)
  const benchmarks = {
    shortlistRate: 25,
    selectionRate: 40,
    avgApplications: 8
  };

  const metrics = [
    { 
      title: 'Shortlist Rate', 
      value: shortlistRate,
      display: `${shortlistRate}%`,
      benchmark: benchmarks.shortlistRate,
      icon: TrendingUp,
      color: shortlistRate >= benchmarks.shortlistRate ? 'success' : 'warning',
      description: `${shortlisted} out of ${total} applications`
    },
    { 
      title: 'Selection Rate', 
      value: selectionRate,
      display: selectionRate > 0 ? `${selectionRate}%` : 'N/A',
      benchmark: benchmarks.selectionRate,
      icon: CheckCircle,
      color: selectionRate >= benchmarks.selectionRate ? 'success' : 'info',
      description: shortlisted > 0 ? `${selected} out of ${shortlisted} shortlisted` : 'No shortlists yet'
    },
    { 
      title: 'Overall Success', 
      value: overallSuccessRate,
      display: `${overallSuccessRate}%`,
      benchmark: 10,
      icon: EmojiEvents,
      color: overallSuccessRate >= 10 ? 'success' : selected > 0 ? 'warning' : 'default',
      description: `${selected} selections from ${total} applications`
    },
    { 
      title: 'Total Applications', 
      value: total,
      display: total,
      benchmark: benchmarks.avgApplications,
      icon: Assessment,
      color: total >= benchmarks.avgApplications ? 'success' : 'info',
      description: total >= benchmarks.avgApplications ? 'Good application count' : `Apply to ${benchmarks.avgApplications - total} more`
    }
  ];

  return (
    <Card>
      <CardContent sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Assessment color="primary" />
          Your Performance Insights
        </Typography>

        {/* Key Metrics Grid */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          {metrics.map((m, i) => {
            const Icon = m.icon;
            const isAboveBenchmark = m.value >= m.benchmark;
            
            return (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
                <Box sx={{ p: 1.5, borderRadius: 1, bgcolor: 'action.hover', height: '100%' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>{m.title}</Typography>
                    <Icon fontSize="small" color={m.color} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, fontSize: '1.5rem', mb: 0.5 }}>
                    {m.display}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', display: 'block', mb: 1 }}>
                    {m.description}
                  </Typography>
                  {typeof m.value === 'number' && m.value > 0 && (
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(m.value, 100)}
                      color={m.color}
                      sx={{ height: 6, borderRadius: 1 }}
                    />
                  )}
                  {m.benchmark && typeof m.value === 'number' && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      {isAboveBenchmark ? (
                        <ArrowUpward sx={{ fontSize: 12, color: 'success.main' }} />
                      ) : (
                        <ArrowDownward sx={{ fontSize: 12, color: 'warning.main' }} />
                      )}
                      <Typography variant="caption" sx={{ fontSize: '0.65rem' }} color={isAboveBenchmark ? 'success.main' : 'text.secondary'}>
                        Avg: {m.benchmark}{typeof m.benchmark === 'number' && m.title.includes('Rate') ? '%' : ''}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>

        <Divider sx={{ my: 2 }} />

        {/* Actionable Insights */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Lightbulb fontSize="small" color="warning" />
            Smart Insights & Tips
          </Typography>
          <Stack spacing={1}>
            {insights.map((insight, idx) => (
              <Alert 
                key={idx} 
                severity={insight.type} 
                sx={{ py: 0.5, fontSize: '0.8rem', '& .MuiAlert-message': { py: 0.5 } }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', fontSize: '0.75rem' }}>
                  {insight.text}
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                  {insight.action}
                </Typography>
              </Alert>
            ))}
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PerformanceMetricsWidget;
