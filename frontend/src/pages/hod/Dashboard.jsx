import { useState, useEffect } from 'react';
import {
    Box, Paper, Typography, Grid, Card, CardContent, CardActions, Button,
    Stack, Chip, Avatar, Divider, CircularProgress, Alert
} from '@mui/material';
import {
    Dashboard as DashboardIcon, People as PeopleIcon, Assignment as AssignmentIcon,
    TrendingUp as TrendingUpIcon, Schedule as ScheduleIcon, School as SchoolIcon,
    ArrowForward as ArrowForwardIcon, CheckCircle as CheckCircleIcon,
    Notifications as NotificationsIcon, Timeline as TimelineIcon,
    BarChart as BarChartIcon
} from '@mui/icons-material';

const HodDashboard = () => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const getGreeting = () => {
        const h = currentTime.getHours();
        if (h < 12) return 'Good Morning';
        if (h < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    const stats = [
        { label: 'Total Students', value: 320, icon: <SchoolIcon />, color: 'primary' },
        { label: 'Placed Students', value: 87, icon: <CheckCircleIcon />, color: 'success' },
        { label: 'Active Drives', value: 12, icon: <AssignmentIcon />, color: 'info' },
        { label: 'Pending Reviews', value: 5, icon: <ScheduleIcon />, color: 'warning' },
        { label: 'Dept. Applications', value: 156, icon: <PeopleIcon />, color: 'secondary' },
        { label: 'Avg Package (LPA)', value: '6.2', icon: <TrendingUpIcon />, color: 'error' },
    ];

    return (
        <Box sx={{ width: '100%', p: 3 }}>
            {/* Hero */}
            <Box sx={{
                background: (t) => t.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(59,130,246,0.18) 100%)'
                    : 'linear-gradient(135deg, #4C1D95 0%, #6D28D9 100%)',
                borderRadius: 3, p: 4, mb: 3, position: 'relative', overflow: 'hidden',
                boxShadow: (t) => t.palette.mode === 'dark' ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(76,29,149,0.4)',
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                    <Box sx={{
                        width: 80, height: 80, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: '2px solid rgba(255,255,255,0.3)',
                    }}>
                        <DashboardIcon sx={{ fontSize: 40, color: '#fff' }} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
                            {getGreeting()}, HOD!
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                            {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • {currentTime.toLocaleTimeString('en-IN')}
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Stats */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {stats.map((s) => (
                    <Grid item xs={6} sm={4} md={2} key={s.label}>
                        <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                            <Avatar sx={{ bgcolor: `${s.color}.main`, mx: 'auto', mb: 1, width: 44, height: 44 }}>{s.icon}</Avatar>
                            <Typography variant="h4" sx={{ fontWeight: 600, color: `${s.color}.main` }}>{s.value}</Typography>
                            <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Quick Actions + Info */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <TrendingUpIcon color="primary" /> Quick Actions
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Stack spacing={2}>
                            {[
                                { title: 'View Student Placements', desc: 'Track department placement statistics', icon: <BarChartIcon /> },
                                { title: 'Review Applications', desc: 'Review pending student applications', icon: <AssignmentIcon /> },
                                { title: 'Department Reports', desc: 'Generate placement reports', icon: <TimelineIcon /> },
                            ].map((action) => (
                                <Card key={action.title} variant="outlined" sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                    <CardContent>
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Avatar sx={{ bgcolor: 'primary.main' }}>{action.icon}</Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{action.title}</Typography>
                                                <Typography variant="body2" color="text.secondary">{action.desc}</Typography>
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                    <CardActions>
                                        <Button size="small" endIcon={<ArrowForwardIcon />} disabled>Coming Soon</Button>
                                    </CardActions>
                                </Card>
                            ))}
                        </Stack>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={8}>
                    <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <NotificationsIcon color="primary" /> Recent Updates
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <TimelineIcon sx={{ fontSize: 64, color: 'action.disabled', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary">No recent activity</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Department placement updates will appear here
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default HodDashboard;
