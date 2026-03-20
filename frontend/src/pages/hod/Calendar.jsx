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
  Business as BusinessIcon,
  Gavel as GavelIcon,
  LocationOn as LocationOnIcon,
  School as SchoolIcon,
  Cable as CableOutlined,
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
  getHODEvents,
  createHODEvent,
  updateHODEvent,
  deleteHODEvent,
  getHODDrivesWithSchedules
} from '../../services/hodService';

export default function HODCalendar() {
  const theme = useTheme();
  const [view, setView] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [drives, setDrives] = useState([]);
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
    eventType: 'interview',
    startTime: '',
    endTime: '',
    location: '',
    driveId: '',
    companyName: '',
    interviewType: '',
    interviewRound: '',
    venues: '',
    coordinators: '',
    notes: ''
  });

  useEffect(() => {
    fetchEvents();
    fetchDrives();
  }, [currentDate]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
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

      const data = await getHODEvents({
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

  const fetchDrives = async () => {
    try {
      const data = await getHODDrivesWithSchedules();
      setDrives(data.drives || []);
    } catch (error) {
      console.error('Error fetching drives:', error);
    }
  };

  const handleCreateEvent = async () => {
    try {
      if (!formData.title || !formData.startTime || !formData.endTime) {
        toast.error('Please fill in all required fields');
        return;
      }

      const payload = {
        ...formData,
        venues: formData.venues ? formData.venues.split(',').map(v => v.trim()) : [],
        coordinators: formData.coordinators ? formData.coordinators.split(',').map(c => c.trim()) : []
      };

      if (selectedEvent) {
        await updateHODEvent(selectedEvent._id, payload);
        toast.success('Event updated successfully');
      } else {
        await createHODEvent(payload);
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
      await deleteHODEvent(eventId);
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
      driveId: event.driveId || '',
      companyName: event.companyName || '',
      interviewType: event.interviewType || '',
      interviewRound: event.interviewRound || '',
      venues: Array.isArray(event.venues) ? event.venues.join(', ') : '',
      coordinators: Array.isArray(event.coordinators) ? event.coordinators.join(', ') : '',
      notes: event.notes || ''
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setSelectedEvent(null);
    setFormData({
      title: '',
      description: '',
      eventType: 'interview',
      startTime: '',
      endTime: '',
      location: '',
      driveId: '',
      companyName: '',
      interviewType: '',
      interviewRound: '',
      venues: '',
      coordinators: '',
      notes: ''
    });
  };

  const getEventColor = (eventType) => {
    const colors = {
      interview: 'primary',
      deadline: 'error',
      meeting: 'secondary',
      important: 'warning'
    };
    return colors[eventType] || 'default';
  };

  const getEventIcon = (eventType) => {
    switch (eventType) {
      case 'interview':
        return <GavelIcon fontSize="small" />;
      case 'deadline':
        return <CalendarMonth fontSize="small" />;
      case 'meeting':
        return <BusinessIcon fontSize="small" />;
      case 'important':
        return <SchoolIcon fontSize="small" />;
      default:
        return null;
    }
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
      event.companyName?.toLowerCase().includes(searchQuery.toLowerCase());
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
                          icon={getEventIcon(event.eventType)}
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
                  {event.companyName && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                      <BusinessIcon fontSize="small" />
                      <Typography variant="body2">{event.companyName}</Typography>
                    </Box>
                  )}
                  {event.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                      <LocationOnIcon fontSize="small" />
                      <Typography variant="body2">{event.location}</Typography>
                    </Box>
                  )}
                  {event.interviewType && (
                    <Typography variant="caption" color="text.secondary">
                      Type: {event.interviewType}
                    </Typography>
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
                  Department Calendar
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.95)',
                    fontWeight: 400
                  }}
                >
                  Manage placement drives, interviews, and department events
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
                Filter Events
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Search and filter department events
              </Typography>
            </Box>
          </Box>

          {/* Search Field */}
          <TextField
            fullWidth
            placeholder="Search events or companies..."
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
              label="All Events"
              onClick={() => handleTypeToggle('all')}
              color={selectedTypes.includes('all') ? 'primary' : 'default'}
              variant={selectedTypes.includes('all') ? 'filled' : 'outlined'}
              size="small"
            />
            <Chip
              label="Interviews"
              onClick={() => handleTypeToggle('interview')}
              color={selectedTypes.includes('interview') ? 'primary' : 'default'}
              variant={selectedTypes.includes('interview') ? 'filled' : 'outlined'}
              size="small"
            />
            <Chip
              label="Deadlines"
              onClick={() => handleTypeToggle('deadline')}
              color={selectedTypes.includes('deadline') ? 'primary' : 'default'}
              variant={selectedTypes.includes('deadline') ? 'filled' : 'outlined'}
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
              label="Important"
              onClick={() => handleTypeToggle('important')}
              color={selectedTypes.includes('important') ? 'primary' : 'default'}
              variant={selectedTypes.includes('important') ? 'filled' : 'outlined'}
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
                          Upcoming Events ({upcomingEvents.length})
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
                              icon={getEventIcon(event.eventType)}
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
                          {event.companyName && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <BusinessIcon fontSize="small" />
                              <Typography variant="caption">{event.companyName}</Typography>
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
                      No upcoming events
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
              <MenuItem value="interview">Interview Schedule</MenuItem>
              <MenuItem value="deadline">Deadline</MenuItem>
              <MenuItem value="meeting">Department Meeting</MenuItem>
              <MenuItem value="important">Important Date</MenuItem>
            </TextField>

            {formData.eventType === 'interview' && (
              <>
                <TextField
                  select
                  label="Drive"
                  value={formData.driveId}
                  onChange={(e) => {
                    const selectedDrive = drives.find(d => d._id === e.target.value);
                    setFormData({
                      ...formData,
                      driveId: e.target.value,
                      companyName: selectedDrive?.companyName || ''
                    });
                  }}
                  fullWidth
                  aria-label="Select drive"
                >
                  <MenuItem value="">Select a drive</MenuItem>
                  {drives.map(drive => (
                    <MenuItem key={drive._id} value={drive._id}>
                      {drive.companyName}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Interview Type"
                  value={formData.interviewType}
                  onChange={(e) => setFormData({ ...formData, interviewType: e.target.value })}
                  fullWidth
                  placeholder="Written, Group Discussion, Technical, HR"
                  aria-label="Interview type"
                />

                <TextField
                  label="Round Number"
                  value={formData.interviewRound}
                  onChange={(e) => setFormData({ ...formData, interviewRound: e.target.value })}
                  fullWidth
                  placeholder="Round 1, Round 2, etc."
                  aria-label="Interview round"
                />

                <TextField
                  label="Venues (comma-separated)"
                  value={formData.venues}
                  onChange={(e) => setFormData({ ...formData, venues: e.target.value })}
                  fullWidth
                  placeholder="Room 101, Hall A, Lab 2"
                  aria-label="Interview venues"
                />

                <TextField
                  label="Coordinators (comma-separated)"
                  value={formData.coordinators}
                  onChange={(e) => setFormData({ ...formData, coordinators: e.target.value })}
                  fullWidth
                  placeholder="Dr. Smith, Prof. Johnson"
                  aria-label="Event coordinators"
                />
              </>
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

            <TextField
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              fullWidth
              placeholder="Room 301, Main Hall"
              aria-label="Event location"
            />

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
              placeholder="Additional notes and details"
              aria-label="Event notes"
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
