import { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Stack,
  Chip,
  Divider,
  Button
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon,
  ThumbUp as ThumbUpIcon,
  Comment as CommentIcon,
  Article as ArticleIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import { getAlumniDashboard } from '../../services/alumniService';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { heroSectionStyle } from '../../theme/designSystem';

const AlumniDashboard = () => {
  const theme = useTheme();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();
  
  const alumniName = sessionStorage.getItem('userName') || 
                     dashboardData?.userInfo?.firstName || 
                     'Alumni';

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await getAlumniDashboard();
      if (response.success) {
        setDashboardData(response);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  const stats = dashboardData?.stats || {};
  const postTypeStats = dashboardData?.postTypeStats || [];
  const recentPosts = dashboardData?.recentPosts || [];
  const userInfo = dashboardData?.userInfo || {};

  const postTypeLabels = {
    career_advice: 'Career Advice',
    success_story: 'Success Stories',
    industry_insights: 'Industry Insights',
    q_and_a: 'Q&A'
  };

  return (
    <Box>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: { xs: 64, md: 80 },
              height: { xs: 64, md: 80 },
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
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
            }}
          >
            <DashboardIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: '#fff' }}>
              {getGreeting()}, {alumniName}!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, color: '#fff' }}>
              {currentTime.toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })} • {currentTime.toLocaleTimeString('en-IN')}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mt: 1, color: '#fff' }}>
              Welcome back! Share your expertise with our community
            </Typography>
          </Box>
        </Box>
      </Box>
      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%',
            transition: 'all 0.3s ease',
            '&:hover': { 
              boxShadow: 6,
              transform: 'translateY(-4px)'
            }
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Posts
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="primary.main">
                    {stats.totalPosts || 0}
                  </Typography>
                </Box>
                <ArticleIcon sx={{ fontSize: 40, color: 'primary.main', opacity: 0.6 }} />
              </Stack>
              <Typography variant="caption" color="success.main">
                {stats.postsThisMonth || 0} this month
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%',
            transition: 'all 0.3s ease',
            '&:hover': { 
              boxShadow: 6,
              transform: 'translateY(-4px)'
            }
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Views
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="info.main">
                    {stats.totalViews || 0}
                  </Typography>
                </Box>
                <VisibilityIcon sx={{ fontSize: 40, color: 'info.main', opacity: 0.6 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%',
            transition: 'all 0.3s ease',
            '&:hover': { 
              boxShadow: 6,
              transform: 'translateY(-4px)'
            }
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Likes
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="success.main">
                    {stats.totalLikes || 0}
                  </Typography>
                </Box>
                <ThumbUpIcon sx={{ fontSize: 40, color: 'success.main', opacity: 0.6 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%',
            transition: 'all 0.3s ease',
            '&:hover': { 
              boxShadow: 6,
              transform: 'translateY(-4px)'
            }
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Engagement Rate
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="warning.main">
                    {stats.avgEngagementRate || 0}%
                  </Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, color: 'warning.main', opacity: 0.6 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Post Type Performance */}
      {postTypeStats.length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Post Performance by Type
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Grid container spacing={2}>
              {postTypeStats.map((stat, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                        {postTypeLabels[stat.type] || stat.type}
                      </Typography>
                      <Stack direction="row" spacing={3} mt={1}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Posts
                          </Typography>
                          <Typography variant="h6">{stat.count}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Views
                          </Typography>
                          <Typography variant="h6">{stat.totalViews || 0}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Likes
                          </Typography>
                          <Typography variant="h6">{stat.totalLikes || 0}</Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Recent Posts */}
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" fontWeight="bold">
              Your Recent Posts
            </Typography>
            <Button 
              variant="outlined"
              size="small"
              onClick={() => navigate('/alumni/my-posts')}
            >
              View All
            </Button>
          </Stack>
          <Divider sx={{ mb: 2 }} />
          
          {recentPosts.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Typography variant="body1" color="text.secondary" mb={2}>
                No posts yet. Create your first post to share your insights!
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => navigate('/alumni/posts')}
              >
                Create Post
              </Button>
            </Box>
          ) : (
            <Stack spacing={2}>
              {recentPosts.map((post) => (
                <Card key={post._id} variant="outlined">
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Box flex={1}>
                        <Chip 
                          label={postTypeLabels[post.postType] || post.postType}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="subtitle1" fontWeight="500">
                          {post.topic || post.question || post.industry || post.story || 'Post'}
                        </Typography>
                        {post.createdAt && (
                          <Typography variant="caption" color="text.secondary">
                            {format(parseISO(post.createdAt), 'MMM dd, yyyy')}
                          </Typography>
                        )}
                      </Box>
                      <Stack direction="row" spacing={2} ml={2}>
                        <Stack alignItems="center">
                          <VisibilityIcon fontSize="small" color="action" />
                          <Typography variant="caption">{post.views || 0}</Typography>
                        </Stack>
                        <Stack alignItems="center">
                          <ThumbUpIcon fontSize="small" color="action" />
                          <Typography variant="caption">{post.likes || 0}</Typography>
                        </Stack>
                        <Stack alignItems="center">
                          <CommentIcon fontSize="small" color="action" />
                          <Typography variant="caption">{post.comments || 0}</Typography>
                        </Stack>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AlumniDashboard;
