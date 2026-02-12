import { Box, Card, CardContent, Typography } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const CustomStatusTooltip = ({ active, payload, data }) => {
  if (active && payload && payload.length && payload[0] && data) {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const percentage = ((payload[0].value / total) * 100).toFixed(1);
    return (
      <Box sx={{ bgcolor: 'background.paper', p: 1.5, borderRadius: 1, border: '1px solid #ccc', boxShadow: 2 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {payload[0].name}
        </Typography>
        <Typography variant="body2">
          Count: {payload[0].value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {percentage}%
        </Typography>
      </Box>
    );
  }
  return null;
};

const StatusDistributionChart = ({ applications = [] }) => {
  // Calculate status distribution
  const calculateStatusDistribution = () => {
    const statusCounts = {
      'Applied': 0,
      'Shortlisted': 0,
      'Interview Scheduled': 0,
      'Selected': 0,
      'Rejected': 0,
      'Withdrawn': 0
    };

    applications.forEach(app => {
      const status = app.status?.toLowerCase();
      if (status === 'applied') statusCounts['Applied']++;
      else if (status === 'shortlisted') statusCounts['Shortlisted']++;
      else if (status === 'interview_scheduled') statusCounts['Interview Scheduled']++;
      else if (status === 'selected') statusCounts['Selected']++;
      else if (status === 'rejected') statusCounts['Rejected']++;
      else if (status === 'withdrawn') statusCounts['Withdrawn']++;
    });

    // Filter out zero values and convert to chart format
    return Object.entries(statusCounts)
      .filter(([, value]) => value > 0)
      .map(([status, value]) => ({
        name: status,
        value: value
      }));
  };

  const data = calculateStatusDistribution();

  const COLORS = {
    'Applied': '#2196F3',
    'Shortlisted': '#FF9800',
    'Interview Scheduled': '#9C27B0',
    'Selected': '#4CAF50',
    'Rejected': '#F44336',
    'Withdrawn': '#9E9E9E'
  };

  if (data.length === 0) {
    return (
      <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CardContent sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            No applications yet
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, mb: 1 }}>
          Application Status Distribution
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Overview of your applications across all statuses
        </Typography>
        
        <Box sx={{ height: 320, minHeight: 320, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip content={<CustomStatusTooltip data={data} />} />
            </PieChart>
          </ResponsiveContainer>
        </Box>

        {/* Legend with counts */}
        <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
          {data.map(item => (
            <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: COLORS[item.name]
                }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" display="block" sx={{ fontWeight: 600 }}>
                  {item.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.value} app{item.value !== 1 ? 's' : ''}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatusDistributionChart;
