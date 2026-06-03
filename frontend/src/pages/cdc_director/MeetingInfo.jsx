import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Tabs,
  Tab,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import GroupsIcon from '@mui/icons-material/Groups';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VideocamIcon from '@mui/icons-material/Videocam';
import CloseIcon from '@mui/icons-material/Close';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import DescriptionIcon from '@mui/icons-material/Description';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import VerifiedIcon from '@mui/icons-material/Verified';
import VisibilityIcon from '@mui/icons-material/Visibility';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { pageBackgroundStyle, elevatedSurfaceStyle, heroSectionStyle } from '../../theme/designSystem';
import { approveMeeting, getApprovedMeetings, getPendingMeetings, getRejectedMeetings, rejectMeeting } from '../../services/meetingService';
import { notificationService } from '../../services/notificationService';

const normalizeMeeting = (meeting) => meeting || {};

const extractMeetings = (response) => response?.data?.meetings || response?.data?.pendingApprovals || response?.meetings || response || [];

const formatDate = (value) => {
  if (!value) return 'N/A';
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return value;
  }
};

const formatTime = (value) => value || 'N/A';

const getStatusMeta = (value) => {
  const normalized = String(value || '').toLowerCase();
  if (normalized === 'pending approval' || normalized === 'pending') {
    return { color: 'warning', icon: <PendingActionsIcon sx={{ fontSize: 16 }} />, label: 'Pending Approval' };
  }
  if (normalized === 'approved') {
    return { color: 'success', icon: <VerifiedIcon sx={{ fontSize: 16 }} />, label: 'Approved' };
  }
  if (normalized === 'rejected') {
    return { color: 'error', icon: <CancelIcon sx={{ fontSize: 16 }} />, label: 'Rejected' };
  }
  return { color: 'default', icon: <PendingActionsIcon sx={{ fontSize: 16 }} />, label: value || 'Unknown' };
};

const snapshotEntries = (snapshot) => {
  const source = snapshot || {};
  return [
    ['Title', source.title],
    ['Date', source.date],
    ['Time', source.time],
    ['Platform', source.platform],
    ['Meeting Link', source.meetingLink],
    ['Meeting ID', source.meetingId],
    ['Passcode', source.passcode],
    ['Instructions', source.instructions],
    ['Important Note', source.importantNote],
    ['Contact', source.contact],
    ['Visibility', source.visibilityScope],
    ['Branches', Array.isArray(source.eligibleBranches) ? source.eligibleBranches.join(', ') : source.eligibleBranches],
    ['Years', Array.isArray(source.eligibleYears) ? source.eligibleYears.join(', ') : source.eligibleYears],
    ['Minimum CGPA', source.minimumCgpa],
    ['Allowed Backlogs', source.allowedBacklogs],
  ].filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '');
};

const getProcessMeta = (meeting) => {
  const normalized = String(meeting?.status || '').toLowerCase();
  if (normalized === 'approved') {
    return {
      label: 'Approved by',
      actor: meeting.approvedBy || 'CDC director',
      timestamp: formatDate(meeting.approvedAt),
    };
  }
  if (normalized === 'rejected') {
    return {
      label: 'Rejected by',
      actor: meeting.rejectedBy || 'CDC director',
      timestamp: formatDate(meeting.rejectedAt),
    };
  }
  return {
    label: 'Submitted by',
    actor: meeting.approvalRequest?.submittedBy || meeting.createdBy || meeting.updatedBy || 'CDC member',
    timestamp: formatDate(meeting.approvalRequest?.submittedAt || meeting.updatedAt || meeting.createdAt),
  };
};

const MeetingInfo = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [pendingMeetings, setPendingMeetings] = useState([]);
  const [approvedMeetings, setApprovedMeetings] = useState([]);
  const [rejectedMeetings, setRejectedMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const allMeetings = useMemo(
    () => [...pendingMeetings, ...approvedMeetings, ...rejectedMeetings],
    [pendingMeetings, approvedMeetings, rejectedMeetings]
  );

  const selectedMeeting = useMemo(
    () => allMeetings.find((meeting) => (meeting.id || meeting._id) === selectedId) || null,
    [allMeetings, selectedId]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
        getPendingMeetings(),
        getApprovedMeetings(),
        getRejectedMeetings(),
      ]);

      const pending = Array.isArray(extractMeetings(pendingRes)) ? extractMeetings(pendingRes).map(normalizeMeeting) : [];
      const approved = Array.isArray(extractMeetings(approvedRes)) ? extractMeetings(approvedRes).map(normalizeMeeting) : [];
      const rejected = Array.isArray(extractMeetings(rejectedRes)) ? extractMeetings(rejectedRes).map(normalizeMeeting) : [];

      setPendingMeetings(pending);
      setApprovedMeetings(approved);
      setRejectedMeetings(rejected);
      setSelectedId((current) => current || (pending[0]?.id || pending[0]?._id || approved[0]?.id || approved[0]?._id || rejected[0]?.id || rejected[0]?._id || null));
    } catch (err) {
      console.error('Failed to load meeting approvals', err);
      toast.error('Failed to load meeting approvals');
      setError(err.message || 'Failed to load meeting approvals');
      setPendingMeetings([]);
      setApprovedMeetings([]);
      setRejectedMeetings([]);
      setSelectedId(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const clearViewedNotifications = async () => {
      try {
        await notificationService.markAllAsRead();
        queryClient.invalidateQueries(['notifications']);
        queryClient.invalidateQueries(['unreadCount']);
        queryClient.invalidateQueries(['sidebar-badges']);
      } catch (err) {
        console.error('Failed to clear director notification badge', err);
      }
    };

    clearViewedNotifications();
  }, [queryClient]);

  const stats = useMemo(
    () => ({
      pending: pendingMeetings.length,
      approved: approvedMeetings.length,
      rejected: rejectedMeetings.length,
    }),
    [pendingMeetings, approvedMeetings, rejectedMeetings]
  );

  const sections = useMemo(() => ([
    {
      key: 'pending',
      label: 'Pending',
      title: 'Pending List',
      icon: <PendingActionsIcon />,
      accent: 'warning.main',
      count: stats.pending,
      items: pendingMeetings,
      emptyLabel: 'No meetings waiting for approval',
      actionLabel: 'Review',
      actionVariant: 'contained',
      emptyIcon: <PendingActionsIcon sx={{ fontSize: 44, color: 'text.disabled' }} />,
    },
    {
      key: 'approved',
      label: 'Approved',
      title: 'Approved List',
      icon: <VerifiedIcon />,
      accent: 'success.main',
      count: stats.approved,
      items: approvedMeetings,
      emptyLabel: 'No approved meetings yet',
      actionLabel: 'View',
      actionVariant: 'outlined',
      emptyIcon: <VerifiedIcon sx={{ fontSize: 44, color: 'text.disabled' }} />,
    },
    {
      key: 'rejected',
      label: 'Rejected',
      title: 'Rejected List',
      icon: <CancelIcon />,
      accent: 'error.main',
      count: stats.rejected,
      items: rejectedMeetings,
      emptyLabel: 'No rejected meetings yet',
      actionLabel: 'View',
      actionVariant: 'outlined',
      emptyIcon: <CancelIcon sx={{ fontSize: 44, color: 'text.disabled' }} />,
    },
  ]), [approvedMeetings, pendingMeetings, rejectedMeetings, stats.approved, stats.pending, stats.rejected]);

  const activeSection = sections[activeTab] || sections[0];

  const openReview = (meeting) => {
    const meetingId = meeting.id || meeting._id;
    setSelectedId(meetingId);
    setReviewOpen(true);
  };

  const openReject = () => {
    setReason('');
    setRejectOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedMeeting) return;
    setSaving(true);
    try {
      await approveMeeting(selectedMeeting.id || selectedMeeting._id);
      toast.success('Meeting approved');
      setReviewOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Approval failed');
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!selectedMeeting) return;
    if (!reason.trim()) {
      toast.error('A rejection reason is required');
      return;
    }

    setSaving(true);
    try {
      await rejectMeeting(selectedMeeting.id || selectedMeeting._id, reason.trim());
      toast.success('Meeting rejected');
      setRejectOpen(false);
      setReviewOpen(false);
      setReason('');
      await load();
    } catch (err) {
      toast.error(err.message || 'Rejection failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={{ py: { xs: 1.5, sm: 2.25, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: { xs: 1.5, sm: 2 }, p: { xs: 2.25, sm: 3 } }}>
          <Stack direction="row" spacing={1.75} alignItems="center" flexWrap="wrap">
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'rgba(255,255,255,0.18)' }}>
              <GroupsIcon sx={{ fontSize: 34, color: '#fff' }} />
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800, fontSize: { xs: '1.5rem', sm: '1.9rem' } }}>
                Meeting Approvals
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 880 }}>
                Review CDC meeting submissions in a compact approval workspace. Pending items need action; approved and rejected items stay visible for follow-up.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1.25, flexWrap: 'wrap' }}>
                <Chip label={`Pending: ${stats.pending}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
                <Chip label={`Approved: ${stats.approved}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
                <Chip label={`Rejected: ${stats.rejected}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              </Stack>
            </Box>
          </Stack>
        </Box>

        <Paper sx={{ ...elevatedSurfaceStyle(theme), mb: 2, borderRadius: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(event, nextValue) => setActiveTab(nextValue)}
            variant="fullWidth"
            textColor="primary"
            indicatorColor="primary"
          >
            {sections.map((section) => (
              <Tab
                key={section.key}
                label={section.label}
                sx={{ textTransform: 'none', fontWeight: 700 }}
              />
            ))}
          </Tabs>
        </Paper>

        {loading ? (
          <Paper sx={elevatedSurfaceStyle(theme)}>
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          </Paper>
        ) : error ? (
          <Paper sx={elevatedSurfaceStyle(theme)}>
            <Box sx={{ p: 3 }}>
              <Alert severity="error" action={<Button color="inherit" size="small" onClick={load}>Retry</Button>}>
                {error}
              </Alert>
            </Box>
          </Paper>
        ) : (
          <MeetingSection
            theme={theme}
            title={activeSection.title}
            icon={activeSection.icon}
            accent={activeSection.accent}
            count={activeSection.count}
            items={activeSection.items}
            emptyLabel={activeSection.emptyLabel}
            actionLabel={activeSection.actionLabel}
            actionVariant={activeSection.actionVariant}
            onAction={openReview}
            emptyIcon={activeSection.emptyIcon}
          />
        )}

        <Dialog open={reviewOpen} onClose={() => setReviewOpen(false)} fullWidth maxWidth="lg">
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 1.5 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Meeting Review
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Review the current record and, when pending, compare the before and after snapshots.
              </Typography>
            </Box>
            <IconButton onClick={() => setReviewOpen(false)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers sx={{ py: 2 }}>
            {selectedMeeting && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={4.6}>
                  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                    <Stack spacing={1.1}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.05rem' }}>
                          {selectedMeeting.title || 'Untitled Meeting'}
                        </Typography>
                        <Chip {...getStatusMeta(selectedMeeting.status)} size="small" />
                      </Stack>
                      <DetailRow icon={<EventIcon fontSize="small" />} label="Date" value={formatDate(selectedMeeting.date)} />
                      <DetailRow icon={<AccessTimeIcon fontSize="small" />} label="Time" value={formatTime(selectedMeeting.time)} />
                      <DetailRow icon={<VideocamIcon fontSize="small" />} label="Platform" value={selectedMeeting.platform || 'Microsoft Teams'} />
                      <DetailRow icon={<BusinessIcon fontSize="small" />} label="Meeting Link" value={selectedMeeting.meetingLink || 'Not provided'} />
                      <DetailRow icon={<PersonIcon fontSize="small" />} label={getProcessMeta(selectedMeeting).label} value={`${getProcessMeta(selectedMeeting).actor}${getProcessMeta(selectedMeeting).timestamp !== 'N/A' ? ` • ${getProcessMeta(selectedMeeting).timestamp}` : ''}`} />
                      <DetailRow icon={<DescriptionIcon fontSize="small" />} label="Contact" value={selectedMeeting.contact || 'Not provided'} />
                      {selectedMeeting.status === 'Rejected' && selectedMeeting.rejectionReason ? (
                        <DetailRow icon={<CancelIcon fontSize="small" />} label="Rejection Reason" value={selectedMeeting.rejectionReason} />
                      ) : null}
                    </Stack>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={7.4}>
                  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.25 }}>
                      {selectedMeeting.status === 'Pending Approval' ? 'Approval Snapshot' : 'Current Record'}
                    </Typography>
                    {selectedMeeting.status === 'Pending Approval' && selectedMeeting.approvalRequest ? (
                      <Grid container spacing={1.5}>
                        <Grid item xs={12} md={6}>
                          <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.paper', height: '100%' }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Before</Typography>
                            <SnapshotList snapshot={selectedMeeting.approvalRequest.beforeSnapshot} emptyLabel="Initial create request" />
                          </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.paper', height: '100%' }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>After</Typography>
                            <SnapshotList snapshot={selectedMeeting.approvalRequest.afterSnapshot || selectedMeeting} emptyLabel="Updated meeting data" />
                          </Paper>
                        </Grid>
                      </Grid>
                    ) : (
                      <SnapshotList snapshot={selectedMeeting} emptyLabel="No snapshot data available" />
                    )}
                  </Paper>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={() => setReviewOpen(false)}>Close</Button>
            {selectedMeeting?.status === 'Pending Approval' ? (
              <>
                <Button variant="outlined" color="error" onClick={openReject} disabled={saving}>
                  Reject
                </Button>
                <Button variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={handleApprove} disabled={saving}>
                  Approve
                </Button>
              </>
            ) : null}
          </DialogActions>
        </Dialog>

        <Dialog open={rejectOpen} onClose={() => !saving && setRejectOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle sx={{ py: 1.5 }}>Reject Meeting</DialogTitle>
          <DialogContent dividers sx={{ py: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Provide a compact, specific reason so the CDC member can correct the meeting and resubmit it.
            </Typography>
            <TextField
              autoFocus
              fullWidth
              label="Rejection reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              multiline
              rows={4}
              placeholder="Explain what should be corrected before resubmission"
            />
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={() => setRejectOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleReject} variant="contained" color="error" disabled={saving}>
              {saving ? 'Rejecting...' : 'Reject Meeting'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

const MeetingSection = ({
  theme,
  title,
  icon,
  accent,
  count,
  items,
  emptyLabel,
  emptyIcon,
  actionLabel,
  actionVariant,
  onAction,
}) => (
  <Paper
    sx={{
      ...elevatedSurfaceStyle(theme),
      p: { xs: 1.5, sm: 2 },
      height: '100%',
      borderTop: 4,
      borderTopColor: accent,
    }}
  >
    <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
      <Stack direction="row" spacing={1.1} alignItems="center" minWidth={0}>
        <Avatar sx={{ width: 38, height: 38, bgcolor: 'primary.main' }}>{icon}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.1 }}>{title}</Typography>
          <Typography variant="caption" color="text.secondary">Compact list view</Typography>
        </Box>
      </Stack>
      <Chip label={count} size="small" color={count > 0 ? 'primary' : 'default'} />
    </Stack>

    <Divider sx={{ mb: 1.25 }} />

    {items.length === 0 ? (
      <Box sx={{ textAlign: 'center', py: 5, color: 'text.secondary' }}>
        {emptyIcon || <PendingActionsIcon sx={{ fontSize: 44, color: 'text.disabled' }} />}
        <Typography variant="subtitle2" sx={{ mt: 1, fontWeight: 700 }}>
          {emptyLabel}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          This section will populate as records move through the workflow.
        </Typography>
      </Box>
    ) : (
      <TableContainer sx={{ maxHeight: 390 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 800 }}>Meeting</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>When</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>By</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((meeting) => {
              const meetingId = meeting.id || meeting._id;
              const status = getStatusMeta(meeting.status);
              const processMeta = getProcessMeta(meeting);

              return (
                <TableRow key={meetingId} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                        <EventIcon sx={{ fontSize: 16 }} />
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
                          {meeting.title || 'Untitled Meeting'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {meeting.platform || 'Microsoft Teams'}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(meeting.date)}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatTime(meeting.time)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{processMeta.actor}</Typography>
                    <Typography variant="caption" color="text.secondary">{processMeta.timestamp}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip size="small" color={status.color} label={status.label} icon={status.icon} />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant={actionVariant}
                      startIcon={actionLabel === 'View' ? <VisibilityIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                      onClick={() => onAction(meeting)}
                    >
                      {actionLabel}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    )}
  </Paper>
);

const DetailRow = ({ icon, label, value }) => (
  <Stack direction="row" spacing={1} alignItems="flex-start">
    {icon ? <Box sx={{ color: 'text.secondary', mt: 0.25 }}>{icon}</Box> : null}
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{String(value ?? 'N/A')}</Typography>
    </Box>
  </Stack>
);

const SnapshotList = ({ snapshot, emptyLabel = 'No snapshot data available' }) => {
  const entries = snapshotEntries(snapshot);

  if (!snapshot || entries.length === 0) {
    return <Typography variant="body2" color="text.secondary">{emptyLabel}</Typography>;
  }

  return (
    <Stack spacing={1}>
      {entries.map(([label, value]) => (
        <DetailRow key={label} label={label} value={Array.isArray(value) ? value.join(', ') : value} />
      ))}
    </Stack>
  );
};

export default MeetingInfo;
