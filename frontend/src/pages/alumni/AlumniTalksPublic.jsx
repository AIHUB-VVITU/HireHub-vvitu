import { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  CircularProgress,
  Stack,
  Avatar,
  Divider,
  Tooltip
} from '@mui/material';
import {
  Work as WorkIcon,
  Lightbulb as LightbulbIcon,
  Business as BusinessIcon,
  Event as EventIcon,
  Search as SearchIcon,
  ThumbUp as ThumbUpIcon,
  Verified as VerifiedIcon,
  Forum as ForumIcon
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import { fetchClient } from '../../services/apiClient';
import { heroSectionStyle } from '../../theme/designSystem';

const POST_TYPE_CONFIG = {
  career_advice: { 
    label: 'Career Advice', 
    icon: <LightbulbIcon />, 
    color: 'info'
  },
  success_story: { 
    label: 'Success Story', 
    icon: <WorkIcon />, 
    color: 'success'
  },
  industry_insights: { 
    label: 'Industry Insights', 
    icon: <BusinessIcon />, 
    color: 'warning'
  },
  q_and_a: { 
    label: 'Q&A', 
    icon: <EventIcon />, 
    color: 'error'
  }
};

const AlumniTalksPublic = () => {
  const theme = useTheme();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetchClient('/api/alumni/posts', {
        method: 'GET'
      });
      
      if (response.success) {
        setPosts(response.posts || []);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesType = filterType === 'all' || post.postType === filterType;
    
    const matchesSearch = !searchQuery || 
      post.topic?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.advice?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.story?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.industry?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.insights?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.question?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.answer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.authorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.authorCompany?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.currentCompany?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesType && matchesSearch;
  });

  const renderPostContent = (post) => {
    const config = POST_TYPE_CONFIG[post.postType] || {};
    
    return (
      <Card 
        key={post._id} 
        sx={{ 
          mb: 3,
          boxShadow: 3,
          '&:hover': {
            boxShadow: 6,
            transform: 'translateY(-2px)',
            transition: 'all 0.3s ease'
          }
        }}
      >
        <CardContent>
          {/* Header */}
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={2}>
            <Stack direction="row" spacing={2} alignItems="center" flex={1}>
              <Avatar sx={{ bgcolor: config.color + '.main', width: 48, height: 48 }}>
                {config.icon}
              </Avatar>
              
              <Box flex={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="h6" fontWeight="bold">
                    {post.authorName}
                  </Typography>
                  {post.isVerified && (
                    <Tooltip title="Verified Alumni">
                      <VerifiedIcon color="primary" fontSize="small" />
                    </Tooltip>
                  )}
                </Stack>
                
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  {post.authorPosition && (
                    <Typography variant="body2" color="text.secondary">
                      {post.authorPosition}
                    </Typography>
                  )}
                  {post.authorCompany && (
                    <>
                      <Typography variant="body2" color="text.secondary">•</Typography>
                      <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        {post.authorCompany}
                      </Typography>
                    </>
                  )}
                </Stack>
              </Box>
            </Stack>
            
            <Chip 
              label={config.label} 
              color={config.color}
              size="small"
              icon={config.icon}
            />
          </Stack>

          <Divider sx={{ my: 2 }} />

          {/* Post Type Specific Content */}
          {post.postType === 'career_advice' && (
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                {post.topic}
              </Typography>
              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
                {post.advice}
              </Typography>
              
              {post.targetAudience && post.targetAudience.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Target Audience:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {post.targetAudience.map((audience, idx) => (
                      <Chip key={idx} label={audience} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Box>
              )}
            </Box>
          )}

          {post.postType === 'success_story' && (
            <Box>
              <Stack direction="row" spacing={2} mb={2}>
                <Chip 
                  icon={<BusinessIcon />} 
                  label={post.currentCompany} 
                  color="primary" 
                  variant="outlined"
                />
                {post.salary && (
                  <Chip label={post.salary} color="success" variant="outlined" />
                )}
              </Stack>
              
              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
                {post.story}
              </Typography>
              
              {post.keyLearnings && post.keyLearnings.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    Key Learnings:
                  </Typography>
                  <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                    {post.keyLearnings.map((learning, idx) => (
                      <li key={idx}>
                        <Typography variant="body2">{learning}</Typography>
                      </li>
                    ))}
                  </ul>
                </Box>
              )}
            </Box>
          )}

          {post.postType === 'industry_insights' && (
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                {post.industry} Industry
              </Typography>
              
              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
                {post.insights}
              </Typography>
              
              {post.trends && post.trends.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    Current Trends:
                  </Typography>
                  <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                    {post.trends.map((trend, idx) => (
                      <li key={idx}>
                        <Typography variant="body2">{trend}</Typography>
                      </li>
                    ))}
                  </ul>
                </Box>
              )}
              
              {post.skills && post.skills.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Key Skills:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {post.skills.map((skill, idx) => (
                      <Chip key={idx} label={skill} size="small" color="primary" />
                    ))}
                  </Stack>
                </Box>
              )}
              
              {post.futureOutlook && (
                <Box
                  mt={2}
                  p={2}
                  sx={{
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'grey.50'
                  }}
                  borderRadius={1}
                >
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    Future Outlook:
                  </Typography>
                  <Typography variant="body2">{post.futureOutlook}</Typography>
                </Box>
              )}
            </Box>
          )}

          {post.postType === 'q_and_a' && (
            <Box>
              <Box
                mb={2}
                p={2}
                sx={{
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'grey.50'
                }}
                borderRadius={1}
              >
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Question:
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {post.question}
                </Typography>
              </Box>
              
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Answer:
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                {post.answer}
              </Typography>
            </Box>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <Box mt={3}>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {post.tags.map((tag, idx) => (
                  <Chip
                    key={idx}
                    label={tag}
                    size="small"
                    variant="outlined"
                    sx={{
                      borderColor: `${config.color}.main`,
                      color: `${config.color}.main`
                    }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          {/* Footer */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mt={3} pt={2} borderTop={1} borderColor="divider">
            <Stack direction="row" spacing={3}>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <ThumbUpIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {post.likes || 0} likes
                </Typography>
              </Stack>
              
              {post.views !== undefined && (
                <Typography variant="body2" color="text.secondary">
                  {post.views} views
                </Typography>
              )}
            </Stack>
            
            <Typography variant="caption" color="text.secondary">
              {post.createdAt ? format(parseISO(post.createdAt), 'MMM dd, yyyy') : 'Recently'}
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%', py: 1 }}>
      <Container maxWidth="lg">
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
              <ForumIcon sx={{ fontSize: 40, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: '#fff', mb: 1 }}>
                Alumni Talks
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, color: '#fff' }}>
                Career insights, success stories, and advice from alumni
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8, mt: 0.5, color: '#fff' }}>
                Learn from industry leaders and grow your career
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 3, p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search posts, authors, companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Filter by Type</InputLabel>
                <Select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  label="Filter by Type"
                >
                  <MenuItem value="all">All Posts</MenuItem>
                  <MenuItem value="career_advice">Career Advice</MenuItem>
                  <MenuItem value="success_story">Success Stories</MenuItem>
                  <MenuItem value="industry_insights">Industry Insights</MenuItem>
                  <MenuItem value="q_and_a">Q&A</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Card>

        {/* Posts */}
        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : filteredPosts.length === 0 ? (
          <Card>
            <CardContent>
              <Typography variant="h6" textAlign="center" color="text.secondary">
                {searchQuery || filterType !== 'all' 
                  ? 'No posts found matching your filters' 
                  : 'No alumni posts yet'}
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Box>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Showing {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
            </Typography>
            
            {filteredPosts.map(post => renderPostContent(post))}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default AlumniTalksPublic;
