import { useState, useEffect } from 'react';
import {
  Box,
  Container,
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
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab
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

const PendingApprovals = () => {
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

  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0
  });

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
        getRejectedDrives()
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
        rejected: rejected.length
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
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4 }}>
          <Alert severity="error" action={
            <Button color="inherit" size="small" onClick={fetchPendingApprovals}>
              Retry
            </Button>
          }>
            {error}
          </Alert>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      {/* Gradient Hero Section */}
      <Box
        sx={{
          background: theme => theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(27, 54, 93, 0.15) 0%, rgba(44, 74, 124, 0.15) 100%)'
            : 'linear-gradient(135deg, #1B365D 0%, #2C4A7C 100%)',
          borderRadius: 3,
          p: 4,
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: theme => theme.palette.mode === 'dark'
            ? '0 8px 32px rgba(0, 0, 0, 0.4)'
            : '0 8px 32px rgba(27, 54, 93, 0.4)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at top right, rgba(255, 255, 255, 0.1) 0%, transparent 60%)',
            pointerEvents: 'none',
          }
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 80,
              height: 80,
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
            <ScheduleIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              Drive Approvals
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTimeIcon sx={{ fontSize: 18 }} />
              Review, approve, and manage placement drives
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #1B365D 0%, #2C4A7C 100%)', color: 'white', cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }} onClick={() => setActiveTab(0)}>
            <CardContent>
              <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>Pending Approvals</Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>{stats.pending}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #2d5a2d 0%, #3d7a3d 100%)', color: 'white', cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }} onClick={() => setActiveTab(1)}>
            <CardContent>
              <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>Approved Drives</Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>{stats.approved}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #5a2d2d 0%, #7a3d3d 100%)', color: 'white', cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }} onClick={() => setActiveTab(2)}>
            <CardContent>
              <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>Rejected Drives</Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>{stats.rejected}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 3, borderRadius: 2 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} variant="fullWidth">
          <Tab label={`Pending (${stats.pending})`} />
          <Tab label={`Approved (${stats.approved})`} />
          <Tab label={`Rejected (${stats.rejected})`} />
        </Tabs>
      </Paper>

      {/* Pending Approvals Table */}
      <Paper sx={{ p: 3 }}>
        {activeTab === 0 && (
          <>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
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
              <TableContainer>
                <Table>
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
                          <Stack direction="row" spacing={1} justifyContent="center">
                            <Tooltip title="Approve Drive">
                              <IconButton
                                color="success"
                                onClick={() => handleApproveClick(drive)}
                                disabled={actionLoading}
                                size="small"
                              >
                                <ApproveIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject Drive">
                              <IconButton
                                color="error"
                                onClick={() => handleRejectClick(drive)}
                                disabled={actionLoading}
                                size="small"
                              >
                                <RejectIcon />
                              </IconButton>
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
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Previously Approved Drives
            </Typography>

            {approvedDrives.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <ApproveIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No approved drives yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Drives approved will appear here
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell><strong>Role</strong></TableCell>
                      <TableCell><strong>Created By</strong></TableCell>
                      <TableCell><strong>Submitted On</strong></TableCell>
                      <TableCell><strong>Deadline</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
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
                        <TableCell>
                          <Chip label="Active" color="success" size="small" variant="filled" />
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
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Rejected Drives
            </Typography>

            {rejectedDrives.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <RejectIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No rejected drives
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Rejected drives will appear here
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell><strong>Role</strong></TableCell>
                      <TableCell><strong>Created By</strong></TableCell>
                      <TableCell><strong>Submitted On</strong></TableCell>
                      <TableCell><strong>Deadline</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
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
                        <TableCell>
                          <Chip label="Rejected" color="error" size="small" variant="filled" />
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
    </Container>
  );
};

export default PendingApprovals;
