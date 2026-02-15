import { useState, useEffect } from 'react';
import {
    Box, Paper, Typography, Grid, Card, CardContent, CardActions, Button,
    Stack, Avatar, Divider
} from '@mui/material';
import {
    Dashboard as DashboardIcon, People as PeopleIcon, Assignment as AssignmentIcon,
    TrendingUp as TrendingUpIcon, Schedule as ScheduleIcon,
    ArrowForward as ArrowForwardIcon, CheckCircle as CheckCircleIcon,
    Notifications as NotificationsIcon, Timeline as TimelineIcon,
    Group as GroupIcon, Visibility as VisibilityIcon
} from '@mui/icons-material';

const CdcMemberDashboard = () => {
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
        { label: 'Assigned Tasks', value: 14, icon: <AssignmentIcon />, color: 'primary' },
        { label: 'Completed', value: 9, icon: <CheckCircleIcon />, color: 'success' },
        { label: 'Active Drives', value: 6, icon: <GroupIcon />, color: 'info' },
        { label: 'Pending Reviews', value: 3, icon: <ScheduleIcon />, color: 'warning' },
        { label: 'Student Queries', value: 8, icon: <PeopleIcon />, color: 'secondary' },
        { label: 'Completion Rate', value: '64%', icon: <TrendingUpIcon />, color: 'error' },
    ];

    return (
        <Box sx={{ width: '100%', p: 3 }}>
            <Box sx={{
                background: (t) => t.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(168,85,247,0.18) 100%)'
                    : 'linear-gradient(135deg, #3730A3 0%, #4F46E5 100%)',
                borderRadius: 3, p: 4, mb: 3,
                boxShadow: (t) => t.palette.mode === 'dark' ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(55,48,163,0.4)',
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
                            {getGreeting()}, CDC Member!
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                            {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • {currentTime.toLocaleTimeString('en-IN')}
                        </Typography>
                    </Box>
                </Box>
            </Box>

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

            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <TrendingUpIcon color="primary" /> Quick Actions
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Stack spacing={2}>
                            {[
                                { title: 'View Assigned Drives', desc: 'Check drives assigned to you', icon: <VisibilityIcon /> },
                                { title: 'Student Support', desc: 'Respond to student placement queries', icon: <PeopleIcon /> },
                                { title: 'Task Progress', desc: 'Update your task completion status', icon: <AssignmentIcon /> },
                            ].map((a) => (
                                <Card key={a.title} variant="outlined" sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                    <CardContent>
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Avatar sx={{ bgcolor: 'primary.main' }}>{a.icon}</Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{a.title}</Typography>
                                                <Typography variant="body2" color="text.secondary">{a.desc}</Typography>
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                    <CardActions><Button size="small" endIcon={<ArrowForwardIcon />} disabled>Coming Soon</Button></CardActions>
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
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Assigned task updates and notifications will appear here</Typography>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default CdcMemberDashboard;
