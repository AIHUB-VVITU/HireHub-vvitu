import { Box, Card, CardContent, Typography } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const CustomFunnelTooltip = ({ active, payload }) => {
  if (active && payload && payload.length && payload[0]?.payload) {
    return (
      <Box sx={{ bgcolor: 'background.paper', p: 1, borderRadius: 1, border: '1px solid #ccc' }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {payload[0].payload.stage}
        </Typography>
        <Typography variant="body2">
          Count: {payload[0].value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ({payload[0].payload.percentage}%)
        </Typography>
      </Box>
    );
  }
  return null;
};

const ApplicationFunnelChart = ({ applications = [] }) => {
  const total = applications.length;
  const shortlisted = applications.filter(app => app.status === 'shortlisted').length;
  const interview = applications.filter(app => app.status === 'interview').length;
  const selected = applications.filter(app => app.status === 'selected').length;

  const funnelData = [
    { stage: 'Applied', count: total, percentage: 100 },
    { stage: 'Shortlisted', count: shortlisted, percentage: total ? ((shortlisted / total) * 100).toFixed(1) : 0 },
    { stage: 'Interview', count: interview, percentage: shortlisted ? ((interview / shortlisted) * 100).toFixed(1) : 0 },
    { stage: 'Selected', count: selected, percentage: interview ? ((selected / interview) * 100).toFixed(1) : 0 }
  ];

  const stageColors = {
    Applied: '#2196F3',
    Shortlisted: '#FF9800',
    Interview: '#9C27B0',
    Selected: '#4CAF50'
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Application Funnel
        </Typography>

        <Box sx={{ height: 320, minHeight: 320, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={funnelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stage" />
              <YAxis />
              <Tooltip content={<CustomFunnelTooltip />} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {funnelData.map((entry, index) => (
                  <Cell key={index} fill={stageColors[entry.stage]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ApplicationFunnelChart;
