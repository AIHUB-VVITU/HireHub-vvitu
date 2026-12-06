import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Stack,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  Divider,
  useTheme
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  Business as BusinessIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  AccessTime as AccessTimeIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { getPendingApprovals, getApprovedDrives, getRejectedDrives, approveDrive, rejectDrive } from '../../services/directorDashboardService';
import {
  pageBackgroundStyle,
  pageShellSx,
  heroSectionStyle,
  elevatedSurfaceStyle,
} from '../../theme/designSystem';

const PendingApprovals = () => {
  const theme = useTheme();
  const [pendingDrives, setPendingDrives] = useState([]);
  const [approvedDrives, setApprovedDrives] = useState([]);
  const [rejectedDrives, setRejectedDrives] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const tableSurfaceSx = {
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 2,
    overflow: 'hidden',
    '& .MuiTableHead-root .MuiTableCell-root': {
      bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(18, 38, 72, 0.04)',
      fontWeight: 800,
      color: 'text.primary',
    },
    '& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)': {
      bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(18, 38, 72, 0.02)',
    },
    '& .MuiTableBody-root .MuiTableRow-root:hover': {
      bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.08)' : 'rgba(18, 38, 72, 0.04)',
    },
  };

  useEffect(() => {
    fetchDriveData();
  }, []);

  const fetchDriveData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
        getPendingApprovals(),
        getApprovedDrives(),
        getRejectedDrives(),
      ]);

      const pending = pendingRes?.data?.pendingApprovals || [];
      const approved = approvedRes?.data?.notifications || [];
      const rejected = rejectedRes?.data?.notifications || [];

      setPendingDrives(pending);
      setApprovedDrives(approved);
      setRejectedDrives(rejected);

      setStats({
        pending: pending.length,
        approved: approved.length,
        rejected: rejected.length,
      });
    } catch (err) {
      console.error('Error fetching drives:', err);
      setError(err.message || 'Failed to load drives');
      toast.error('Failed to load drives');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveClick = (drive) => {
    setSelectedDrive(drive);
    setApproveDialogOpen(true);
  };

  const handleViewDetails = (drive) => {
    setSelectedDrive(drive);
    setDetailsDialogOpen(true);
  };

  const handleDetailsClose = () => {
    setDetailsDialogOpen(false);
  };

  const handleApproveConfirm = async () => {
    setActionLoading(true);
    try {
      await approveDrive(selectedDrive.id);
      toast.success(`Drive approved: ${selectedDrive.company} - ${selectedDrive.jobRole}`);
      fetchDriveData();
      setApproveDialogOpen(false);
      setSelectedDrive(null);
    } catch (err) {
      toast.error(`Failed to approve: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveCancel = () => {
    setApproveDialogOpen(false);
    setSelectedDrive(null);
  };

  const handleRejectClick = (drive) => {
    setSelectedDrive(drive);
    setRejectionReason('');
    setRejectDialogOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setActionLoading(true);
    try {
      await rejectDrive(selectedDrive.id, rejectionReason);
      toast.success(`Drive rejected: ${selectedDrive.company} - ${selectedDrive.jobRole}`);
      fetchDriveData();
      setRejectDialogOpen(false);
      setSelectedDrive(null);
      setRejectionReason('');
    } catch (err) {
      toast.error(`Failed to reject: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectCancel = () => {
    setRejectDialogOpen(false);
    setSelectedDrive(null);
    setRejectionReason('');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRequestType = (value) => {
    const raw = String(value || 'create').trim().toLowerCase();
    if (raw === 'director_create') return 'Director create';
    if (raw === 'create') return 'Create';
    if (raw === 'update') return 'Edit';
    if (raw === 'close') return 'Close';
    return raw.replace(/_/g, ' ');
  };

  const fieldLabels = {
    company: 'Company',
    jobRole: 'Job Role',
    jobDescription: 'Job Description',
    jobType: 'Job Type',
    location: 'Location',
    salaryLpa: 'Salary (LPA)',
    applicationDeadline: 'Application Deadline',
    status: 'Status',
    requiredSkills: 'Required Skills',
    benefits: 'Benefits',
    eligibilityCriteria: 'Eligibility Criteria',
    requiredDocuments: 'Required Documents',
    selectionProcess: 'Selection Process',
    contactName: 'Contact Name',
    contactDesignation: 'Contact Designation',
    contactEmail: 'Contact Email',
    contactPhone: 'Contact Phone',
    contactOfficeHours: 'Contact Office Hours'
  };

  const formatValue = (value, key = '') => {
    if (value === null || value === undefined) return 'N/A';
    if (key === 'applicationDeadline') return formatDate(value);
    if (Array.isArray(value)) return value.length ? value.join(', ') : 'N/A';
    if (typeof value === 'object') {
      const entries = Object.entries(value);
      if (!entries.length) return 'N/A';
      return entries.map(([k, v]) => `${k}: ${v}`).join(', ');
    }
    const normalized = String(value).trim();
    return normalized || 'N/A';
  };

  const getComparisonRows = (drive) => {
    const request = drive?.approvalRequest || {};
    const before = request.beforeSnapshot || null;
    const after = request.afterSnapshot || null;

    if (!before && !after) {
      return [];
    }

    const fields = Array.from(new Set([
      ...Object.keys(before || {}),
      ...Object.keys(after || {})
    ]));

    const changed = new Set((request.changedFields || []).map((item) => item.field));

    return fields
      .sort((a, b) => (fieldLabels[a] || a).localeCompare(fieldLabels[b] || b))
      .map((field) => ({
        field,
        label: fieldLabels[field] || field,
        previousValue: before ? before[field] : null,
        newValue: after ? after[field] : null,
        changed: changed.has(field)
      }));
  };

  if (isLoading) {
    return (
      <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, py: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
            <CircularProgress size={60} />
          </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, py: 4 }}>
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3 }}>
            <Alert severity="error" action={
              <Button color="inherit" size="small" onClick={fetchDriveData}>
                Retry
              </Button>
            }>
              {error}
            </Alert>
          </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, py: 4 }}>
      {/* Gradient Hero Section */}
      <Box
        sx={{
          ...heroSectionStyle(theme),
          position: 'relative',
          '&::before': {
            ...heroSectionStyle(theme)['&::before'],
            background: theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at top right, rgba(96, 165, 250, 0.12) 0%, transparent 60%)'
              : 'radial-gradient(circle at top right, rgba(255, 255, 255, 0.12) 0%, transparent 60%)',
          }
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 1.75, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: theme => theme.palette.mode === 'dark'
                ? 'rgba(27, 54, 93, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: theme => theme.palette.mode === 'dark'
                ? '2px solid rgba(27, 54, 93, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            }}
          >
            <ScheduleIcon sx={{ fontSize: 34, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', mb: 0.25, fontSize: { xs: '1.5rem', sm: '1.9rem' } }}>
              Drive Approvals
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 1, maxWidth: 880 }}>
              <AccessTimeIcon sx={{ fontSize: 18 }} />
              Review, approve, and manage placement drives
            </Typography>
            <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Pending: ${pendingDrives.length}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Approved: ${stats.approved}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Rejected: ${stats.rejected}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Tabs */}
      <Paper sx={{ ...elevatedSurfaceStyle(theme), mb: 2, borderRadius: 2 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} variant="fullWidth" textColor="primary" indicatorColor="primary">
          <Tab label="Pending" sx={{ textTransform: 'none', fontWeight: 700 }} />
          <Tab label="Approved" sx={{ textTransform: 'none', fontWeight: 700 }} />
          <Tab label="Rejected" sx={{ textTransform: 'none', fontWeight: 700 }} />
        </Tabs>
      </Paper>

      {/* Pending Approvals Table */}
      <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3 }}>
        {activeTab === 0 && (
          <>
            <Typography variant="h6" sx={{ mb: 2.5, fontWeight: 800 }}>
              Drives Awaiting Approval
            </Typography>

            {pendingDrives.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <ApproveIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No pending approvals
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  All drive concepts have been reviewed
                </Typography>
              </Box>
            ) : (
              <TableContainer sx={tableSurfaceSx}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell><strong>Role</strong></TableCell>
                      <TableCell><strong>Created By</strong></TableCell>
                      <TableCell><strong>Submitted On</strong></TableCell>
                      <TableCell><strong>Deadline</strong></TableCell>
                      <TableCell align="center"><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingDrives.map((drive) => (
                      <TableRow key={drive.id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <BusinessIcon color="primary" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {drive.company}
                            </Typography>
                            {String(drive.applyType || '').toUpperCase() === 'EXTERNAL' && (
                              <Chip size="small" label="External" sx={{ height: 20, bgcolor: '#F5C542', color: '#111111', fontWeight: 700, border: 'none', '& .MuiChip-label': { px: 0.85, color: '#111111', fontWeight: 700 } }} />
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>{drive.jobRole}</TableCell>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <PersonIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2">{drive.cdcMember || 'N/A'}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(drive.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(drive.applicationDeadline)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
                            <Tooltip title="View Details">
                              <Button
                                color="primary"
                                onClick={() => handleViewDetails(drive)}
                                disabled={actionLoading}
                                size="small"
                                variant="outlined"
                                startIcon={<ViewIcon />}
                              >
                                View
                              </Button>
                            </Tooltip>
                            <Tooltip title="Review and decide">
                              <Button
                                color="inherit"
                                onClick={() => handleViewDetails(drive)}
                                disabled={actionLoading}
                                size="small"
                                variant="outlined"
                                startIcon={<ScheduleIcon />}
                              >
                                Review
                              </Button>
                            </Tooltip>
                            <Tooltip title="Approve Drive">
                              <Button
                                color="success"
                                onClick={() => handleApproveClick(drive)}
                                disabled={actionLoading}
                                size="small"
                                variant="contained"
                                startIcon={<ApproveIcon />}
                              >
                                Approve
                              </Button>
                            </Tooltip>
                            <Tooltip title="Reject Drive">
                              <Button
                                color="error"
                                onClick={() => handleRejectClick(drive)}
                                disabled={actionLoading}
                                size="small"
                                variant="outlined"
                                startIcon={<RejectIcon />}
                              >
                                Reject
                              </Button>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}

        {activeTab === 1 && (
          <>
            <Typography variant="h6" sx={{ mb: 2.5, fontWeight: 800 }}>
              Approved Decisions (all versions)
            </Typography>

            {approvedDrives.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <ApproveIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No approved decisions yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Every approve action will be listed here with before/after content
                </Typography>
              </Box>
            ) : (
              <TableContainer sx={tableSurfaceSx}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell><strong>Role</strong></TableCell>
                      <TableCell><strong>Request</strong></TableCell>
                      <TableCell><strong>Submitted By</strong></TableCell>
                      <TableCell><strong>Decided On</strong></TableCell>
                      <TableCell><strong>By</strong></TableCell>
                      <TableCell align="right"><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {approvedDrives.map((drive) => (
                      <TableRow key={drive.id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <BusinessIcon color="success" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {drive.company}
                            </Typography>
                            {String(drive.applyType || '').toUpperCase() === 'EXTERNAL' && (
                              <Chip size="small" label="External" sx={{ height: 20, bgcolor: '#F5C542', color: '#111111', fontWeight: 700, border: 'none', '& .MuiChip-label': { px: 0.85, color: '#111111', fontWeight: 700 } }} />
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>{drive.jobRole}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={formatRequestType(drive.approvalRequest?.requestType)}
                            color="info"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{drive.cdcMember || drive.approvalRequest?.submittedBy || 'N/A'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(drive.decidedAt || drive.updatedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {drive.decidedBy || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ViewIcon />}
                            onClick={() => handleViewDetails(drive)}
                          >
                            Before / After
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}

        {activeTab === 2 && (
          <>
            <Typography variant="h6" sx={{ mb: 2.5, fontWeight: 800 }}>
              Rejected Decisions (all versions)
            </Typography>

            {rejectedDrives.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <RejectIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No rejected decisions yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Every reject action will be listed here with before/after content
                </Typography>
              </Box>
            ) : (
              <TableContainer sx={tableSurfaceSx}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell><strong>Role</strong></TableCell>
                      <TableCell><strong>Request</strong></TableCell>
                      <TableCell><strong>Reason</strong></TableCell>
                      <TableCell><strong>Decided On</strong></TableCell>
                      <TableCell><strong>By</strong></TableCell>
                      <TableCell align="right"><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rejectedDrives.map((drive) => (
                      <TableRow key={drive.id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <BusinessIcon color="error" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {drive.company}
                            </Typography>
                            {String(drive.applyType || '').toUpperCase() === 'EXTERNAL' && (
                              <Chip size="small" label="External" sx={{ height: 20, bgcolor: '#F5C542', color: '#111111', fontWeight: 700, border: 'none', '& .MuiChip-label': { px: 0.85, color: '#111111', fontWeight: 700 } }} />
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>{drive.jobRole}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={formatRequestType(drive.approvalRequest?.requestType)}
                            color="warning"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Tooltip title={drive.decisionReason || drive.rejectionReason || ''} arrow>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 180 }}>
                              {drive.decisionReason || drive.rejectionReason || '—'}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(drive.decidedAt || drive.updatedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {drive.decidedBy || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ViewIcon />}
                            onClick={() => handleViewDetails(drive)}
                          >
                            Before / After
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </Paper>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={handleRejectCancel} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Drive Concept</DialogTitle>
        <DialogContent>
          {selectedDrive && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                You are rejecting:
              </Typography>
              <Typography variant="h6" gutterBottom>
                {selectedDrive.company} - {selectedDrive.jobRole}
              </Typography>
            </Box>
          )}
          <TextField
            autoFocus
            label="Rejection Reason"
            multiline
            rows={4}
            fullWidth
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Please explain why this drive concept is being rejected..."
            required
            helperText="This reason will be sent to the CDC member who created this drive"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleRejectCancel} disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleRejectConfirm}
            variant="contained"
            color="error"
            disabled={actionLoading || !rejectionReason.trim()}
          >
            {actionLoading ? 'Rejecting...' : 'Reject Drive'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onClose={handleApproveCancel} maxWidth="sm" fullWidth>
        <DialogTitle>Approve Drive Concept</DialogTitle>
        <DialogContent>
          {selectedDrive && (
            <Box sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Are you sure you want to approve this drive?
              </Typography>
              <Box sx={{ mt: 2, p: 2, bgcolor: 'success.light', borderRadius: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.dark' }} gutterBottom>
                  Company: {selectedDrive.company}
                </Typography>
                <Typography variant="body2" sx={{ color: 'success.dark' }}>
                  Role: {selectedDrive.jobRole}
                </Typography>
                {String(selectedDrive.applyType || '').toUpperCase() === 'EXTERNAL' && (
                  <>
                    <Chip size="small" label="External apply" sx={{ mt: 1, height: 20, bgcolor: '#F5C542', color: '#111111', fontWeight: 700, border: 'none', '& .MuiChip-label': { px: 0.85, color: '#111111', fontWeight: 700 } }} />
                    {selectedDrive.externalApplyUrl ? (
                      <Typography variant="caption" display="block" sx={{ mt: 1, color: 'success.dark' }}>
                        URL: {selectedDrive.externalApplyUrl}
                      </Typography>
                    ) : null}
                    {selectedDrive.externalInstructions ? (
                      <Typography variant="caption" display="block" sx={{ mt: 0.5, color: 'success.dark', whiteSpace: 'pre-wrap' }}>
                        {selectedDrive.externalInstructions}
                      </Typography>
                    ) : null}
                  </>
                )}
              </Box>
              <Alert severity="info" sx={{ mt: 2 }}>
                Once approved, this drive will become active and visible to all eligible students.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleApproveCancel} disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleApproveConfirm}
            variant="contained"
            color="success"
            disabled={actionLoading}
            startIcon={<ApproveIcon />}
          >
            {actionLoading ? 'Approving...' : 'Approve Drive'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={detailsDialogOpen} onClose={handleDetailsClose} maxWidth="lg" fullWidth>
        <DialogTitle>
          {selectedDrive?.decisionAction === 'reject'
            ? 'Rejected Decision — Before / After'
            : selectedDrive?.decisionAction === 'approve'
              ? 'Approved Decision — Before / After'
              : 'Drive Approval Details'}
        </DialogTitle>
        <DialogContent>
          {selectedDrive && (
            <Box sx={{ pt: 1 }}>
              <Stack spacing={1.5} sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {selectedDrive.company} - {selectedDrive.jobRole}
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  <Chip
                    size="small"
                    color="info"
                    label={`Request: ${formatRequestType(selectedDrive.approvalRequest?.requestType || selectedDrive.pendingAction)}`}
                  />
                  <Chip
                    size="small"
                    color="default"
                    label={`Submitted by: ${selectedDrive.approvalRequest?.submittedBy || selectedDrive.cdcMember || 'N/A'}`}
                  />
                  <Chip
                    size="small"
                    color="warning"
                    label={`Submitted on: ${formatDate(selectedDrive.approvalRequest?.submittedAt || selectedDrive.createdAt)}`}
                  />
                  {selectedDrive.decidedAt ? (
                    <Chip
                      size="small"
                      color="default"
                      label={`Decided on: ${formatDate(selectedDrive.decidedAt)}`}
                    />
                  ) : null}
                  {selectedDrive.decisionReason || selectedDrive.rejectionReason ? (
                    <Chip
                      size="small"
                      color="error"
                      label={`Reason: ${selectedDrive.decisionReason || selectedDrive.rejectionReason}`}
                    />
                  ) : null}
                  <Chip
                    size="small"
                    color="success"
                    label={`Changes: ${selectedDrive.approvalRequest?.changedFieldCount ?? getComparisonRows(selectedDrive).filter((row) => row.changed).length}`}
                  />
                </Stack>
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {getComparisonRows(selectedDrive).length === 0 ? (
                <Alert severity="info">No structured comparison data found for this request.</Alert>
              ) : (
                <TableContainer sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ width: '26%' }}><strong>Field</strong></TableCell>
                        <TableCell sx={{ width: '34%' }}><strong>Existing</strong></TableCell>
                        <TableCell sx={{ width: '34%' }}><strong>Proposed</strong></TableCell>
                        <TableCell sx={{ width: '6%' }}><strong>Diff</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {getComparisonRows(selectedDrive).map((row) => (
                        <TableRow
                          key={row.field}
                          sx={{
                            bgcolor: row.changed ? 'warning.50' : 'transparent'
                          }}
                        >
                          <TableCell sx={{ fontWeight: 600 }}>{row.label}</TableCell>
                          <TableCell sx={{ color: row.changed ? 'text.secondary' : 'text.primary' }}>
                            {formatValue(row.previousValue, row.field)}
                          </TableCell>
                          <TableCell sx={{ color: row.changed ? 'primary.main' : 'text.primary', fontWeight: row.changed ? 600 : 400 }}>
                            {formatValue(row.newValue, row.field)}
                          </TableCell>
                          <TableCell>
                            {row.changed ? <Chip label="Changed" size="small" color="warning" variant="filled" /> : '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDetailsClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PendingApprovals;
