import { useState } from 'react';
import {
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Grid,
  Button
} from '@mui/material';
import { CalendarMonth, ViewWeek, ViewDay, Today } from '@mui/icons-material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { calendarService } from '../../services/calendarService';

import CalendarGrid from '../../components/calendar/CalendarGrid';
import EventsList from '../../components/calendar/EventsList';
import WeekView from '../../components/calendar/WeekView';
import DayView from '../../components/calendar/DayView';
import EventCard from '../../components/calendar/EventCard';
import Loading from '../../components/common/Loading';

const CalendarView = () => {
  const [viewMode, setViewMode] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['calendar-events'],
    queryFn: calendarService.getAllEvents
  });

  // ✅ RSVP handler with user feedback
  const handleRSVP = async (eventId, status) => {
    if (!eventId) {
      toast.error('Invalid event. Please try again.');
      return;
    }

    try {
      await calendarService.updateRSVP(eventId, status);
      toast.success(`Successfully marked as ${status}`);
      queryClient.invalidateQueries(['calendar-events']);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update RSVP');
    }
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  if (isLoading) return <Loading />;

  // Upcoming events
  const upcomingEvents = events
    .filter(event => new Date(event.startTime) >= new Date())
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    .slice(0, 5);

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Calendar
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<Today />}
            onClick={handleToday}
          >
            Today
          </Button>

          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, value) => value && setViewMode(value)}
            size="small"
          >
            <ToggleButton value="month">
              <CalendarMonth sx={{ mr: 0.5 }} />
              Month
            </ToggleButton>
            <ToggleButton value="week">
              <ViewWeek sx={{ mr: 0.5 }} />
              Week
            </ToggleButton>
            <ToggleButton value="day">
              <ViewDay sx={{ mr: 0.5 }} />
              Day
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Calendar */}
        <Grid size={{ xs: 12, lg: viewMode === 'month' ? 8 : 12 }}>
          {viewMode === 'month' && (
            <CalendarGrid
              currentDate={currentDate}
              events={events}
              onDateClick={setSelectedDate}
              onMonthChange={setCurrentDate}
            />
          )}

          {viewMode === 'week' && (
            <WeekView
              currentDate={currentDate}
              events={events}
              onDateClick={setSelectedDate}
            />
          )}

          {viewMode === 'day' && (
            <DayView currentDate={selectedDate} events={events} />
          )}
        </Grid>

        {/* Sidebar */}
        {viewMode === 'month' && (
          <Grid size={{ xs: 12, lg: 4 }}>
            <EventsList events={events} selectedDate={selectedDate} />

            {upcomingEvents.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Upcoming Events
                </Typography>

                <Grid container spacing={2}>
                  {upcomingEvents.map(event => (
                    <Grid size={{ xs: 12 }} key={event.id}>
                      <EventCard event={event} onRSVP={handleRSVP} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default CalendarView;
