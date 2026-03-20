import { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  CircularProgress,
  Stack,
  IconButton,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  AddCircle as AddCircleIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Work as WorkIcon,
  Lightbulb as LightbulbIcon,
  Business as BusinessIcon,
  Event as EventIcon,
  Article as ArticleIcon
} from '@mui/icons-material';
import {
  getAllPosts,
  getMyPosts,
  createPost,
  updatePost,
  deletePost
} from '../../services/alumniService';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useLocation } from 'react-router-dom';
import { heroSectionStyle } from '../../theme/designSystem';

const POST_TYPE_OPTIONS = [
  { value: 'career_advice', label: 'Career Advice', icon: <LightbulbIcon />, color: 'info' },
  { value: 'success_story', label: 'Success Story', icon: <WorkIcon />, color: 'success' },
  { value: 'industry_insights', label: 'Industry Insights', icon: <BusinessIcon />, color: 'warning' },
  { value: 'q_and_a', label: 'Q&A', icon: <EventIcon />, color: 'error' }
];

const AlumniPosts = () => {
  const theme = useTheme();
  const location = useLocation();
  const isMyPosts = location.pathname.includes('my-posts');

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    postType: '',
    // career_advice fields
    topic: '',
    advice: '',
    targetAudience: [],
    // success_story fields
    currentCompany: '',
    currentPosition: '',
    salary: '',
    story: '',
    keyLearnings: '',
    // industry_insights fields
    industry: '',
    trends: '',
    skills: '',
    insights: '',
    futureOutlook: '',
    // q_and_a fields
    question: '',
    answer: '',
    // common fields
    tags: []
  });

  useEffect(() => {
    fetchPosts();
  }, [isMyPosts]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = isMyPosts ? await getMyPosts() : await getAllPosts();
      setPosts(data.posts || []);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (post = null) => {
    if (post) {
      setEditingPost(post);
      setFormData({
        postType: post.postType,
        topic: post.topic || '',
        advice: post.advice || '',
        targetAudience: post.targetAudience || [],
        currentCompany: post.currentCompany || '',
        currentPosition: post.currentPosition || '',
        salary: post.salary || '',
        story: post.story || '',
        keyLearnings: Array.isArray(post.keyLearnings) ? post.keyLearnings.join(', ') : '',
        industry: post.industry || '',
        trends: Array.isArray(post.trends) ? post.trends.join(', ') : '',
        skills: Array.isArray(post.skills) ? post.skills.join(', ') : '',
        insights: post.insights || '',
        futureOutlook: post.futureOutlook || '',
        question: post.question || '',
        answer: post.answer || '',
        tags: post.tags || []
      });
    } else {
      setEditingPost(null);
      setFormData({
        postType: '',
        topic: '',
        advice: '',
        targetAudience: [],
        currentCompany: '',
        currentPosition: '',
        salary: '',
        story: '',
        keyLearnings: '',
        industry: '',
        trends: '',
        skills: '',
        insights: '',
        futureOutlook: '',
        question: '',
        answer: '',
        tags: []
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPost(null);
  };

  const handleSubmit = async () => {
    try {
      if (!formData.postType) {
        toast.error('Please select a post type');
        return;
      }

      // Validate based on post type
      if (formData.postType === 'career_advice' && (!formData.topic || !formData.advice)) {
        toast.error('Please fill in topic and advice');
        return;
      }
      if (formData.postType === 'success_story' && (!formData.story || !formData.currentCompany)) {
        toast.error('Please fill in your story and current company');
        return;
      }
      if (formData.postType === 'industry_insights' && (!formData.industry || !formData.insights)) {
        toast.error('Please fill in industry and insights');
        return;
      }
      if (formData.postType === 'q_and_a' && (!formData.question || !formData.answer)) {
        toast.error('Please fill in question and answer');
        return;
      }

      // Prepare payload based on post type
      const payload = {
        postType: formData.postType,
        tags: formData.tags
      };

      // Add type-specific fields
      if (formData.postType === 'career_advice') {
        payload.topic = formData.topic;
        payload.advice = formData.advice;
        payload.targetAudience = formData.targetAudience;
      } else if (formData.postType === 'success_story') {
        payload.currentCompany = formData.currentCompany;
        payload.currentPosition = formData.currentPosition;
        payload.salary = formData.salary;
        payload.story = formData.story;
        payload.keyLearnings = formData.keyLearnings.split(',').map(s => s.trim()).filter(Boolean);
      } else if (formData.postType === 'industry_insights') {
        payload.industry = formData.industry;
        payload.trends = formData.trends.split(',').map(s => s.trim()).filter(Boolean);
        payload.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
        payload.insights = formData.insights;
        payload.futureOutlook = formData.futureOutlook;
      } else if (formData.postType === 'q_and_a') {
        payload.question = formData.question;
        payload.answer = formData.answer;
      }

      if (editingPost) {
        await updatePost(editingPost._id, payload);
        toast.success('Post updated successfully');
      } else {
        await createPost(payload);
        toast.success('Post created successfully');
      }

      handleCloseDialog();
      fetchPosts();
    } catch (err) {
      console.error('Failed to save post:', err);
      toast.error(err.message || 'Failed to save post');
    }
  };

  const handleDeleteClick = (post) => {
    setPostToDelete(post);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deletePost(postToDelete._id);
      toast.success('Post deleted successfully');
      setDeleteDialogOpen(false);
      fetchPosts();
    } catch (err) {
      console.error('Failed to delete post:', err);
      toast.error('Failed to delete post');
    }
  };

  const getPostTypeConfig = (type) => {
    return POST_TYPE_OPTIONS.find(opt => opt.value === type) || POST_TYPE_OPTIONS[0];
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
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
            {isMyPosts ? (
              <ArticleIcon sx={{ fontSize: 40, color: '#fff' }} />
            ) : (
              <AddCircleIcon sx={{ fontSize: 40, color: '#fff' }} />
            )}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: '#fff' }}>
              {isMyPosts ? 'My Posts' : 'Create Post'}
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, color: '#fff' }}>
              {isMyPosts ? 'Manage and share your expertise with the community' : 'Share job opportunities, insights, and career wisdom'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          size="large"
        >
          Create New Post
        </Button>
      </Box>

      {/* Posts Grid */}
      <Grid container spacing={3}>
        {posts.length === 0 ? (
          <Grid item xs={12}>
            <Alert severity="info">
              {isMyPosts ? 'You haven\'t created any posts yet.' : 'No posts available.'}
            </Alert>
          </Grid>
        ) : (
          posts.map((post) => {
            const typeConfig = getPostTypeConfig(post.postType);
            return (
              <Grid item xs={12} md={6} lg={4} key={post._id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip
                        label={typeConfig.label}
                        color={typeConfig.color}
                        size="small"
                        icon={typeConfig.icon}
                      />
                      {isMyPosts && (
                        <Box>
                          <IconButton size="small" onClick={() => handleOpenDialog(post)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeleteClick(post)} color="error">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Box>

                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                      {post.topic || post.question || post.industry || 'Alumni Post'}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {(post.advice || post.story || post.insights || post.answer || '').substring(0, 150)}
                      {(post.advice || post.story || post.insights || post.answer || '').length > 150 && '...'}
                    </Typography>

                    {post.currentCompany && (
                      <Chip label={post.currentCompany} size="small" sx={{ mb: 1 }} />
                    )}
                    {post.salary && (
                      <Chip label={post.salary} size="small" sx={{ mb: 1, ml: 1 }} color="success" />
                    )}

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">
                        {post.views || 0} views
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(post.createdAt), 'MMM dd, yyyy')}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>

      {/* Create/Edit Post Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingPost ? 'Edit Post' : 'Create New Post'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <FormControl fullWidth required>
              <InputLabel>Post Type</InputLabel>
              <Select
                value={formData.postType}
                label="Post Type"
                onChange={(e) => setFormData({ ...formData, postType: e.target.value })}
              >
                {POST_TYPE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {opt.icon}
                      {opt.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Career Advice Fields */}
            {formData.postType === 'career_advice' && (
              <>
                <TextField
                  label="Topic"
                  fullWidth
                  required
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  placeholder="e.g., Transitioning to Product Management"
                />
                <TextField
                  label="Advice"
                  fullWidth
                  required
                  multiline
                  rows={4}
                  value={formData.advice}
                  onChange={(e) => setFormData({ ...formData, advice: e.target.value })}
                  placeholder="Share your career advice..."
                />
                <FormControl fullWidth>
                  <InputLabel>Target Audience</InputLabel>
                  <Select
                    multiple
                    value={formData.targetAudience}
                    label="Target Audience"
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  >
                    <MenuItem value="All Students">All Students</MenuItem>
                    <MenuItem value="Aspiring PMs">Aspiring PMs</MenuItem>
                    <MenuItem value="Developers">Developers</MenuItem>
                    <MenuItem value="Final Year">Final Year</MenuItem>
                    <MenuItem value="Pre-Final Year">Pre-Final Year</MenuItem>
                  </Select>
                </FormControl>
              </>
            )}

            {/* Success Story Fields */}
            {formData.postType === 'success_story' && (
              <>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="Current Company"
                      fullWidth
                      required
                      value={formData.currentCompany}
                      onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="Current Position"
                      fullWidth
                      value={formData.currentPosition}
                      onChange={(e) => setFormData({ ...formData, currentPosition: e.target.value })}
                    />
                  </Grid>
                </Grid>
                <TextField
                  label="Salary (Optional)"
                  fullWidth
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  placeholder="e.g., ₹35 LPA"
                />
                <TextField
                  label="Your Story"
                  fullWidth
                  required
                  multiline
                  rows={5}
                  value={formData.story}
                  onChange={(e) => setFormData({ ...formData, story: e.target.value })}
                  placeholder="Share your journey from VVIT to your current role..."
                />
                <TextField
                  label="Key Learnings (comma-separated)"
                  fullWidth
                  value={formData.keyLearnings}
                  onChange={(e) => setFormData({ ...formData, keyLearnings: e.target.value })}
                  placeholder="Never stop learning, Build strong network, etc."
                />
              </>
            )}

            {/* Industry Insights Fields */}
            {formData.postType === 'industry_insights' && (
              <>
                <TextField
                  label="Industry"
                  fullWidth
                  required
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  placeholder="e.g., Cloud Computing, AI/ML, Product Management"
                />
                <TextField
                  label="Key Insights"
                  fullWidth
                  required
                  multiline
                  rows={4}
                  value={formData.insights}
                  onChange={(e) => setFormData({ ...formData, insights: e.target.value })}
                  placeholder="Share your industry insights..."
                />
                <TextField
                  label="Current Trends (comma-separated)"
                  fullWidth
                  value={formData.trends}
                  onChange={(e) => setFormData({ ...formData, trends: e.target.value })}
                  placeholder="AI integration, Serverless architecture, etc."
                />
                <TextField
                  label="Required Skills (comma-separated)"
                  fullWidth
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="Docker, Kubernetes, Python, etc."
                />
                <TextField
                  label="Future Outlook (Optional)"
                  fullWidth
                  multiline
                  rows={2}
                  value={formData.futureOutlook}
                  onChange={(e) => setFormData({ ...formData, futureOutlook: e.target.value })}
                  placeholder="What does the future hold for this industry?"
                />
              </>
            )}

            {/* Q&A Fields */}
            {formData.postType === 'q_and_a' && (
              <>
                <TextField
                  label="Question"
                  fullWidth
                  required
                  multiline
                  rows={2}
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="e.g., Should I focus on competitive programming or projects?"
                />
                <TextField
                  label="Answer"
                  fullWidth
                  required
                  multiline
                  rows={4}
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  placeholder="Share your detailed answer..."
                />
              </>
            )}

            {/* Common Tags Field */}
            {formData.postType && (
              <TextField
                label="Tags (comma-separated)"
                fullWidth
                value={Array.isArray(formData.tags) ? formData.tags.join(', ') : formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                placeholder="e.g., Career Advice, Placements, Google"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingPost ? 'Update Post' : 'Create Post'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Post</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this post? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AlumniPosts;
