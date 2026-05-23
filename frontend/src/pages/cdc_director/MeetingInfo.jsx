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
  IconButton,
  Grid,
  Paper,
  Stack,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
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
import toast from 'react-hot-toast';
import { pageBackgroundStyle, elevatedSurfaceStyle, heroSectionStyle, interactiveLiftStyle } from '../../theme/designSystem';
import { approveMeeting, getPendingMeetings, rejectMeeting } from '../../services/meetingService';

const normalizeMeeting = (meeting) => meeting || {};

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

const statusChip = {
  pending: { color: 'warning', icon: <PendingActionsIcon sx={{ fontSize: 16 }} />, label: 'Pending Approval' },
  approved: { color: 'success', icon: <VerifiedIcon sx={{ fontSize: 16 }} />, label: 'Approved' },
  rejected: { color: 'error', icon: <CancelIcon sx={{ fontSize: 16 }} />, label: 'Rejected' },
};

const formatStatus = (value) => {
  const normalized = String(value || '').toLowerCase();
  if (normalized === 'pending approval' || normalized === 'pending') return statusChip.pending;
  if (normalized === 'approved') return statusChip.approved;
  if (normalized === 'rejected') return statusChip.rejected;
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

const MeetingInfo = () => {
  const theme = useTheme();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const selectedMeeting = useMemo(
    () => meetings.find((meeting) => (meeting.id || meeting._id) === selectedId) || meetings[0] || null,
    [meetings, selectedId]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getPendingMeetings();
      const data = response?.data?.meetings || response?.data?.pendingApprovals || response?.meetings || response || [];
      const normalized = Array.isArray(data) ? data.map(normalizeMeeting) : [];
      setMeetings(normalized);
      setSelectedId((current) => current || (normalized[0]?.id || normalized[0]?._id || null));
    } catch (err) {
      console.error('Failed to load pending meetings', err);
      toast.error('Failed to load meeting approvals');
      setMeetings([]);
      setSelectedId(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const pending = meetings.length;
    const withLinks = meetings.filter((meeting) => meeting.meetingLink).length;
    const withEligibility = meetings.filter((meeting) => normalizeMeeting(meeting).visibilityScope === 'eligible_only').length;
    return { pending, withLinks, withEligibility };
  }, [meetings]);

  const handleApprove = async (meeting) => {
    const meetingId = meeting.id || meeting._id;
    setSaving(true);
    try {
      await approveMeeting(meetingId);
      toast.success('Meeting approved');
      await load();
    } catch (err) {
      toast.error(err.message || 'Approval failed');
    } finally {
      setSaving(false);
    }
  };

  const openReview = (meetingId) => {
    setSelectedId(meetingId);
    setReviewOpen(true);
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
      setReason('');
      setRejectOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Rejection failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: { xs: 2, sm: 3 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <Avatar sx={{ width: 72, height: 72, bgcolor: 'rgba(255,255,255,0.18)' }}>
              <GroupsIcon sx={{ fontSize: 36, color: '#fff' }} />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>Meeting Approvals</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 820 }}>
                Review meeting submissions from CDC members, inspect full details, and approve or reject them with a reason. Approved meetings go live for students immediately.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                <Chip label={`Pending: ${stats.pending}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
                <Chip label={`With Link: ${stats.withLinks}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
                <Chip label={`Eligible-only: ${stats.withEligibility}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              </Stack>
            </Box>
          </Stack>
        </Box>

        {loading ? (
          <Paper sx={elevatedSurfaceStyle(theme)}>
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          </Paper>
        ) : meetings.length === 0 ? (
          <Paper sx={elevatedSurfaceStyle(theme)}>
            <Box p={4} textAlign="center">
              <PendingActionsIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>No meetings waiting for approval</Typography>
              <Typography variant="body2" color="text.secondary">When CDC members submit or edit meetings, they appear here for review.</Typography>
            </Box>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 2.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Pending Meetings</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Meeting</strong></TableCell>
                        <TableCell><strong>When</strong></TableCell>
                        <TableCell><strong>Submitted By</strong></TableCell>
                        <TableCell><strong>State</strong></TableCell>
                        <TableCell align="right"><strong>Actions</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {meetings.map((meeting) => {
                        const meetingId = meeting.id || meeting._id;
                        const status = formatStatus(meeting.status);

                        return (
                          <TableRow key={meetingId} hover>
                            <TableCell>
                              <Stack direction="row" spacing={1.25} alignItems="center">
                                <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main' }}>
                                  <EventIcon sx={{ fontSize: 18 }} />
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{meeting.title || 'Untitled Meeting'}</Typography>
                                  <Typography variant="caption" color="text.secondary">{meeting.platform || 'Microsoft Teams'}</Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{formatDate(meeting.date)}</Typography>
                              <Typography variant="caption" color="text.secondary">{formatTime(meeting.time)}</Typography>
                            </TableCell>
                            <TableCell>{meeting.createdBy || meeting.updatedBy || 'CDC member'}</TableCell>
                            <TableCell><Chip size="small" color={status.color} label={status.label} icon={status.icon} /></TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={1} justifyContent="flex-end">
                                <Button size="small" variant="outlined" onClick={() => openReview(meetingId)}>Review</Button>
                                <Button size="small" variant="contained" color="success" onClick={() => handleApprove(meeting)} disabled={saving}>Approve</Button>
                                <Button size="small" variant="outlined" color="error" onClick={() => { setSelectedId(meetingId); setRejectOpen(true); }}>Reject</Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Grid>
          </Grid>
        )}

        <Dialog open={reviewOpen} onClose={() => setReviewOpen(false)} fullWidth maxWidth="xl">
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Meeting Review</Typography>
              <Typography variant="body2" color="text.secondary">Compare the before and after snapshots before taking a decision.</Typography>
            </Box>
            <IconButton onClick={() => setReviewOpen(false)}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent dividers>
            {selectedMeeting && (
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={5}>
                  <Paper variant="outlined" sx={{ p: 2.25, height: '100%' }}>
                    <Stack spacing={1.25}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>{selectedMeeting.title || 'Untitled Meeting'}</Typography>
                        <Chip {...formatStatus(selectedMeeting.status)} size="small" />
                      </Stack>
                      <DetailRow icon={<EventIcon fontSize="small" />} label="Date" value={formatDate(selectedMeeting.date)} />
                      <DetailRow icon={<AccessTimeIcon fontSize="small" />} label="Time" value={formatTime(selectedMeeting.time)} />
                      <DetailRow icon={<VideocamIcon fontSize="small" />} label="Platform" value={selectedMeeting.platform || 'Microsoft Teams'} />
                      <DetailRow icon={<BusinessIcon fontSize="small" />} label="Meeting Link" value={selectedMeeting.meetingLink || 'Not provided'} />
                      <DetailRow icon={<PersonIcon fontSize="small" />} label="Submitted by" value={selectedMeeting.createdBy || selectedMeeting.updatedBy || 'CDC member'} />
                      <DetailRow icon={<DescriptionIcon fontSize="small" />} label="Contact" value={selectedMeeting.contact || 'Not provided'} />
                    </Stack>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={7}>
                  <Paper variant="outlined" sx={{ p: 2.25, height: '100%' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>Approval Snapshot</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Paper variant="outlined" sx={{ p: 1.75, bgcolor: 'background.paper' }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Before</Typography>
                          <SnapshotList snapshot={selectedMeeting.approvalRequest?.beforeSnapshot} emptyLabel="Initial create request" />
                        </Paper>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Paper variant="outlined" sx={{ p: 1.75, bgcolor: 'background.paper' }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>After</Typography>
                          <SnapshotList snapshot={selectedMeeting.approvalRequest?.afterSnapshot || selectedMeeting} />
                        </Paper>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setReviewOpen(false)}>Close</Button>
            {selectedMeeting && (
              <>
                <Button variant="outlined" color="error" onClick={() => { setReviewOpen(false); setRejectOpen(true); }} disabled={saving}>Reject</Button>
                <Button variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={() => { setReviewOpen(false); handleApprove(selectedMeeting); }} disabled={saving}>Approve</Button>
              </>
            )}
          </DialogActions>
        </Dialog>

        <Dialog open={rejectOpen} onClose={() => !saving && setRejectOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Reject Meeting</DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Provide a specific reason. The CDC member can use this feedback when resubmitting the meeting.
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
          <DialogActions sx={{ px: 3, py: 2 }}>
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

const DetailRow = ({ icon, label, value }) => (
  <Stack direction="row" spacing={1.25} alignItems="flex-start">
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
    <Stack spacing={1.25}>
      {entries.map(([label, value]) => (
        <DetailRow key={label} label={label} value={Array.isArray(value) ? value.join(', ') : value} />
      ))}
    </Stack>
  );
};

const arrayText = (value) => {
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'None';
  if (typeof value === 'string' && value.trim()) return value;
  return 'None';
};

export default MeetingInfo;
