import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  CircularProgress,
  Alert,
  ToggleButtonGroup,
  ToggleButton,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  useTheme,
  InputAdornment
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Today,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CalendarMonth,
  ViewWeek,
  ViewDay,
  List as ListIcon,
  Person as PersonIcon,
  VideoCall as VideoCallIcon,
  LocationOn as LocationOnIcon,
  Search,
  Event as EventIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, addDays, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import {
  pageContainerStyle,
  pageBackgroundStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE
} from '../../theme/designSystem';
import {
  getCounselorEvents,
  createCounselorEvent,
  updateCounselorEvent,
  deleteCounselorEvent,
  getCounselorCalendarStudents
} from '../../services/counselorService';

export default function CounselorCalendar() {
  const theme = useTheme();
  const [view, setView] = useState('month'); // month, week, day, list
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState(['all']);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'session',
    startTime: '',
    endTime: '',
    location: '',
    isOnline: false,
    meetingLink: '',
    studentId: '',
    notes: ''
  });

  useEffect(() => {
    fetchEvents();
    fetchStudents();
  }, [currentDate]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      // Calculate date range based on view
      const startDate = view === 'month'
        ? startOfWeek(startOfMonth(currentDate))
        : view === 'week'
        ? startOfWeek(currentDate)
        : currentDate;

      const endDate = view === 'month'
        ? endOfWeek(endOfMonth(currentDate))
        : view === 'week'
        ? endOfWeek(currentDate)
        : currentDate;

      const data = await getCounselorEvents({
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString()
      });

      setEvents(data.events || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await getCounselorCalendarStudents();
      setStudents(data.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleCreateEvent = async () => {
    try {
      // Validate required fields
      if (!formData.title || !formData.startTime || !formData.endTime) {
        toast.error('Please fill in all required fields');
        return;
      }

      if (selectedEvent) {
        await updateCounselorEvent(selectedEvent._id, formData);
        toast.success('Event updated successfully');
      } else {
        await createCounselorEvent(formData);
        toast.success('Event created successfully');
      }

      setDialogOpen(false);
      resetForm();
      fetchEvents();
    } catch (error) {
      console.error('Error saving event:', error);
      toast.error(error.message || 'Failed to save event');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      await deleteCounselorEvent(eventId);
      toast.success('Event deleted successfully');
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  };

  const handleEditEvent = (event) => {
    setSelectedEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      eventType: event.eventType,
      startTime: format(parseISO(event.startTime), "yyyy-MM-dd'T'HH:mm"),
      endTime: format(parseISO(event.endTime), "yyyy-MM-dd'T'HH:mm"),
      location: event.location || '',
      isOnline: event.isOnline || false,
      meetingLink: event.meetingLink || '',
      studentId: event.studentId || '',
      notes: event.notes || ''
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setSelectedEvent(null);
    setFormData({
      title: '',
      description: '',
      eventType: 'session',
      startTime: '',
      endTime: '',
      location: '',
      isOnline: false,
      meetingLink: '',
      studentId: '',
      notes: ''
    });
  };

  const getEventColor = (eventType) => {
    const colors = {
      session: 'primary',
      meeting: 'secondary',
      blocked: 'error'
    };
    return colors[eventType] || 'default';
  };

  const handleTypeToggle = (type) => {
    if (type === 'all') {
      setSelectedTypes(['all']);
    } else {
      const newTypes = selectedTypes.includes(type)
        ? selectedTypes.filter(t => t !== type)
        : [...selectedTypes.filter(t => t !== 'all'), type];
      setSelectedTypes(newTypes.length === 0 ? ['all'] : newTypes);
    }
  };

  // Filter events based on search and type
  const filteredEvents = events.filter(event => {
    const typeMatch = selectedTypes.includes('all') || selectedTypes.includes(event.eventType);
    const searchMatch = !searchQuery ||
      event.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.studentName?.toLowerCase().includes(searchQuery.toLowerCase());
    return typeMatch && searchMatch;
  });

  // Get upcoming events
  const upcomingEvents = filteredEvents
    .filter(event => new Date(event.startTime) >= new Date())
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const displayedUpcomingEvents = showAllUpcoming ? upcomingEvents : upcomingEvents.slice(0, 10);

  // Month View
  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    const weeks = [];

    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return (
      <Box>
        {/* Day Headers */}
        <Grid container sx={{ mb: 1 }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <Grid item sx={{ width: '14.28%', minWidth: 0 }} key={day}>
              <Box sx={{ p: 2, textAlign: 'center', fontWeight: 700, borderBottom: '2px solid', borderColor: 'divider', color: 'text.primary' }}>
                {day}
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Calendar Grid */}
        {weeks.map((week, weekIdx) => (
          <Grid container key={weekIdx} sx={{ mb: 1 }}>
            {week.map((day, dayIdx) => {
              const dayEvents = filteredEvents.filter(event =>
                isSameDay(parseISO(event.startTime), day)
              );

              return (
                <Grid item sx={{ width: '14.28%', minWidth: 0 }} key={dayIdx}>
                  <Paper
                    elevation={0}
                    sx={(theme) => ({
                      ...BORDERS.card(theme),
                      minHeight: 160,
                      p: 2,
                      backgroundColor: !isSameMonth(day, currentDate)
                        ? theme.palette.action.hover
                        : isSameDay(day, new Date())
                        ? theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(27, 54, 93, 0.05)'
                        : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: theme.palette.mode === 'dark' ? '0 4px 12px rgba(96, 165, 250, 0.1)' : '0 2px 8px rgba(0, 0, 0, 0.1)'
                      }
                    })}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: isSameDay(day, new Date()) ? 'primary.main' : 'text.primary' }}>
                      {format(day, 'd')}
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      {dayEvents.slice(0, 4).map((event, idx) => (
                        <Chip
                          key={idx}
                          label={event.title}
                          size="small"
                          color={getEventColor(event.eventType)}
                          sx={{ mb: 0.75, width: '100%', justifyContent: 'flex-start', fontSize: '0.75rem' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditEvent(event);
                          }}
                        />
                      ))}
                      {dayEvents.length > 4 && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                          +{dayEvents.length - 4} more
                        </Typography>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        ))}
      </Box>
    );
  };

  // List View
  const renderListView = () => {
    const upcomingEvents = filteredEvents
      .filter(event => new Date(event.startTime) >= new Date())
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

    return (
      <Box>
        {upcomingEvents.length === 0 ? (
          <Paper sx={(theme) => ({ ...BORDERS.card(theme), p: 4, textAlign: 'center' })}>
            <Typography variant="body1" color="text.secondary">
              No upcoming events scheduled
            </Typography>
          </Paper>
        ) : (
          upcomingEvents.map((event) => (
            <Paper
              key={event._id}
              elevation={0}
              sx={(theme) => ({
                ...BORDERS.card(theme),
                p: 2,
                mb: 2,
                '&:hover': {
                  boxShadow: 2
                }
              })}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Chip label={event.eventType} size="small" color={getEventColor(event.eventType)} />
                    <Typography variant="h6">{event.title}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {format(parseISO(event.startTime), 'MMM d, yyyy • h:mm a')} - {format(parseISO(event.endTime), 'h:mm a')}
                  </Typography>
                  {event.studentName && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                      <PersonIcon fontSize="small" />
                      <Typography variant="body2">{event.studentName}</Typography>
                    </Box>
                  )}
                  {event.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon fontSize="small" />
                      <Typography variant="body2">{event.location}</Typography>
                    </Box>
                  )}
                  {event.meetingLink && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <VideoCallIcon fontSize="small" />
                      <Typography variant="body2" component="a" href={event.meetingLink} target="_blank">
                        Join Meeting
                      </Typography>
                    </Box>
                  )}
                </Box>
                <Box>
                  <IconButton size="small" onClick={() => handleEditEvent(event)} aria-label="Edit event">
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDeleteEvent(event._id)} aria-label="Delete event">
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            </Paper>
          ))
        )}
      </Box>
    );
  };

  if (loading && events.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      {/* Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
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
                <CalendarMonth sx={{ fontSize: 48, color: theme.palette.mode === 'dark' ? '#60A5FA' : '#fff' }} />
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
                  Counselor Calendar
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.95)',
                    fontWeight: 400
                  }}
                >
                  Schedule and manage student counseling sessions
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  resetForm();
                  setDialogOpen(true);
                }}
                aria-label="Create new event"
                sx={{
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.9)' : 'rgba(255, 255, 255, 0.95)',
                  color: theme.palette.mode === 'dark' ? '#0A0E1A' : 'primary.main',
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 3,
                  '&:hover': {
                    bgcolor: theme.palette.mode === 'dark' ? '#60A5FA' : '#fff',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                New Event
              </Button>

              {/* View Toggle */}
              <ToggleButtonGroup
                value={view}
                exclusive
                onChange={(e, newView) => newView && setView(newView)}
                size="small"
                sx={{
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : 'rgba(255, 255, 255, 0.9)',
                  borderRadius: 2,
                  '& .MuiToggleButton-root': {
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                    border: 'none',
                    borderRadius: 2,
                    fontWeight: 600,
                    '&.Mui-selected': {
                      bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.3)' : 'rgba(102, 126, 234, 0.15)',
                      color: theme.palette.mode === 'dark' ? '#60A5FA' : '#667eea'
                    }
                  }
                }}
              >
                <ToggleButton value="month">
                  <CalendarMonth sx={{ mr: 0.5 }} />
                  Month
                </ToggleButton>
                <ToggleButton value="list">
                  <ListIcon sx={{ mr: 0.5 }} />
                  List
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, pb: 6 }}>
        {/* Search and Filters */}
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
          {/* Icon Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 3,
              pb: 2,
              borderBottom: '1px solid',
              borderColor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'divider'
            }}
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                background: theme.palette.mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.2) 0%, rgba(52, 211, 153, 0.2) 100%)'
                  : 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Search sx={{ fontSize: 28, color: theme.palette.mode === 'dark' ? '#60A5FA' : '#667eea' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.mode === 'dark' ? '#fff' : 'text.primary' }}>
                Filter Sessions
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Search and filter your counseling sessions
              </Typography>
            </Box>
          </Box>

          {/* Search Field */}
          <TextField
            fullWidth
            placeholder="Search sessions or student names..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(10, 14, 26, 0.4)' : 'grey.50'
              }
            }}
          />

          {/* Filter Chips */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label="All Sessions"
              onClick={() => handleTypeToggle('all')}
              color={selectedTypes.includes('all') ? 'primary' : 'default'}
              variant={selectedTypes.includes('all') ? 'filled' : 'outlined'}
              size="small"
            />
            <Chip
              label="Sessions"
              onClick={() => handleTypeToggle('session')}
              color={selectedTypes.includes('session') ? 'primary' : 'default'}
              variant={selectedTypes.includes('session') ? 'filled' : 'outlined'}
              size="small"
            />
            <Chip
              label="Meetings"
              onClick={() => handleTypeToggle('meeting')}
              color={selectedTypes.includes('meeting') ? 'primary' : 'default'}
              variant={selectedTypes.includes('meeting') ? 'filled' : 'outlined'}
              size="small"
            />
            <Chip
              label="Blocked Time"
              onClick={() => handleTypeToggle('blocked')}
              color={selectedTypes.includes('blocked') ? 'primary' : 'default'}
              variant={selectedTypes.includes('blocked') ? 'filled' : 'outlined'}
              size="small"
            />
          </Box>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Two-Column Layout */}
        <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
          <Grid container spacing={3}>
            {/* Main Calendar */}
            <Grid size={{ xs: 12, lg: view === 'month' ? 8 : 12 }}>
              <Paper elevation={0} sx={(theme) => ({ ...BORDERS.card(theme), p: 2 })}>
                {view === 'month' && renderMonthView()}
                {view === 'list' && renderListView()}
              </Paper>
            </Grid>

            {/* Sidebar */}
            {view === 'month' && (
              <Grid size={{ xs: 12, lg: 4 }}>
                {upcomingEvents.length > 0 ? (
                  <Paper
                    sx={{
                      p: 3,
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
                            p: 1,
                            borderRadius: 2,
                            background: theme.palette.mode === 'dark'
                              ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.2) 0%, rgba(52, 211, 153, 0.2) 100%)'
                              : 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <EventIcon sx={{ fontSize: 24, color: theme.palette.mode === 'dark' ? '#60A5FA' : '#667eea' }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          Upcoming Sessions ({upcomingEvents.length})
                        </Typography>
                      </Box>
                      {upcomingEvents.length > 10 && (
                        <Button
                          size="small"
                          onClick={() => setShowAllUpcoming(!showAllUpcoming)}
                          endIcon={showAllUpcoming ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600
                          }}
                        >
                          {showAllUpcoming ? 'Show Less' : 'View All'}
                        </Button>
                      )}
                    </Box>

                    <Box sx={{ maxHeight: showAllUpcoming ? 'none' : 600, overflowY: 'auto' }}>
                      {displayedUpcomingEvents.map((event) => (
                        <Paper
                          key={event._id}
                          elevation={0}
                          sx={(theme) => ({
                            ...BORDERS.card(theme),
                            p: 2,
                            mb: 2,
                            '&:hover': {
                              boxShadow: 2,
                              cursor: 'pointer'
                            }
                          })}
                          onClick={() => handleEditEvent(event)}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Chip
                              label={event.eventType}
                              size="small"
                              color={getEventColor(event.eventType)}
                            />
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, flex: 1 }}>
                              {event.title}
                            </Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {format(parseISO(event.startTime), 'MMM d, yyyy • h:mm a')}
                          </Typography>
                          {event.studentName && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <PersonIcon fontSize="small" />
                              <Typography variant="caption">{event.studentName}</Typography>
                            </Box>
                          )}
                        </Paper>
                      ))}
                    </Box>
                  </Paper>
                ) : (
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      textAlign: 'center',
                      bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : '#fff',
                      border: theme.palette.mode === 'dark' ? '1px solid rgba(96, 165, 250, 0.1)' : '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <EventIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1, opacity: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      No upcoming sessions
                    </Typography>
                  </Paper>
                )}
              </Grid>
            )}
          </Grid>
        </Box>
      </Box>

      {/* Event Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          resetForm();
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="event-dialog-title"
      >
        <DialogTitle id="event-dialog-title">
          {selectedEvent ? 'Edit Event' : 'Create New Event'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
              required
              aria-label="Event title"
            />

            <TextField
              select
              label="Event Type"
              value={formData.eventType}
              onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
              fullWidth
              required
              aria-label="Event type"
            >
              <MenuItem value="session">Counseling Session</MenuItem>
              <MenuItem value="meeting">Meeting</MenuItem>
              <MenuItem value="blocked">Blocked Time</MenuItem>
            </TextField>

            {formData.eventType === 'session' && (
              <TextField
                select
                label="Student"
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                fullWidth
                aria-label="Select student"
              >
                <MenuItem value="">None</MenuItem>
                {students.map(student => (
                  <MenuItem key={student.id} value={student.id}>
                    {student.name} ({student.rollNumber})
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Start Time"
              type="datetime-local"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              aria-label="Event start time"
            />

            <TextField
              label="End Time"
              type="datetime-local"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              aria-label="Event end time"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.isOnline}
                  onChange={(e) => setFormData({ ...formData, isOnline: e.target.checked })}
                />
              }
              label="Online Meeting"
            />

            {formData.isOnline ? (
              <TextField
                label="Meeting Link"
                value={formData.meetingLink}
                onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                fullWidth
                placeholder="https://meet.google.com/..."
                aria-label="Meeting link"
              />
            ) : (
              <TextField
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                fullWidth
                placeholder="Room 301, Counseling Office"
                aria-label="Event location"
              />
            )}

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
              aria-label="Event description"
            />

            <TextField
              label="Notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="Private notes (not visible to students)"
              aria-label="Private notes"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDialogOpen(false); resetForm(); }}>
            Cancel
          </Button>
          <Button onClick={handleCreateEvent} variant="contained">
            {selectedEvent ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
