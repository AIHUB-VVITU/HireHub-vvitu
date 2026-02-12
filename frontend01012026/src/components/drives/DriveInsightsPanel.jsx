import React from 'react';
import { Box, Card, CardContent, Typography, Grid, Chip, LinearProgress } from '@mui/material';
import { Group, Send, CheckCircle, TrendingUp } from '@mui/icons-material';

const DriveInsightsPanel = ({ stats }) => {
  if (!stats) return null;

  const {
    totalEligible,
    totalApplied,
    shortlisted,
    interviewed,
    selected,
    applicationRate,
    selectionRate
  } = stats;

  return (
    <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <CardContent>
        <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
          📊 Drive Insights & Statistics
        </Typography>
        
        <Grid container spacing={2}>
          {/* Total Eligible */}
          <Grid size={{ xs: 6, md: 3 }}>
            <Box sx={{ bgcolor: 'rgba(255,255,255,0.2)', p: 2, borderRadius: 2 }}>
              <Group sx={{ color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {totalEligible}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Eligible Students
              </Typography>
            </Box>
          </Grid>

          {/* Total Applied */}
          <Grid size={{ xs: 6, md: 3 }}>
            <Box sx={{ bgcolor: 'rgba(255,255,255,0.2)', p: 2, borderRadius: 2 }}>
              <Send sx={{ color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {totalApplied}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Applications
              </Typography>
              <Chip 
                label={`${applicationRate}% applied`} 
                size="small" 
                sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.3)', color: 'white' }}
              />
            </Box>
          </Grid>

          {/* Shortlisted */}
          <Grid size={{ xs: 6, md: 3 }}>
            <Box sx={{ bgcolor: 'rgba(255,255,255,0.2)', p: 2, borderRadius: 2 }}>
              <TrendingUp sx={{ color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {shortlisted}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Shortlisted
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {interviewed} interviewed
              </Typography>
            </Box>
          </Grid>

          {/* Selected */}
          <Grid size={{ xs: 6, md: 3 }}>
            <Box sx={{ bgcolor: 'rgba(255,255,255,0.2)', p: 2, borderRadius: 2 }}>
              <CheckCircle sx={{ color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {selected}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Selected
              </Typography>
              <Chip 
                label={`${selectionRate}% selection rate`} 
                size="small" 
                sx={{ mt: 1, bgcolor: 'rgba(76,175,80,0.3)', color: 'white' }}
              />
            </Box>
          </Grid>
        </Grid>

        {/* Application Progress Bar */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
            Application Progress: {totalApplied} / {totalEligible} eligible students
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={applicationRate > 100 ? 100 : applicationRate}
            sx={{ 
              height: 8, 
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.3)',
              '& .MuiLinearProgress-bar': {
                bgcolor: 'white'
              }
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default DriveInsightsPanel;
