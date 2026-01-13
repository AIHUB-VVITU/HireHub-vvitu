import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip,
  IconButton,
  Checkbox,
  Toolbar,
  Tooltip,
  LinearProgress,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Menu,
  ListItemButton,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import { 
  Add, 
  CheckCircle, 
  Cancel, 
  GridView, 
  ViewList, 
  Search, 
  FilterList,
  TableRows,
  Delete,
  CloudDownload,
  Share,
  History,
  Warning,
  Dashboard,
  GetApp,
  Upload as UploadIcon,
  MoreVert,
  Description
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentService } from '../../services/documentService';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentUpload from '../../components/documents/DocumentUpload';
import DocumentPreview from '../../components/documents/DocumentPreview';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/dateFormatter';

const DocumentLibrary = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // grid, list, or table
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  
  // Bulk selection
  const [selectedDocs, setSelectedDocs] = useState([]);
  
  // Expiry filter
  const [expiryFilter, setExpiryFilter] = useState('all'); // all, expiring, expired
  
  // Version history
  const [versionHistoryDoc, setVersionHistoryDoc] = useState(null);
  
  // Share dialog
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareDocument, setShareDocument] = useState(null);
  const [generatedShareLink, setGeneratedShareLink] = useState('');

  // Template dialog
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);

  // Drag and drop for reordering
  const [draggedDoc, setDraggedDoc] = useState(null);
  const [dragOverDoc, setDragOverDoc] = useState(null);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: documentService.getMyDocuments
  });

  const { data: versionHistory = [], isLoading: versionHistoryLoading } = useQuery({
    queryKey: ['documentVersions', versionHistoryDoc?.id],
    queryFn: () => documentService.getVersionHistory(versionHistoryDoc.id),
    enabled: !!versionHistoryDoc,
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ file, type }) => {
      // Check if document of this type already exists
      const existingDoc = documents.find(doc => doc.documentType === type);
      
      if (existingDoc) {
        // Delete the old document first
        try {
          await documentService.deleteDocument(existingDoc.id || existingDoc._id);
          toast(`Replacing existing ${type}...`, { icon: 'ℹ️' });
        } catch (error) {
          toast.error('Failed to delete old document');
          // Log for debugging
          if (process.env.NODE_ENV === 'development') {
            console.error('Error deleting old document:', error);
          }
        }
      }
      
      // Upload the new document
      return documentService.uploadDocument({ file, type });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['documents']);
      const existingDoc = documents.find(doc => doc.documentType === variables.type);
      if (existingDoc) {
        toast.success(`${variables.type} updated successfully`);
      } else {
        toast.success(`${variables.type} uploaded successfully`);
      }
    },
    onError: (error, variables) => {
      toast.error(`Failed to upload ${variables.type}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: documentService.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries(['documents']);
      toast.success('Document deleted');
    },
    onError: () => {
      toast.error('Failed to delete document');
    }
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (docIds) => {
      await Promise.all(docIds.map(id => documentService.deleteDocument(id)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['documents']);
      setSelectedDocs([]);
      toast.success(`Deleted ${selectedDocs.length} document(s)`);
    },
    onError: () => {
      toast.error('Failed to delete documents');
    }
  });

  const restoreVersionMutation = useMutation({
    mutationFn: ({ docId, versionId }) => documentService.restoreVersion(docId, versionId),
    onSuccess: () => {
      queryClient.invalidateQueries(['documents']);
      queryClient.invalidateQueries(['documentVersions']);
      setVersionHistoryDoc(null);
      toast.success('Version restored successfully');
    },
    onError: () => {
      toast.error('Failed to restore version');
    }
  });

  const requiredDocuments = [
    { name: 'Resume', key: 'Resume' },
    { name: '10th Marksheet', key: '10th Marksheet' },
    { name: '12th Marksheet', key: '12th Marksheet' },
    { name: 'Graduation Marksheet', key: 'Graduation Marksheet' },
    { name: 'Aadhar Card', key: 'Aadhar Card' }
  ];

  // Storage calculation
  const calculateStorage = () => {
    const totalBytes = documents.reduce((sum, doc) => sum + (doc.size || 0), 0);
    const totalMB = totalBytes / (1024 * 1024);
    const limitMB = 50; // 50MB limit
    const percentage = (totalMB / limitMB) * 100;
    return { totalMB, limitMB, percentage, remaining: limitMB - totalMB };
  };

  // Check document expiry
  const getExpiryStatus = (doc) => {
    if (!doc.expiryDate) return null;
    const expiryDate = new Date(doc.expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return { status: 'expired', days: Math.abs(daysUntilExpiry), color: 'error' };
    if (daysUntilExpiry <= 30) return { status: 'expiring', days: daysUntilExpiry, color: 'warning' };
    return { status: 'valid', days: daysUntilExpiry, color: 'success' };
  };

  // Bulk select handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedDocs(filteredDocuments.map(d => d.id));
    } else {
      setSelectedDocs([]);
    }
  };

  const handleSelectDoc = (docId) => {
    setSelectedDocs(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedDocs.length} document(s)?`)) {
      bulkDeleteMutation.mutate(selectedDocs);
    }
  };

  // Download all as ZIP
  const handleDownloadAll = async () => {
    try {
      const docsToDownload = selectedDocs.length > 0 
        ? documents.filter(d => selectedDocs.includes(d.id))
        : filteredDocuments;
      
      toast(`Preparing ${docsToDownload.length} document(s) for download...`, { icon: '📦' });
      
      // In a real implementation, you'd call a backend endpoint that creates a ZIP
      // For now, we'll download them individually
      for (const doc of docsToDownload) {
        await handleDownload(doc);
      }
      
      toast.success(`Downloaded ${docsToDownload.length} document(s)`);
    } catch (error) {
      toast.error('Failed to download documents');
    }
  };

  // Generate share link
  const handleGenerateShareLink = (doc) => {
    // In real implementation, call API to generate secure share link
    const mockLink = `${window.location.origin}/shared/${doc.id}/${Math.random().toString(36).substr(2, 9)}`;
    setGeneratedShareLink(mockLink);
    setShareDocument(doc);
    setShareDialogOpen(true);
    toast.success('Share link generated');
  };

  // Copy share link to clipboard
  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(generatedShareLink);
    toast.success('Link copied to clipboard');
  };

  // Calculate analytics
  const calculateAnalytics = () => {
    const total = documents.length;
    const verified = documents.filter(d => d.verificationStatus === 'Verified').length;
    const pending = documents.filter(d => d.verificationStatus === 'Pending Verification').length;
    const rejected = documents.filter(d => d.verificationStatus === 'Rejected').length;
    const notVerified = total - verified; // All documents that are not verified yet
    const storage = calculateStorage();
    
    const requiredUploaded = requiredDocuments.filter(req => 
      documents.some(d => d.documentType === req.key)
    ).length;
    
    const pendingUpload = requiredDocuments.length - requiredUploaded;
    
    return {
      total,
      verified,
      pending,
      rejected,
      notVerified,
      pendingUpload,
      verifiedPercent: total ? ((verified / total) * 100).toFixed(1) : 0,
      pendingPercent: total ? ((pending / total) * 100).toFixed(1) : 0,
      notVerifiedPercent: total ? ((notVerified / total) * 100).toFixed(1) : 0,
      requiredUploaded,
      requiredTotal: requiredDocuments.length,
      storage
    };
  };

  // Document templates
  const documentTemplates = [
    { name: 'Resume Template', type: 'Resume', description: 'Professional resume format' },
    { name: 'Cover Letter Template', type: 'Other', description: 'Cover letter template' },
  ];

  const handleDownloadTemplate = (template) => {
    // In real implementation, download actual template file
    toast.success(`Downloading ${template.name}...`);
    // Simulate download
    const link = document.createElement('a');
    link.href = `/templates/${template.name.replace(' ', '_')}.pdf`;
    link.download = template.name;
    link.click();
  };

  // Drag and drop handlers
  const handleDragStart = (e, doc) => {
    setDraggedDoc(doc);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, doc) => {
    e.preventDefault();
    setDragOverDoc(doc);
  };

  const handleDragEnd = () => {
    setDraggedDoc(null);
    setDragOverDoc(null);
  };

  const handleDrop = (e, targetDoc) => {
    e.preventDefault();
    if (draggedDoc && draggedDoc.id !== targetDoc.id) {
      // In real implementation, update document order in backend
      toast.success(`Moved "${draggedDoc.name}" near "${targetDoc.name}"`);
      // Here you would call an API to update the display order
      // documentService.updateDocumentOrder(draggedDoc.id, targetDoc.id)
    }
    setDraggedDoc(null);
    setDragOverDoc(null);
  };

  const getDocumentStatus = (docKey) => {
    const exists = documents.some(d => d.documentType === docKey);
    return exists
      ? { icon: <CheckCircle color="success" />, text: 'Uploaded' }
      : { icon: <Cancel color="error" />, text: 'Not Uploaded' };
  };

  const handleDownload = async (document) => {
    try {
      const res = await documentService.downloadDocument(document.id);
      const blob = await res.blob();

      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');

      a.href = url;
      a.download = document.name;

      window.document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Download started');
    } catch (err) {
        toast.error(err.response?.data?.detail || 'Upload failed');
        if (process.env.NODE_ENV === 'development') {
          console.error(err);
        }
        toast.error('Failed to download document');
    }
  };

  // Filter and sort documents
  const filteredDocuments = documents
    .filter(doc => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const nameMatch = doc.name?.toLowerCase().includes(query);
        const typeMatch = doc.documentType?.toLowerCase().includes(query);
        if (!nameMatch && !typeMatch) return false;
      }
      
      // Type filter
      if (filterType !== 'all' && doc.documentType !== filterType) {
        return false;
      }
      
      // Expiry filter
      if (expiryFilter !== 'all') {
        const expiryStatus = getExpiryStatus(doc);
        if (expiryFilter === 'expiring' && (!expiryStatus || expiryStatus.status !== 'expiring')) {
          return false;
        }
        if (expiryFilter === 'expired' && (!expiryStatus || expiryStatus.status !== 'expired')) {
          return false;
        }
      }
      
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.uploadedAt) - new Date(a.uploadedAt);
        case 'oldest':
          return new Date(a.uploadedAt) - new Date(b.uploadedAt);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'size':
          return b.size - a.size;
        case 'type':
          return (a.documentType || '').localeCompare(b.documentType || '');
        case 'modified':
          return new Date(b.updatedAt || b.uploadedAt) - new Date(a.updatedAt || a.uploadedAt);
        default:
          return 0;
      }
    });

  const documentTypes = ['all', ...new Set(documents.map(d => d.documentType).filter(Boolean))];

  // Helper functions for table view
  const getStatusBadge = (verificationStatus) => {
    const statusConfig = {
      Verified: { color: 'success', icon: <CheckCircle sx={{ fontSize: 16 }} /> },
      'Pending Verification': { color: 'warning', icon: <Cancel sx={{ fontSize: 16 }} /> },
      Rejected: { color: 'error', icon: <Cancel sx={{ fontSize: 16 }} /> }
    };
    const config = statusConfig[verificationStatus] || statusConfig['Pending Verification'];
    return (
      <Chip
        label={verificationStatus}
        color={config.color}
        size="small"
        icon={config.icon}
      />
    );
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };


  if (isLoading) return <Loading />;

  const storage = calculateStorage();
  const analytics = calculateAnalytics();

  return (
    <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? 'background.default' : 'grey.50', minHeight: '100vh' }}>
      {/* Hero Header with Gradient */}
      <Box 
        sx={{ 
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.1) 0%, rgba(52, 211, 153, 0.1) 100%)'
            : 'linear-gradient(135deg, #2C4A7C 0%, #0070C0 100%)',
          borderRadius: 3,
          pt: 4,
          pb: 5,
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at 50% 50%, rgba(96, 165, 250, 0.1) 0%, transparent 50%)'
              : 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none'
          }
        }}
      >
        <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
            <Box 
              sx={{ 
                width: 80, 
                height: 80, 
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                border: theme.palette.mode === 'dark' ? '2px solid rgba(96, 165, 250, 0.3)' : '2px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              <Description sx={{ fontSize: 48, color: theme.palette.mode === 'dark' ? '#60A5FA' : '#fff' }} />
            </Box>
            <Box>
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 800,
                  color: theme.palette.mode === 'dark' ? '#fff' : '#fff',
                  textShadow: theme.palette.mode === 'dark' ? '0 2px 10px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.2)',
                  mb: 1
                }}
              >
                Document Library
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.95)',
                  fontWeight: 400
                }}
              >
                Manage and organize all your placement documents securely
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, pb: 6 }}>
      {/* STORAGE WARNING */}
      {storage.percentage > 80 && (
        <Alert 
          severity={storage.percentage > 95 ? 'error' : 'warning'} 
          sx={{ 
            mb: 3,
            borderRadius: 2,
            boxShadow: theme.palette.mode === 'dark' 
              ? '0 4px 20px rgba(0, 0, 0, 0.3)'
              : '0 2px 12px rgba(0, 0, 0, 0.08)'
          }}
        >
          {storage.percentage > 95 
            ? `Storage almost full! ${storage.remaining.toFixed(2)} MB remaining`
            : `Storage ${storage.percentage.toFixed(0)}% used. ${storage.remaining.toFixed(2)} MB remaining`}
        </Alert>
      )}

      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<CloudDownload />}
            onClick={() => setTemplateDialogOpen(true)}
            size="small"
            sx={{
              borderRadius: 2,
              borderWidth: 2,
              '&:hover': { borderWidth: 2 }
            }}
          >
            Templates
          </Button>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            size="small"
            sx={{
              '& .MuiToggleButton-root': {
                borderRadius: 1.5,
                '&.Mui-selected': {
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'rgba(25, 118, 210, 0.1)',
                  color: 'primary.main',
                  borderColor: 'primary.main'
                }
              }
            }}
          >
            <ToggleButton value="table" title="Table View">
              <TableRows />
            </ToggleButton>
            <ToggleButton value="grid" title="Grid View">
              <GridView />
            </ToggleButton>
            <ToggleButton value="list" title="List View">
              <ViewList />
            </ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setUploadDialogOpen(true)}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 4px 12px rgba(96, 165, 250, 0.3)'
                : 3,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 6px 20px rgba(96, 165, 250, 0.4)'
                  : 6
              }
            }}
          >
            Upload Document
          </Button>
        </Box>
      </Box>

      {/* REQUIRED DOCUMENTS - MOVED TO TOP */}
      <Paper 
        sx={{ 
          p: 4, 
          mb: 3,
          borderRadius: 3,
          bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : '#fff',
          border: theme.palette.mode === 'dark' ? '1px solid rgba(96, 165, 250, 0.1)' : '1px solid',
          borderColor: 'divider',
          boxShadow: theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0, 0, 0, 0.3)'
            : '0 2px 12px rgba(0, 0, 0, 0.08)'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box 
              sx={{ 
                p: 1.5, 
                borderRadius: 2,
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'rgba(25, 118, 210, 0.1)'
              }}
            >
              <CheckCircle sx={{ fontSize: 28, color: 'primary.main' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Required Documents
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ensure all mandatory documents are uploaded
              </Typography>
            </Box>
          </Box>
          {analytics.pendingUpload > 0 && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setUploadDialogOpen(true)}
              color="primary"
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Upload All Required
            </Button>
          )}
        </Box>
        
        {/* Progress Bar */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {analytics.requiredUploaded} of {analytics.requiredTotal} uploaded
            </Typography>
            <Chip 
              label={`${((analytics.requiredUploaded / analytics.requiredTotal) * 100).toFixed(0)}%`}
              size="small"
              color={analytics.pendingUpload === 0 ? 'success' : 'primary'}
              sx={{ fontWeight: 700 }}
            />
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={(analytics.requiredUploaded / analytics.requiredTotal) * 100}
            sx={{ 
              height: 12, 
              borderRadius: 2,
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : 'rgba(0, 0, 0, 0.05)',
              '& .MuiLinearProgress-bar': {
                bgcolor: analytics.pendingUpload === 0 ? 'success.main' : 'primary.main',
                borderRadius: 2
              }
            }}
          />
        </Box>

        {/* Required Docs List */}
        <Grid container spacing={2}>
          {requiredDocuments.map((doc) => {
            const status = getDocumentStatus(doc.key);
            const isUploaded = status.text === 'Uploaded';
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doc.key}>
                <Card 
                  variant="outlined"
                  sx={{ 
                    borderColor: isUploaded ? 'success.main' : 'divider',
                    borderWidth: 2,
                    borderLeft: isUploaded ? '4px solid' : '4px solid',
                    borderLeftColor: isUploaded ? 'success.main' : 'grey.300',
                    borderRadius: 2,
                    bgcolor: theme.palette.mode === 'dark' 
                      ? (isUploaded ? 'rgba(52, 211, 153, 0.05)' : 'rgba(26, 31, 46, 0.4)')
                      : (isUploaded ? 'rgba(52, 211, 153, 0.05)' : '#fff'),
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: theme.palette.mode === 'dark'
                        ? '0 4px 16px rgba(96, 165, 250, 0.2)'
                        : 3
                    }
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {status.icon}
                        </Box>
                        <Typography variant="body1" fontWeight={isUploaded ? 600 : 500}>
                          {doc.name}
                        </Typography>
                      </Box>
                      {!isUploaded && (
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => setUploadDialogOpen(true)}
                          sx={{
                            bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(25, 118, 210, 0.1)',
                            '&:hover': {
                              bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(25, 118, 210, 0.2)'
                            }
                          }}
                        >
                          <UploadIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Paper>

      {/* ANALYTICS DASHBOARD */}
      <Paper 
        sx={{ 
          p: 4, 
          mb: 3,
          borderRadius: 3,
          bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : '#fff',
          border: theme.palette.mode === 'dark' ? '1px solid rgba(96, 165, 250, 0.1)' : '1px solid',
          borderColor: 'divider',
          boxShadow: theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0, 0, 0, 0.3)'
            : '0 2px 12px rgba(0, 0, 0, 0.08)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box 
            sx={{ 
              p: 1.5, 
              borderRadius: 2,
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'rgba(25, 118, 210, 0.1)'
            }}
          >
            <Dashboard sx={{ fontSize: 28, color: 'primary.main' }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Quick Overview
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your document statistics at a glance
            </Typography>
          </Box>
        </Box>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{ 
              borderLeft: '4px solid',
              borderColor: analytics.pendingUpload === 0 ? 'success.main' : 'error.main',
              borderRadius: 2,
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 8px 24px rgba(0, 0, 0, 0.3)'
                  : 4
              }
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom fontWeight={600} fontSize="0.875rem">Required Documents</Typography>
                    <Typography variant="h3" fontWeight={800} color={analytics.pendingUpload === 0 ? 'success.main' : 'error.main'}>
                      {analytics.requiredUploaded}/{analytics.requiredTotal}
                    </Typography>
                    <Chip
                      label={analytics.pendingUpload === 0 ? 'All uploaded' : `${analytics.pendingUpload} pending`}
                      size="small"
                      color={analytics.pendingUpload === 0 ? 'success' : 'error'}
                      sx={{ mt: 1, fontWeight: 600 }}
                    />
                  </Box>
                  <Box sx={{ fontSize: 56, opacity: 0.2, color: analytics.pendingUpload === 0 ? 'success.main' : 'error.main' }}>
                    {analytics.pendingUpload === 0 ? '✓' : '📄'}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{
              borderRadius: 2,
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 8px 24px rgba(0, 0, 0, 0.3)'
                  : 4
              }
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom fontWeight={600} fontSize="0.875rem">Verified Documents</Typography>
                    <Typography variant="h3" color="success.main" fontWeight={800}>
                      {analytics.verified}
                    </Typography>
                    <Chip
                      label={`${analytics.verifiedPercent}% of total`}
                      size="small"
                      color="success"
                      variant="outlined"
                      sx={{ mt: 1, fontWeight: 600 }}
                    />
                  </Box>
                  <Box sx={{ fontSize: 56, opacity: 0.2, color: 'success.main' }}>✓</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{
              borderRadius: 2,
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 8px 24px rgba(0, 0, 0, 0.3)'
                  : 4
              }
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom fontWeight={600} fontSize="0.875rem">Rejected Documents</Typography>
                    <Typography variant="h3" color="error.main" fontWeight={800}>
                      {analytics.rejected}
                    </Typography>
                    <Chip
                      label={analytics.rejected > 0 ? 'Needs attention' : 'None'}
                      size="small"
                      color={analytics.rejected > 0 ? 'error' : 'success'}
                      sx={{ mt: 1, fontWeight: 600 }}
                    />
                  </Box>
                  <Box sx={{ fontSize: 56, opacity: 0.2, color: 'error.main' }}>⚠️</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* SEARCH AND FILTERS */}
      <Paper 
        sx={{ 
          p: 3, 
          mb: 3,
          borderRadius: 3,
          bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : '#fff',
          border: theme.palette.mode === 'dark' ? '1px solid rgba(96, 165, 250, 0.1)' : '1px solid',
          borderColor: 'divider',
          boxShadow: theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0, 0, 0, 0.3)'
            : '0 2px 12px rgba(0, 0, 0, 0.08)'
        }}
      >
        {/* Bulk Action Toolbar */}
        {selectedDocs.length > 0 && (
          <Toolbar 
            sx={{ 
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'rgba(25, 118, 210, 0.1)',
              color: 'primary.main', 
              borderRadius: 2, 
              mb: 3,
              minHeight: '56px !important',
              border: '2px solid',
              borderColor: 'primary.main'
            }}
          >
            <Typography sx={{ flex: 1, fontWeight: 600 }}>
              {selectedDocs.length} document(s) selected
            </Typography>
            <Button
              variant="contained"
              startIcon={<CloudDownload />}
              onClick={handleDownloadAll}
              sx={{ 
                mr: 1,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Download Selected
            </Button>
            <Button
              variant="outlined"
              startIcon={<Delete />}
              onClick={handleBulkDelete}
              color="error"
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                borderWidth: 2,
                '&:hover': { borderWidth: 2 }
              }}
            >
              Delete Selected
            </Button>
          </Toolbar>
        )}
        
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Box 
              sx={{ 
                p: 1, 
                borderRadius: 1.5,
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'rgba(25, 118, 210, 0.1)'
              }}
            >
              <FilterList sx={{ fontSize: 24, color: 'primary.main' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Search & Filters</Typography>
              <Typography variant="caption" color="text.secondary">Find documents quickly</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr' }, gap: 2 }}>
            <TextField
              placeholder="Search documents by name or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'primary.main' }} />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50',
                  '&:hover': {
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : 'grey.100'
                  }
                }
              }}
            />
            <FormControl size="small">
              <InputLabel>Document Type</InputLabel>
              <Select
                value={filterType}
                label="Document Type"
                onChange={(e) => setFilterType(e.target.value)}
                sx={{
                  borderRadius: 2,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50'
                }}
              >
                {documentTypes.map(type => (
                  <MenuItem key={type} value={type}>
                    {type === 'all' ? 'All Types' : type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel>Expiry Status</InputLabel>
              <Select
                value={expiryFilter}
                label="Expiry Status"
                onChange={(e) => setExpiryFilter(e.target.value)}
                sx={{
                  borderRadius: 2,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50'
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="expiring">Expiring Soon</MenuItem>
                <MenuItem value="expired">Expired</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                label="Sort By"
                onChange={(e) => setSortBy(e.target.value)}
                sx={{
                  borderRadius: 2,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'grey.50'
                }}
              >
                <MenuItem value="recent">Most Recent</MenuItem>
                <MenuItem value="name">Name (A-Z)</MenuItem>
                <MenuItem value="size">File Size</MenuItem>
                <MenuItem value="type">Document Type</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Stack>
      </Paper>

      {/* Document Actions */}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
        {selectedDocs.length === 0 && (
          <Button
            size="small"
            startIcon={<GetApp />}
            onClick={handleDownloadAll}
            variant="outlined"
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              borderWidth: 2,
              '&:hover': { borderWidth: 2 }
            }}
          >
            Download All ({filteredDocuments.length})
          </Button>
        )}
      </Box>

      {/* DOCUMENT TABLE/GRID */}
      {filteredDocuments.length === 0 ? (
        <EmptyState
          title="No Documents Found"
          message={searchQuery || filterType !== 'all' ? 'Try adjusting your filters' : 'Upload your first document to get started'}
        />
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '16px', width: '50px' }}>
                    <Checkbox
                      checked={selectedDocs.length === filteredDocuments.length && filteredDocuments.length > 0}
                      indeterminate={selectedDocs.length > 0 && selectedDocs.length < filteredDocuments.length}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600 }}>Document Name</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600 }}>Type</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600 }}>Size</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600 }}>Uploaded</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600 }}>Last Modified</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '16px', textAlign: 'center', fontWeight: 600 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.map((doc) => {
                  const expiryStatus = getExpiryStatus(doc);
                  const isRejected = doc.verificationStatus === 'Rejected';
                  
                  return (
                    <tr 
                      key={doc.id} 
                      style={{ 
                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                        transition: 'background-color 0.2s',
                        backgroundColor: selectedDocs.includes(doc.id) ? 'rgba(25, 118, 210, 0.08)' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        if (!selectedDocs.includes(doc.id)) {
                          e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!selectedDocs.includes(doc.id)) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      <td style={{ padding: '16px' }}>
                        <Checkbox
                          checked={selectedDocs.includes(doc.id)}
                          onChange={() => handleSelectDoc(doc.id)}
                        />
                      </td>
                      <td style={{ padding: '16px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {doc.type?.includes('pdf') ? (
                            <Box sx={{ color: 'error.main' }}>📄</Box>
                          ) : doc.type?.includes('image') ? (
                            <Box sx={{ color: 'info.main' }}>🖼️</Box>
                          ) : (
                            <Box sx={{ color: 'text.secondary' }}>📎</Box>
                          )}
                          <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                            {doc.name}
                          </Typography>
                          {expiryStatus && expiryStatus.status !== 'valid' && (
                            <Tooltip title={`${expiryStatus.status === 'expired' ? 'Expired' : 'Expires in'} ${expiryStatus.days} days`}>
                              <Warning color={expiryStatus.color} sx={{ fontSize: 18 }} />
                            </Tooltip>
                          )}
                        </Box>
                      </td>
                      <td style={{ padding: '16px' }}>
                        {doc.documentType && (
                          <Chip label={doc.documentType} size="small" color="primary" variant="outlined" />
                        )}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <Typography variant="body2" color="text.secondary">
                          {formatFileSize(doc.size)}
                        </Typography>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <Typography variant="body2" color="text.secondary">
                          {new Date(doc.uploadedAt).toLocaleDateString()}
                        </Typography>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <Typography variant="body2" color="text.secondary">
                          {doc.updatedAt ? new Date(doc.updatedAt).toLocaleDateString() : '-'}
                        </Typography>
                      </td>
                      <td style={{ padding: '16px' }}>
                        {isRejected && doc.rejectionReason ? (
                          <Tooltip title={`Rejection Reason: ${doc.rejectionReason}`} arrow>
                            <Box component="span" sx={{ cursor: 'help' }}>
                              {getStatusBadge(doc.verificationStatus)}
                            </Box>
                          </Tooltip>
                        ) : (
                          getStatusBadge(doc.verificationStatus)
                        )}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'nowrap', alignItems: 'center' }}>
                          <Tooltip title="View">
                            <IconButton 
                              size="small" 
                              onClick={() => setPreviewDocument(doc)}
                            >
                              👁️
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Download">
                            <IconButton 
                              size="small" 
                              onClick={() => handleDownload(doc)}
                            >
                              ⬇️
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Share">
                            <IconButton 
                              size="small" 
                              onClick={() => handleGenerateShareLink(doc)}
                            >
                              <Share sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Version History">
                            <IconButton 
                              size="small" 
                              onClick={() => setVersionHistoryDoc(doc)}
                            >
                              <History sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                          {isRejected && (
                            <Tooltip title="Re-upload">
                              <IconButton 
                                size="small" 
                                color="primary"
                                onClick={() => {
                                  setUploadDialogOpen(true);
                                }}
                              >
                                <UploadIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Delete">
                            <IconButton 
                              size="small" 
                              color="error"
                              onClick={() => deleteMutation.mutate(doc.id)}
                            >
                              🗑️
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Box>
        </Paper>
      ) : (
        /* GRID/LIST VIEW */
        <Grid container spacing={3}>
          {filteredDocuments.map((doc) => (
            <Grid 
              size={{ 
                xs: 12, 
                sm: viewMode === 'grid' ? 6 : 12, 
                lg: viewMode === 'grid' ? 4 : 12 
              }} 
              key={doc.id}
              draggable={viewMode === 'grid'}
              onDragStart={(e) => handleDragStart(e, doc)}
              onDragOver={(e) => handleDragOver(e, doc)}
              onDragEnd={handleDragEnd}
              onDrop={(e) => handleDrop(e, doc)}
              sx={{
                cursor: viewMode === 'grid' ? 'move' : 'default',
                opacity: draggedDoc?.id === doc.id ? 0.5 : 1,
                transform: dragOverDoc?.id === doc.id ? 'scale(1.02)' : 'scale(1)',
                transition: 'all 0.2s ease',
                border: dragOverDoc?.id === doc.id ? '2px dashed' : 'none',
                borderColor: 'primary.main',
                borderRadius: 1,
                p: dragOverDoc?.id === doc.id ? 0.5 : 0
              }}
            >
              <DocumentCard
                document={doc}
                onView={(doc) => setPreviewDocument(doc)}
                onDownload={handleDownload}
                onDelete={deleteMutation.mutate}
                viewMode={viewMode}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* DIALOGS */}
      <DocumentUpload
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        onUpload={uploadMutation.mutate}
        isLoading={uploadMutation.isPending}
        existingDocuments={documents}
      />

      <DocumentPreview
        open={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        document={previewDocument}
      />

      {/* SHARE LINK DIALOG */}
      <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)} maxWidth="sm" fullWidth disableEnforceFocus>
        <DialogTitle>Share Document</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {shareDocument?.name}
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            Anyone with this link can view and download this document
          </Alert>
          <TextField
            fullWidth
            value={generatedShareLink}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleCopyShareLink} edge="end">
                    📋
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareDialogOpen(false)}>Close</Button>
          <Button onClick={handleCopyShareLink} variant="contained">
            Copy Link
          </Button>
        </DialogActions>
      </Dialog>

      {/* TEMPLATE DIALOG */}
      <Dialog open={templateDialogOpen} onClose={() => setTemplateDialogOpen(false)} maxWidth="md" fullWidth disableEnforceFocus>
        <DialogTitle>Document Templates</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Download professional templates to help you create your documents
          </Typography>
          <Grid container spacing={2}>
            {documentTemplates.map((template) => (
              <Grid size={{ xs: 12, sm: 6 }} key={template.name}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Box sx={{ fontSize: 24 }}>📝</Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {template.name}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {template.description}
                    </Typography>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudDownload />}
                      onClick={() => {
                        handleDownloadTemplate(template);
                        setTemplateDialogOpen(false);
                      }}
                    >
                      Download Template
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTemplateDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* VERSION HISTORY DIALOG */}
      <Dialog 
        open={!!versionHistoryDoc} 
        onClose={() => setVersionHistoryDoc(null)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>Version History - {versionHistoryDoc?.name}</DialogTitle>
        <DialogContent>
          {versionHistoryLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <Loading />
            </Box>
          ) : versionHistory.length > 0 ? (
            <List>
              {versionHistory.map((version, index) => (
                <React.Fragment key={version.id}>
                  <ListItem
                    secondaryAction={
                      index !== 0 && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => restoreVersionMutation.mutate({ 
                            docId: versionHistoryDoc.id, 
                            versionId: version.id 
                          })}
                        >
                          Restore
                        </Button>
                      )
                    }
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1">
                            Version {versionHistory.length - index}
                          </Typography>
                          {index === 0 && (
                            <Chip label="Current" size="small" color="primary" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box component="span">
                          <Typography variant="body2" component="span">
                            Uploaded: {new Date(version.uploadedAt).toLocaleString()}
                          </Typography>
                          <br />
                          <Typography variant="body2" component="span" color="text.secondary">
                            Size: {formatFileSize(version.size)} • Type: {version.type}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < versionHistory.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          ) : (
            <Alert severity="info">
              No version history available. Versions are created when you replace documents.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVersionHistoryDoc(null)}>Close</Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Box>
  );
};

export default DocumentLibrary;
