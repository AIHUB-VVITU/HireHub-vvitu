import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import GroupsIcon from '@mui/icons-material/Groups';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VideocamIcon from '@mui/icons-material/Videocam';
import LinkIcon from '@mui/icons-material/Link';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useQueryClient } from '@tanstack/react-query';
import { pageBackgroundStyle, elevatedSurfaceStyle, heroSectionStyle } from '../../theme/designSystem';
import { getApprovedMeetings, getUnreadMeetingCount, markMeetingRead } from '../../services/meetingService';

const normalizeMeetings = (response) => {
  const raw = response?.data?.meetings || response?.meetings || response || [];
  return Array.isArray(raw) ? raw : [];
};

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

const MeetingInfo = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedMeetingId, setExpandedMeetingId] = useState(null);
  const [readMeetingIds, setReadMeetingIds] = useState(new Set());
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await getUnreadMeetingCount();
      setUnreadCount(response?.count ?? response?.data?.count ?? 0);
    } catch {
      setUnreadCount(0);
    }
  }, []);

  const loadMeetings = useCallback(async () => {
    try {
      const response = await getApprovedMeetings();
      const data = normalizeMeetings(response);
      setMeetings(data);
      const readMeetingIdsFromResponse = new Set(
        data.filter((meeting) => meeting.isRead).map((meeting) => meeting.id || meeting._id).filter(Boolean)
      );
      const unreadMeetings = data.filter((meeting) => !meeting.isRead && (meeting.id || meeting._id));

      if (unreadMeetings.length > 0) {
        const unreadIds = unreadMeetings.map((meeting) => meeting.id || meeting._id).filter(Boolean);
        const settled = await Promise.allSettled(unreadIds.map((meetingId) => markMeetingRead(meetingId)));
        settled.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            readMeetingIdsFromResponse.add(unreadIds[index]);
          } else {
            console.error('Failed to mark meeting read', result.reason);
          }
        });
      }

      setReadMeetingIds(readMeetingIdsFromResponse);
      setError(null);
      await loadUnreadCount();
      queryClient.invalidateQueries(['sidebar-badges']);
    } catch (err) {
      console.error('Failed to load approved meetings', err);
      setError(err.message || 'Failed to load meeting information');
      setMeetings([]);
    }
  }, [loadUnreadCount, queryClient]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      await loadMeetings();
      setLoading(false);
    };
    run();
  }, [loadMeetings]);

  const handleToggleExpand = async (meetingId) => {
    setExpandedMeetingId((previous) => (previous === meetingId ? null : meetingId));

    if (!readMeetingIds.has(meetingId)) {
      try {
        await markMeetingRead(meetingId);
        setReadMeetingIds((previous) => new Set([...previous, meetingId]));
        setUnreadCount((previous) => Math.max(0, previous - 1));
        queryClient.invalidateQueries(['sidebar-badges']);
      } catch (err) {
        console.error('Failed to mark meeting read', err);
      }
    }
  };

  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch (err) {
      console.error('Failed to copy', err);
    }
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
                Approved meetings are visible here automatically. Open one to mark it as read.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                {unreadCount > 0 ? (
                  <Chip icon={<NewReleasesIcon sx={{ fontSize: 16 }} />} label={`${unreadCount} New`} size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)' }} />
                ) : (
                  <Chip label="Up to date" size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)' }} />
                )}
              </Stack>
            </Box>
          </Stack>
        </Box>

        <Paper sx={elevatedSurfaceStyle(theme)}>
          <Box p={{ xs: 1.75, sm: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 1.5, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Approved Meetings</Typography>
              <Chip label={`${meetings.length} items`} variant="outlined" />
            </Box>

            <Divider sx={{ mb: 1.5 }} />

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error">{error}</Alert>
            ) : meetings.length === 0 ? (
              <Alert severity="info">No approved meetings are available yet.</Alert>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 800 }}>Meeting</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>When</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Platform</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>State</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                {meetings.map((meeting) => {
                  const meetingId = meeting.id || meeting._id;
                  const isExpanded = expandedMeetingId === meetingId;
                  const isUnread = !readMeetingIds.has(meetingId);

                  return (
                    <React.Fragment key={meetingId}>
                      <TableRow hover sx={{ bgcolor: isUnread ? 'action.hover' : 'background.paper' }}>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Box sx={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff' }}>
                              <GroupsIcon sx={{ fontSize: 18 }} />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
                                  {meeting.title || 'Untitled Meeting'}
                                </Typography>
                                {isUnread && <Chip size="small" color="info" label="New" />}
                              </Stack>
                              <Typography variant="caption" color="text.secondary" noWrap>
                                Approved meeting
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(meeting.date)}</Typography>
                          <Typography variant="caption" color="text.secondary">{meeting.time || 'N/A'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{meeting.platform || 'Online meeting'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip size="small" color={isUnread ? 'info' : 'success'} label={isUnread ? 'Unread' : 'Read'} />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end" flexWrap="wrap">
                            {meeting.meetingLink && (
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<LinkIcon />}
                                onClick={() => window.open(meeting.meetingLink, '_blank', 'noopener,noreferrer')}
                                sx={{ textTransform: 'none' }}
                              >
                                Join
                              </Button>
                            )}
                            <IconButton onClick={() => handleToggleExpand(meetingId)} aria-label="toggle meeting details">
                              <ExpandMoreIcon sx={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }} />
                            </IconButton>
                          </Stack>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={5} sx={{ py: 0, borderBottom: 0 }}>
                          <Collapse in={isExpanded} timeout={250} unmountOnExit>
                            <Box sx={{ py: 1.5 }}>
                              <Paper variant="outlined" sx={{ p: 1.5 }}>
                                <Stack spacing={1.1}>
                                  {meeting.meetingLink && (
                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                      <InfoOutlinedIcon fontSize="small" />
                                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Meeting Link:</Typography>
                                      <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>{meeting.meetingLink}</Typography>
                                      <IconButton size="small" onClick={() => handleCopy(meeting.meetingLink)}>
                                        <ContentCopyIcon fontSize="small" />
                                      </IconButton>
                                    </Stack>
                                  )}
                                  {meeting.meetingId && <Typography variant="body2"><strong>Meeting ID:</strong> {meeting.meetingId}</Typography>}
                                  {meeting.passcode && <Typography variant="body2"><strong>Passcode:</strong> {meeting.passcode}</Typography>}
                                  {meeting.instructions && <Typography variant="body2"><strong>Instructions:</strong> {meeting.instructions}</Typography>}
                                  {meeting.importantNote && <Typography variant="body2"><strong>Important Note:</strong> {meeting.importantNote}</Typography>}
                                  {meeting.contact && <Typography variant="body2"><strong>Contact:</strong> {meeting.contact}</Typography>}
                                </Stack>
                              </Paper>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  );
                })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default MeetingInfo;
