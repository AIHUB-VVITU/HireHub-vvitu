import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Tabs,
  Tab,
  IconButton,
  Stack,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Rating,
  LinearProgress,
  Tooltip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import {
  ThumbUp,
  Visibility,
  PictureAsPdf,
  VideoLibrary,
  Link as LinkIcon,
  Quiz,
  Search,
  Add,
  Bookmark,
  BookmarkBorder,
  CheckCircle,
  CheckCircleOutline,
  Download,
  Star,
  RateReview,
  Close,
  Timer,
  ViewModule,
  ViewList,
  TableRows
} from '@mui/icons-material';
import { resourceService } from '../services/resourceService';
import { mockTestService } from '../services/mockTestService';
import { Loading } from '../components/common/Loading';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ResourcesHub = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [showBookmarked, setShowBookmarked] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showInProgress, setShowInProgress] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // grid, list, table
  const [addResourceOpen, setAddResourceOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    category: 'Aptitude',
    resourceType: 'Link',
    url: '',
    tags: [],
    difficulty: 'Intermediate',
    company: ''
  });
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.email?.includes('admin') || user?.role === 'admin';

  // Validate selectedCategory on mount
  React.useEffect(() => {
    const validCategories = ['All', 'Aptitude', 'Technical', 'Coding', 'HR', 'Mock Tests', 'Interview', 'Company-Specific'];
    if (!validCategories.includes(selectedCategory)) {
      setSelectedCategory('All');
    }
  }, [selectedCategory]);

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources'],
    queryFn: () => resourceService.getAllResources()
  });

  const { data: mockTests = [] } = useQuery({
    queryKey: ['mockTests'],
    queryFn: () => mockTestService.getAllTests()
  });

  const upvoteMutation = useMutation({
    mutationFn: (resourceId) => resourceService.upvoteResource(resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries(['resources']);
    },
    onError: () => {
      toast.error('Failed to upvote resource');
    }
  });

  const bookmarkMutation = useMutation({
    mutationFn: (resourceId) => resourceService.toggleBookmark(resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries(['resources']);
      toast.success('Bookmark updated');
    }
  });

  const markCompleteMutation = useMutation({
    mutationFn: (resourceId) => resourceService.markComplete(resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries(['resources']);
      toast.success('Progress updated');
    }
  });

  const addResourceMutation = useMutation({
    mutationFn: (data) => resourceService.createResource(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['resources']);
      toast.success('Resource added successfully');
      setAddResourceOpen(false);
      setNewResource({ title: '', description: '', category: 'Aptitude', resourceType: 'Link', url: '', tags: [], difficulty: 'Intermediate', company: '' });
    },
    onError: () => {
      toast.error('Failed to add resource');
    }
  });

  const addReviewMutation = useMutation({
    mutationFn: ({ resourceId, rating, comment }) => resourceService.addReview(resourceId, rating, comment),
    onSuccess: () => {
      queryClient.invalidateQueries(['resources']);
      toast.success('Review added');
      setReviewDialogOpen(false);
      setReviewData({ rating: 5, comment: '' });
    }
  });

  const downloadMutation = useMutation({
    mutationFn: (resourceId) => resourceService.trackDownload(resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries(['resources']);
    }
  });

  const categories = [
    { label: 'All', icon: '📚' },
    { label: 'Aptitude', icon: '🧠' },
    { label: 'Technical', icon: '💻' },
    { label: 'Coding', icon: '⚡' },
    { label: 'HR', icon: '🗣️' },
    { label: 'Mock Tests', icon: '📝' },
    { label: 'Interview', icon: '💼' },
    { label: 'Company-Specific', icon: '🏢' }
  ];

  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const companies = ['All', 'TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'Amazon', 'Google', 'Microsoft'];

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'success';
      case 'Intermediate': return 'warning';
      case 'Advanced': return 'error';
      default: return 'default';
    }
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'PDF': return <PictureAsPdf color="error" />;
      case 'Video': return <VideoLibrary color="primary" />;
      case 'Link': return <LinkIcon color="action" />;
      case 'Practice': return <Quiz color="success" />;
      default: return <LinkIcon />;
    }
  };

  const filteredResources = (resources || []).filter(resource => {
    const matchesCategory = selectedCategory === 'All' || resource.category === selectedCategory;
    const matchesSearch = resource.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          resource.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = selectedDifficulty === 'All' || resource.difficulty === selectedDifficulty;
    const matchesCompany = selectedCompany === 'All' || resource.company === selectedCompany;
    const matchesBookmark = !showBookmarked || resource.bookmarkedBy?.includes(user?.email);
    const matchesCompleted = !showCompleted || resource.completedBy?.includes(user?.email);
    const matchesInProgress = !showInProgress || (resource.bookmarkedBy?.includes(user?.email) && !resource.completedBy?.includes(user?.email));
    return matchesCategory && matchesSearch && matchesDifficulty && matchesCompany && matchesBookmark && matchesCompleted && matchesInProgress;
  });

  const handleDownload = (resource) => {
    downloadMutation.mutate(resource.id);
    window.open(resource.url, '_blank');
  };

  const handleAddResource = () => {
    if (!newResource.title || !newResource.url) {
      toast.error('Title and URL are required');
      return;
    }
    addResourceMutation.mutate(newResource);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSelectedCompany('All');
    setShowBookmarked(false);
    setShowCompleted(false);
    setShowInProgress(false);
    setSortBy('newest');
  };

  const getSortedResources = (resources) => {
    const sorted = [...resources];
    switch (sortBy) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt));
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'rating':
        return sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
      case 'views':
        return sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
      case 'popular':
        return sorted.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
      default:
        return sorted;
    }
  };

  const sortedResources = getSortedResources(filteredResources);

  // Render functions for different views
  const renderGridView = () => (
    <Grid container spacing={3}>
      {sortedResources.map(resource => (
        <Grid size={{ xs: 12, md: 6 }} key={resource.id}>
          <Card sx={{ 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column',
            position: 'relative',
            borderLeft: resource.completedBy?.includes('current-user-email') ? 4 : 0,
            borderColor: 'success.main'
          }}>
            <CardContent sx={{ flexGrow: 1 }}>
              {renderResourceContent(resource)}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderListView = () => (
    <Stack spacing={2}>
      {sortedResources.map(resource => (
        <Card key={resource.id} sx={{ 
          borderLeft: resource.completedBy?.includes('current-user-email') ? 4 : 0,
          borderColor: 'success.main'
        }}>
          <CardContent>
            <Box sx={{ display: 'flex', gap: 3 }}>
              <Box sx={{ minWidth: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {getResourceIcon(resource.resourceType)}
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                {renderResourceContent(resource)}
              </Box>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );

  const renderTableView = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell width="5%"></TableCell>
            <TableCell width="30%">Resource</TableCell>
            <TableCell width="15%">Category</TableCell>
            <TableCell width="10%">Difficulty</TableCell>
            <TableCell width="10%" align="center">Rating</TableCell>
            <TableCell width="10%" align="center">Views</TableCell>
            <TableCell width="20%" align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedResources.map(resource => (
            <TableRow 
              key={resource.id}
              sx={{ 
                borderLeft: resource.completedBy?.includes('current-user-email') ? 4 : 0,
                borderColor: 'success.main'
              }}
            >
              <TableCell>
                {getResourceIcon(resource.resourceType)}
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {resource.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {resource.description.substring(0, 60)}...
                </Typography>
              </TableCell>
              <TableCell>
                <Chip label={resource.category} size="small" />
              </TableCell>
              <TableCell>
                {resource.difficulty && (
                  <Chip 
                    label={resource.difficulty} 
                    size="small" 
                    color={getDifficultyColor(resource.difficulty)} 
                  />
                )}
              </TableCell>
              <TableCell align="center">
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Rating value={resource.averageRating || 0} precision={0.5} size="small" readOnly />
                  <Typography variant="caption" color="text.secondary">
                    ({resource.reviewCount || 0})
                  </Typography>
                </Box>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2">{resource.views || 0}</Typography>
              </TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Tooltip title={resource.bookmarkedBy?.includes('current-user-email') ? 'Bookmarked' : 'Bookmark'}>
                    <IconButton
                      size="small"
                      onClick={() => bookmarkMutation.mutate(resource.id)}
                      color={resource.bookmarkedBy?.includes('current-user-email') ? 'primary' : 'default'}
                    >
                      {resource.bookmarkedBy?.includes('current-user-email') ? 
                        <Bookmark fontSize="small" /> : 
                        <BookmarkBorder fontSize="small" />
                      }
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={resource.completedBy?.includes('current-user-email') ? 'Completed' : 'Mark complete'}>
                    <IconButton
                      size="small"
                      onClick={() => markCompleteMutation.mutate(resource.id)}
                      color={resource.completedBy?.includes('current-user-email') ? 'success' : 'default'}
                    >
                      {resource.completedBy?.includes('current-user-email') ? 
                        <CheckCircle fontSize="small" /> : 
                        <CheckCircleOutline fontSize="small" />
                      }
                    </IconButton>
                  </Tooltip>
                  {resource.resourceType === 'PDF' ? (
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Download />}
                      onClick={() => handleDownload(resource)}
                    >
                      Download
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => window.open(resource.url, '_blank')}
                    >
                      View
                    </Button>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderResourceContent = (resource) => (
    <>
      {/* Top Action Icons */}
      <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 0.5 }}>
        <Tooltip title={resource.completedBy?.includes('current-user-email') ? 'Completed' : 'Mark as complete'}>
          <IconButton
            size="small"
            onClick={() => markCompleteMutation.mutate(resource.id)}
            color={resource.completedBy?.includes('current-user-email') ? 'success' : 'default'}
          >
            {resource.completedBy?.includes('current-user-email') ? 
              <CheckCircle fontSize="small" /> : 
              <CheckCircleOutline fontSize="small" />
            }
          </IconButton>
        </Tooltip>
        <Tooltip title={resource.bookmarkedBy?.includes('current-user-email') ? 'Remove bookmark' : 'Bookmark'}>
          <IconButton
            size="small"
            onClick={() => bookmarkMutation.mutate(resource.id)}
            color={resource.bookmarkedBy?.includes('current-user-email') ? 'primary' : 'default'}
          >
            {resource.bookmarkedBy?.includes('current-user-email') ? 
              <Bookmark fontSize="small" /> : 
              <BookmarkBorder fontSize="small" />
            }
          </IconButton>
        </Tooltip>
      </Box>

      {/* Type Icon & Title */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2, pr: 8 }}>
        {viewMode !== 'list' && getResourceIcon(resource.resourceType)}
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            {resource.title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip
              label={resource.category}
              size="small"
              sx={{ bgcolor: 'primary.lighter', color: 'primary.main' }}
            />
            {resource.difficulty && (
              <Chip
                label={resource.difficulty}
                size="small"
                color={getDifficultyColor(resource.difficulty)}
              />
            )}
            {resource.company && (
              <Chip
                label={resource.company}
                size="small"
                variant="outlined"
              />
            )}
          </Box>
        </Box>
      </Box>

      {/* Rating */}
      {resource.averageRating && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Rating value={resource.averageRating} precision={0.5} size="small" readOnly />
          <Typography variant="caption" color="text.secondary">
            ({resource.reviewCount || 0} reviews)
          </Typography>
        </Box>
      )}

      {/* Description */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {resource.description}
      </Typography>

      {/* Tags */}
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
        {resource.tags.map((tag, idx) => (
          <Chip
            key={idx}
            label={tag}
            size="small"
            variant="outlined"
          />
        ))}
      </Stack>

      <Divider sx={{ mb: 2 }} />

      {/* Stats & Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Tooltip title="Views">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Visibility fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">
                {resource.views || 0}
              </Typography>
            </Box>
          </Tooltip>
          {resource.resourceType === 'PDF' && (
            <Tooltip title="Downloads">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Download fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  {resource.downloads || 0}
                </Typography>
              </Box>
            </Tooltip>
          )}
          <Tooltip title="Like">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <IconButton
                size="small"
                onClick={() => upvoteMutation.mutate(resource.id)}
                color={resource.upvotedBy?.includes('current-user-email') ? 'primary' : 'default'}
              >
                <ThumbUp fontSize="small" />
              </IconButton>
              <Typography variant="caption" color="text.secondary">
                {resource.upvotes || 0}
              </Typography>
            </Box>
          </Tooltip>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RateReview />}
            onClick={() => {
              setSelectedResource(resource);
              setReviewDialogOpen(true);
            }}
          >
            Review
          </Button>
          {resource.resourceType === 'PDF' ? (
            <Button
              variant="contained"
              size="small"
              startIcon={<Download />}
              onClick={() => handleDownload(resource)}
            >
              Download
            </Button>
          ) : (
            <Button
              variant="contained"
              size="small"
              onClick={() => window.open(resource.url, '_blank')}
            >
              View Resource
            </Button>
          )}
        </Box>
      </Box>
    </>
  );

  if (isLoading) return <Loading />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            📚 Resources Hub
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Curated study materials, practice tests, and guides for placement preparation
          </Typography>
        </Box>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddResourceOpen(true)}
          >
            Add Resource
          </Button>
        )}
      </Box>

      {/* Progress Dashboard */}
      <Box sx={{ mb: 4, p: 3, bgcolor: 'primary.lighter', borderRadius: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>📊 My Learning Progress</Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                {(resources || []).filter(r => r.completedBy?.includes(user?.email)).length + 
                 (mockTests || []).filter(t => t.lastAttempt).length}
              </Typography>
              <Typography variant="caption" color="text.secondary">Completed</Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                {(resources || []).filter(r => r.bookmarkedBy?.includes(user?.email) && !r.completedBy?.includes(user?.email)).length}
              </Typography>
              <Typography variant="caption" color="text.secondary">In Progress</Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main" sx={{ fontWeight: 700 }}>
                {(resources || []).filter(r => r.bookmarkedBy?.includes(user?.email)).length}
              </Typography>
              <Typography variant="caption" color="text.secondary">Bookmarked</Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="text.primary" sx={{ fontWeight: 700 }}>
                {(resources || []).length + (mockTests || []).length}
              </Typography>
              <Typography variant="caption" color="text.secondary">Total Resources</Typography>
            </Box>
          </Grid>
        </Grid>
        
        {/* Quick Filters */}
        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            label="Bookmarked"
            icon={<Bookmark />}
            onClick={() => { setShowBookmarked(!showBookmarked); setShowCompleted(false); setShowInProgress(false); }}
            color={showBookmarked ? 'primary' : 'default'}
            variant={showBookmarked ? 'filled' : 'outlined'}
          />
          <Chip 
            label="Completed"
            icon={<CheckCircle />}
            onClick={() => { setShowCompleted(!showCompleted); setShowBookmarked(false); setShowInProgress(false); }}
            color={showCompleted ? 'success' : 'default'}
            variant={showCompleted ? 'filled' : 'outlined'}
          />
          <Chip 
            label="In Progress"
            onClick={() => { setShowInProgress(!showInProgress); setShowBookmarked(false); setShowCompleted(false); }}
            color={showInProgress ? 'warning' : 'default'}
            variant={showInProgress ? 'filled' : 'outlined'}
          />
        </Box>
      </Box>

      {/* Search & Filters */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Browse Resources</Typography>
          <Stack direction="row" spacing={0.5}>
            <IconButton 
              onClick={() => setViewMode('grid')} 
              color={viewMode === 'grid' ? 'primary' : 'default'}
              size="small"
            >
              <ViewModule />
            </IconButton>
            <IconButton 
              onClick={() => setViewMode('list')} 
              color={viewMode === 'list' ? 'primary' : 'default'}
              size="small"
            >
              <ViewList />
            </IconButton>
            <IconButton 
              onClick={() => setViewMode('table')} 
              color={viewMode === 'table' ? 'primary' : 'default'}
              size="small"
            >
              <TableRows />
            </IconButton>
          </Stack>
        </Box>
        <TextField
          fullWidth
          placeholder="Search resources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ mb: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            )
          }}
        />
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={selectedDifficulty}
                label="Difficulty"
                onChange={(e) => setSelectedDifficulty(e.target.value)}
              >
                {difficulties.map(diff => (
                  <MenuItem key={diff} value={diff}>{diff}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Company</InputLabel>
              <Select
                value={selectedCompany}
                label="Company"
                onChange={(e) => setSelectedCompany(e.target.value)}
              >
                {companies.map(comp => (
                  <MenuItem key={comp} value={comp}>{comp}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                label="Sort By"
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="oldest">Oldest First</MenuItem>
                <MenuItem value="title">Title (A-Z)</MenuItem>
                <MenuItem value="rating">Highest Rated</MenuItem>
                <MenuItem value="views">Most Viewed</MenuItem>
                <MenuItem value="popular">Most Popular</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <Stack direction="row" spacing={1}>
              <Button
                fullWidth
                variant={showBookmarked ? 'contained' : 'outlined'}
                startIcon={showBookmarked ? <Bookmark /> : <BookmarkBorder />}
                onClick={() => setShowBookmarked(!showBookmarked)}
                sx={{ height: '40px' }}
              >
                {showBookmarked ? 'All' : 'Saved'}
              </Button>
              <Button
                variant="outlined"
                onClick={clearFilters}
                sx={{ height: '40px', minWidth: '40px', px: 1 }}
                title="Clear All Filters"
              >
                ✕
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* Category Tabs */}
      <Tabs
        value={selectedCategory}
        onChange={(e, newValue) => setSelectedCategory(newValue)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        {categories.map(cat => (
          <Tab
            key={cat.label}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </Box>
            }
            value={cat.label}
          />
        ))}
      </Tabs>

      {/* Resources Grid */}
      {selectedCategory === 'All' ? (
        // When "All" is selected, show each category as a separate section
        <Box>
          {/* Mock Tests Section */}
          {mockTests.length > 0 && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>📝 Mock Tests</Typography>
              <Grid container spacing={3}>
                {mockTests
                  .filter(test => {
                    const matchesSearch = test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                          test.description.toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesDifficulty = selectedDifficulty === 'All' || test.difficulty === selectedDifficulty;
                    return matchesSearch && matchesDifficulty;
                  })
                  .map(test => (
                    <Grid size={{ xs: 12, md: 6 }} key={test.id}>
                      <Card>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                                {test.title}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip label={test.category} size="small" color="primary" />
                                <Chip 
                                  label={test.difficulty} 
                                  size="small" 
                                  color={getDifficultyColor(test.difficulty)} 
                                />
                                <Chip icon={<Timer />} label={`${test.duration} min`} size="small" />
                                <Chip label={`${test.questionCount} questions`} size="small" />
                              </Box>
                            </Box>
                          </Box>

                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {test.description}
                          </Typography>

                          {test.lastAttempt && (
                            <Box sx={{ mb: 2, p: 1, bgcolor: 'action.selected', borderRadius: 1 }}>
                              <Typography variant="caption" color="text.primary">
                                Last Score: <strong>{test.lastAttempt.score}/{test.questionCount}</strong> ({test.lastAttempt.percentage}%)
                              </Typography>
                            </Box>
                          )}

                          <Button
                            variant="contained"
                            fullWidth
                            onClick={() => navigate(`/mock-test/${test.id}`)}
                          >
                            {test.lastAttempt ? 'Retake Test' : 'Start Test'}
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            </Box>
          )}

          {/* Render each category section */}
          {categories.filter(cat => cat.label !== 'All' && cat.label !== 'Mock Tests').map(category => {
            const categoryResources = filteredResources.filter(res => res.category === category.label);
            if (categoryResources.length === 0) return null;

            return (
              <Box key={category.label} sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  {category.icon} {category.label}
                </Typography>
                <Box>
                  {viewMode === 'grid' && (
                    <Grid container spacing={3}>
                      {categoryResources.map(resource => (
                        <Grid size={{ xs: 12, md: 6 }} key={resource.id}>
                          <Card sx={{ 
                            height: '100%', 
                            display: 'flex', 
                            flexDirection: 'column',
                            position: 'relative',
                            borderLeft: resource.completedBy?.includes('current-user-email') ? 4 : 0,
                            borderColor: 'success.main'
                          }}>
                            <CardContent sx={{ flexGrow: 1 }}>
                              {renderResourceContent(resource)}
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                  {viewMode === 'list' && (
                    <Stack spacing={2}>
                      {categoryResources.map(resource => (
                        <Card key={resource.id} sx={{ 
                          borderLeft: resource.completedBy?.includes('current-user-email') ? 4 : 0,
                          borderColor: 'success.main'
                        }}>
                          <CardContent>
                            {renderResourceContent(resource)}
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  )}
                  {viewMode === 'table' && (
                    <TableContainer component={Paper}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Type</TableCell>
                            <TableCell>Resource</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Difficulty</TableCell>
                            <TableCell>Rating</TableCell>
                            <TableCell>Views</TableCell>
                            <TableCell align="right">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {categoryResources.map(resource => (
                            <TableRow key={resource.id}>
                              <TableCell>{getResourceIcon(resource.resourceType)}</TableCell>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {resource.title}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip label={resource.category} size="small" />
                              </TableCell>
                              <TableCell>
                                {resource.difficulty && (
                                  <Chip
                                    label={resource.difficulty}
                                    size="small"
                                    color={getDifficultyColor(resource.difficulty)}
                                  />
                                )}
                              </TableCell>
                              <TableCell>
                                {resource.averageRating && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Star fontSize="small" color="warning" />
                                    <Typography variant="caption">
                                      {resource.averageRating.toFixed(1)}
                                    </Typography>
                                  </Box>
                                )}
                              </TableCell>
                              <TableCell>
                                <Typography variant="caption">{resource.views || 0}</Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => bookmarkMutation.mutate(resource.id)}
                                    color={resource.bookmarkedBy?.includes('current-user-email') ? 'primary' : 'default'}
                                  >
                                    {resource.bookmarkedBy?.includes('current-user-email') ? 
                                      <Bookmark fontSize="small" /> : 
                                      <BookmarkBorder fontSize="small" />
                                    }
                                  </IconButton>
                                  {resource.resourceType === 'PDF' ? (
                                    <IconButton
                                      size="small"
                                      onClick={() => handleDownload(resource)}
                                    >
                                      <Download fontSize="small" />
                                    </IconButton>
                                  ) : (
                                    <IconButton
                                      size="small"
                                      onClick={() => window.open(resource.url, '_blank')}
                                    >
                                      <LinkIcon fontSize="small" />
                                    </IconButton>
                                  )}
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>
              </Box>
            );
          })}

          {filteredResources.length === 0 && mockTests.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" color="text.secondary">
                No resources found
              </Typography>
            </Box>
          )}
        </Box>
      ) : selectedCategory === 'Mock Tests' ? (
        // Mock Tests category selected
        mockTests.length > 0 ? (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>Available Mock Tests</Typography>
            <Grid container spacing={3}>
              {mockTests
                .filter(test => {
                  const matchesSearch = test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                        test.description.toLowerCase().includes(searchQuery.toLowerCase());
                  const matchesDifficulty = selectedDifficulty === 'All' || test.difficulty === selectedDifficulty;
                  return matchesSearch && matchesDifficulty;
                })
                .map(test => (
                  <Grid size={{ xs: 12, md: 6 }} key={test.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                              {test.title}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              <Chip label={test.category} size="small" color="primary" />
                              <Chip 
                                label={test.difficulty} 
                                size="small" 
                                color={getDifficultyColor(test.difficulty)} 
                              />
                              <Chip icon={<Timer />} label={`${test.duration} min`} size="small" />
                              <Chip label={`${test.questionCount} questions`} size="small" />
                            </Box>
                          </Box>
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {test.description}
                        </Typography>

                        {test.lastAttempt && (
                          <Box sx={{ mb: 2, p: 1, bgcolor: 'action.selected', borderRadius: 1 }}>
                            <Typography variant="caption" color="text.primary">
                              Last Score: <strong>{test.lastAttempt.score}/{test.questionCount}</strong> ({test.lastAttempt.percentage}%)
                            </Typography>
                          </Box>
                        )}

                        <Button
                          variant="contained"
                          fullWidth
                          onClick={() => navigate(`/mock-test/${test.id}`)}
                        >
                          {test.lastAttempt ? 'Retake Test' : 'Start Test'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
            </Grid>
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              No mock tests found
            </Typography>
          </Box>
        )
      ) : (
        // Other categories - show filtered resources with selected view mode
        filteredResources.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              No resources found
            </Typography>
          </Box>
        ) : (
          <Box>
            {viewMode === 'grid' && renderGridView()}
            {viewMode === 'list' && renderListView()}
            {viewMode === 'table' && renderTableView()}
          </Box>
        )
      )}

      {/* Add Resource Dialog */}
      <Dialog open={addResourceOpen} onClose={() => setAddResourceOpen(false)} maxWidth="sm" fullWidth disableEnforceFocus>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Add New Resource
            <IconButton onClick={() => setAddResourceOpen(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Title"
              value={newResource.title}
              onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={newResource.description}
              onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={newResource.category}
                label="Category"
                onChange={(e) => setNewResource({ ...newResource, category: e.target.value })}
              >
                {categories.filter(c => c.label !== 'All').map(cat => (
                  <MenuItem key={cat.label} value={cat.label}>{cat.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Resource Type</InputLabel>
              <Select
                value={newResource.resourceType}
                label="Resource Type"
                onChange={(e) => setNewResource({ ...newResource, resourceType: e.target.value })}
              >
                <MenuItem value="PDF">PDF</MenuItem>
                <MenuItem value="Video">Video</MenuItem>
                <MenuItem value="Link">Link</MenuItem>
                <MenuItem value="Practice">Practice</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={newResource.difficulty}
                label="Difficulty"
                onChange={(e) => setNewResource({ ...newResource, difficulty: e.target.value })}
              >
                <MenuItem value="Beginner">Beginner</MenuItem>
                <MenuItem value="Intermediate">Intermediate</MenuItem>
                <MenuItem value="Advanced">Advanced</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Company (Optional)</InputLabel>
              <Select
                value={newResource.company}
                label="Company (Optional)"
                onChange={(e) => setNewResource({ ...newResource, company: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {companies.filter(c => c !== 'All').map(comp => (
                  <MenuItem key={comp} value={comp}>{comp}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="URL"
              value={newResource.url}
              onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Tags (comma separated)"
              value={newResource.tags.join(', ')}
              onChange={(e) => setNewResource({ ...newResource, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
              placeholder="e.g., quantitative, logical reasoning"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddResourceOpen(false)}>Cancel</Button>
          <Button onClick={handleAddResource} variant="contained">Add Resource</Button>
        </DialogActions>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onClose={() => setReviewDialogOpen(false)} maxWidth="sm" fullWidth disableEnforceFocus>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Add Review
            <IconButton onClick={() => setReviewDialogOpen(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography variant="body2" sx={{ mb: 1 }}>Rating</Typography>
              <Rating
                value={reviewData.rating}
                onChange={(e, newValue) => setReviewData({ ...reviewData, rating: newValue })}
                size="large"
              />
            </Box>
            <TextField
              fullWidth
              label="Comment (optional)"
              multiline
              rows={4}
              value={reviewData.comment}
              onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
              placeholder="Share your experience with this resource..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={() => addReviewMutation.mutate({ 
              resourceId: selectedResource?.id, 
              rating: reviewData.rating, 
              comment: reviewData.comment 
            })} 
            variant="contained"
          >
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ResourcesHub;
