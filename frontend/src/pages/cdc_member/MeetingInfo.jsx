import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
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
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import GroupsIcon from '@mui/icons-material/Groups';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VideocamIcon from '@mui/icons-material/Videocam';
import LinkIcon from '@mui/icons-material/Link';
import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import CancelIcon from '@mui/icons-material/Cancel';
import toast from 'react-hot-toast';
import { createMeeting, deleteMeeting, getMyMeetings, updateMeeting } from '../../services/meetingService';
import { elevatedSurfaceStyle, heroSectionStyle, pageBackgroundStyle } from '../../theme/designSystem';

const BRANCH_OPTIONS = ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'CSM', 'CSD', 'AID', 'AIDS', 'AIML'];
const YEAR_OPTIONS = ['1', '2', '3', '4'];
const PLATFORM_OPTIONS = ['Google Meet', 'Microsoft Teams', 'Zoom', 'Webex', 'Other'];

const emptyForm = {
  title: '',
  date: '',
  time: '',
  platform: 'Microsoft Teams',
  meetingLink: '',
  meetingId: '',
  passcode: '',
  instructions: '',
  importantNote: '',
  contact: '',
  visibilityScope: 'all',
  eligibleBranches: [],
  eligibleYears: [],
  minimumCgpa: 0,
  allowedBacklogs: -1,
};

const normalizeStatus = (status) => String(status || '').toLowerCase();

const getStatusColor = (status) => {
  switch (normalizeStatus(status)) {
    case 'pending approval':
    case 'pending':
      return 'warning';
    case 'approved':
      return 'success';
    case 'rejected':
      return 'error';
    case 'archived':
      return 'default';
    default:
      return 'default';
  }
};

const parseCsv = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

const splitCsvValue = (value) => (Array.isArray(value) ? value : parseCsv(String(value || '')));

const renderChipValue = (selected, fallbackLabel) => {
  const values = splitCsvValue(selected);
  if (!values.length) return fallbackLabel;
  return values.join(', ');
};

const toForm = (meeting) => ({
  title: meeting.title || '',
  date: meeting.date || '',
  time: meeting.time || '',
  platform: meeting.platform || 'Microsoft Teams',
  meetingLink: meeting.meetingLink || '',
  meetingId: meeting.meetingId || '',
  passcode: meeting.passcode || '',
  instructions: meeting.instructions || '',
  importantNote: meeting.importantNote || '',
  contact: meeting.contact || '',
  visibilityScope: meeting.visibilityScope || 'all',
  eligibleBranches: Array.isArray(meeting.eligibleBranches) ? meeting.eligibleBranches : [],
  eligibleYears: Array.isArray(meeting.eligibleYears) ? meeting.eligibleYears : [],
  minimumCgpa: meeting.minimumCgpa ?? 0,
  allowedBacklogs: meeting.allowedBacklogs ?? -1,
});

const MeetingInfo = () => {
  const theme = useTheme();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const stats = useMemo(() => {
    const normalized = meetings.map((meeting) => normalizeStatus(meeting.status));
    return {
      total: meetings.length,
      pending: normalized.filter((status) => status === 'pending approval' || status === 'pending').length,
      approved: normalized.filter((status) => status === 'approved').length,
      rejected: normalized.filter((status) => status === 'rejected').length,
    };
  }, [meetings]);

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getMyMeetings();
      const data = response?.data?.meetings || response?.meetings || response || [];
      setMeetings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load meetings', err);
      toast.error('Failed to load meetings');
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const openCreate = () => {
    setSelectedMeeting(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (meeting) => {
    setSelectedMeeting(meeting);
    setFormData(toForm(meeting));
    setDialogOpen(true);
  };

  const openDelete = (meeting) => {
    setSelectedMeeting(meeting);
    setDeleteDialogOpen(true);
  };

  const handleChange = (field, value) => setFormData((previous) => ({ ...previous, [field]: value }));

  const validate = () => {
    if (!formData.title.trim()) return toast.error('Title is required'), false;
    if (!formData.date) return toast.error('Date is required'), false;
    if (!formData.time) return toast.error('Time is required'), false;
    if (!formData.platform) return toast.error('Platform is required'), false;
    if (formData.meetingLink && !/^https?:\/\//i.test(formData.meetingLink)) return toast.error('Meeting link must start with http:// or https://'), false;
    if (formData.visibilityScope === 'eligible_only' && !splitCsvValue(formData.eligibleBranches).length && !splitCsvValue(formData.eligibleYears).length && Number(formData.minimumCgpa) <= 0 && Number(formData.allowedBacklogs) < 0) {
      toast.error('Add at least one eligibility rule or switch visibility back to all students');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...formData,
        eligibleBranches: Array.isArray(formData.eligibleBranches) ? formData.eligibleBranches : parseCsv(String(formData.eligibleBranches || '')),
        eligibleYears: Array.isArray(formData.eligibleYears) ? formData.eligibleYears : parseCsv(String(formData.eligibleYears || '')),
      };

      if (selectedMeeting) {
        await updateMeeting(selectedMeeting.id || selectedMeeting._id, payload);
        toast.success('Meeting updated and sent for approval');
      } else {
        await createMeeting(payload);
        toast.success('Meeting created and sent for approval');
      }

      setDialogOpen(false);
      setSelectedMeeting(null);
      setFormData(emptyForm);
      await loadMeetings();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to save meeting');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedMeeting) return;
    setSaving(true);
    try {
      await deleteMeeting(selectedMeeting.id || selectedMeeting._id);
      toast.success('Meeting archived');
      setDeleteDialogOpen(false);
      setSelectedMeeting(null);
      await loadMeetings();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to archive meeting');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return 'N/A';
    try {
      return new Date(value).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return value;
    }
  };

  const getEligibilitySummary = (meeting) => {
    if (normalizeStatus(meeting.visibilityScope) === 'all') return 'All students';
    const parts = [];
    if (meeting.eligibleBranches?.length) parts.push(meeting.eligibleBranches.join(', '));
    if (meeting.eligibleYears?.length) parts.push(`Year ${meeting.eligibleYears.join(', ')}`);
    if (meeting.minimumCgpa > 0) parts.push(`CGPA ≥ ${meeting.minimumCgpa}`);
    if (meeting.allowedBacklogs >= 0) parts.push(`≤ ${meeting.allowedBacklogs} backlogs`);
    return parts.join(' • ') || 'Eligible-only';
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="lg" sx={{ py: { xs: 1.5, sm: 2.25, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: { xs: 1.5, sm: 2 }, p: { xs: 2.5, sm: 3 } }}>
          <Stack direction="row" spacing={1.75} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)' }}>
              <GroupsIcon sx={{ fontSize: 36, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800, fontSize: { xs: '1.5rem', sm: '1.9rem' } }}>Meeting Info</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 900 }}>
                Create and manage meeting details. Every create or edit is sent to the CDC Director for approval.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                <Chip label={`Total: ${stats.total}`} size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)' }} />
                <Chip label={`Pending: ${stats.pending}`} size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)' }} />
                <Chip label={`Approved: ${stats.approved}`} size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)' }} />
                <Chip label={`Rejected: ${stats.rejected}`} size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)' }} />
              </Stack>
            </Box>
          </Stack>
        </Box>

        <Paper sx={elevatedSurfaceStyle(theme)}>
          <Box p={{ xs: 1.75, sm: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Your Meetings</Typography>
                <Typography variant="body2" color="text.secondary">Edit a meeting to resubmit it for director review.</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Create Meeting</Button>
            </Box>

            <Divider sx={{ mb: 1.5 }} />

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : meetings.length === 0 ? (
              <Alert severity="info">No meetings created yet.</Alert>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 800 }}>Meeting</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Schedule</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Eligibility</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {meetings.map((meeting) => {
                      const meetingId = meeting.id || meeting._id;
                      return (
                        <TableRow key={meetingId} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box sx={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff' }}>
                                <GroupsIcon sx={{ fontSize: 18 }} />
                              </Box>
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
                            <Typography variant="caption" color="text.secondary">{meeting.time || 'N/A'}</Typography>
                          </TableCell>
                          <TableCell>
                            <Chip icon={<SchoolIcon sx={{ fontSize: 16 }} />} label={getEligibilitySummary(meeting)} size="small" variant="outlined" />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                              <Chip label={meeting.status || 'Pending Approval'} color={getStatusColor(meeting.status)} size="small" />
                              {normalizeStatus(meeting.status) === 'rejected' && meeting.rejectionReason ? (
                                <Tooltip title={meeting.rejectionReason} arrow placement="top">
                                  <Box
                                    component="button"
                                    type="button"
                                    aria-label="View rejection reason"
                                    style={{
                                      width: 30,
                                      height: 30,
                                      borderRadius: '50%',
                                      border: 'none',
                                      cursor: 'help',
                                      display: 'grid',
                                      placeItems: 'center',
                                      background: 'rgba(211, 47, 47, 0.14)',
                                      color: 'rgb(211, 47, 47)',
                                      padding: 0,
                                    }}
                                  >
                                    <CancelIcon sx={{ fontSize: 18 }} />
                                  </Box>
                                </Tooltip>
                              ) : null}
                            </Stack>
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end" flexWrap="wrap">
                              {meeting.meetingLink && (
                                <Button variant="outlined" size="small" startIcon={<LinkIcon />} onClick={() => window.open(meeting.meetingLink, '_blank', 'noopener,noreferrer')} sx={{ textTransform: 'none' }}>
                                  Open
                                </Button>
                              )}
                              <IconButton color="primary" onClick={() => openEdit(meeting)}><EditIcon /></IconButton>
                              <IconButton color="error" onClick={() => openDelete(meeting)}><DeleteIcon /></IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Paper>

        <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} fullWidth maxWidth="md">
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{selectedMeeting ? 'Edit Meeting' : 'Create Meeting'}</Typography>
            <IconButton onClick={() => setDialogOpen(false)} disabled={saving}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
              <TextField fullWidth label="Title *" value={formData.title} onChange={(e) => handleChange('title', e.target.value)} />
              <TextField fullWidth type="date" label="Date *" value={formData.date} onChange={(e) => handleChange('date', e.target.value)} InputLabelProps={{ shrink: true }} />
              <TextField fullWidth type="time" label="Time *" value={formData.time} onChange={(e) => handleChange('time', e.target.value)} InputLabelProps={{ shrink: true }} />
              <TextField fullWidth select label="Platform *" value={formData.platform} onChange={(e) => handleChange('platform', e.target.value)}>
                {PLATFORM_OPTIONS.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
              </TextField>
              <TextField fullWidth label="Meeting Link" value={formData.meetingLink} onChange={(e) => handleChange('meetingLink', e.target.value)} />
              <TextField fullWidth label="Meeting ID" value={formData.meetingId} onChange={(e) => handleChange('meetingId', e.target.value)} />
              <TextField fullWidth label="Passcode" value={formData.passcode} onChange={(e) => handleChange('passcode', e.target.value)} />
              <TextField fullWidth label="Contact" value={formData.contact} onChange={(e) => handleChange('contact', e.target.value)} />
              <TextField fullWidth label="Instructions" multiline rows={3} value={formData.instructions} onChange={(e) => handleChange('instructions', e.target.value)} />
              <TextField fullWidth label="Important Note" multiline rows={3} value={formData.importantNote} onChange={(e) => handleChange('importantNote', e.target.value)} />
              <TextField fullWidth select label="Visibility Scope" value={formData.visibilityScope} onChange={(e) => handleChange('visibilityScope', e.target.value)}>
                <MenuItem value="all">All Students</MenuItem>
                <MenuItem value="eligible_only">Eligible Only</MenuItem>
              </TextField>
              {formData.visibilityScope === 'eligible_only' && (
                <Box sx={{ gridColumn: '1 / -1', display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
                  <Select
                    multiple
                    displayEmpty
                    value={splitCsvValue(formData.eligibleBranches)}
                    onChange={(e) => handleChange('eligibleBranches', e.target.value)}
                    renderValue={(selected) => renderChipValue(selected, 'Select eligible branches')}
                    sx={{ width: '100%' }}
                  >
                    {BRANCH_OPTIONS.map((branch) => (
                      <MenuItem key={branch} value={branch}>{branch}</MenuItem>
                    ))}
                  </Select>
                  <Select
                    multiple
                    displayEmpty
                    value={splitCsvValue(formData.eligibleYears)}
                    onChange={(e) => handleChange('eligibleYears', e.target.value)}
                    renderValue={(selected) => renderChipValue(selected, 'Select eligible years')}
                    sx={{ width: '100%' }}
                  >
                    {YEAR_OPTIONS.map((year) => (
                      <MenuItem key={year} value={year}>Year {year}</MenuItem>
                    ))}
                  </Select>
                  <TextField fullWidth type="number" label="Minimum CGPA" value={formData.minimumCgpa} onChange={(e) => handleChange('minimumCgpa', Number(e.target.value))} inputProps={{ min: 0, max: 10, step: 0.1 }} />
                  <TextField fullWidth type="number" label="Allowed Backlogs" value={formData.allowedBacklogs} onChange={(e) => handleChange('allowedBacklogs', Number(e.target.value))} inputProps={{ min: -1 }} />
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setDialogOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={18} /> : null}>
              {selectedMeeting ? 'Update & Submit' : 'Create & Submit'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={deleteDialogOpen} onClose={() => !saving && setDeleteDialogOpen(false)}>
          <DialogTitle>Archive Meeting</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              Archiving keeps the record but removes it from active workflows.
            </Typography>
            {selectedMeeting && (
              <Alert severity="info" sx={{ mt: 2 }}>
                {selectedMeeting.title || 'Untitled Meeting'}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleDelete} variant="contained" color="error" disabled={saving}>
              {saving ? 'Archiving...' : 'Archive'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default MeetingInfo;
