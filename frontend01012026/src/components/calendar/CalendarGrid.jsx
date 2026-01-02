import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Grid,
  Chip
} from '@mui/material';
import { ChevronLeft, ChevronRight, Circle } from '@mui/icons-material';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns';

const CalendarGrid = ({ currentDate, events, onDateClick, onMonthChange }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Pad the start of the month
  const startDayOfWeek = monthStart.getDay();
  const paddedDays = [
    ...Array(startDayOfWeek).fill(null),
    ...days
  ];

  const getEventsForDay = (date) => {
    return events.filter(event =>
      isSameDay(new Date(event.startTime || event.date), date)
    );
  };


  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() - 1);
    onMonthChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + 1);
    onMonthChange(newDate);
  };

  return (
    <Paper sx={{ p: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {format(currentDate, 'MMMM yyyy')}
        </Typography>
        <Box>
          <IconButton onClick={handlePrevMonth}>
            <ChevronLeft />
          </IconButton>
          <IconButton onClick={handleNextMonth}>
            <ChevronRight />
          </IconButton>
        </Box>
      </Box>

      {/* Week days header */}
      <Grid container spacing={1} sx={{ mb: 1 }}>
        {weekDays.map(day => (
          <Grid key={day} size={{ xs: 12/7 }}>
            <Typography
              variant="caption"
              align="center"
              display="block"
              sx={{ fontWeight: 600, color: 'text.secondary' }}
            >
              {day}
            </Typography>
          </Grid>
        ))}
      </Grid>

      {/* Calendar days */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {paddedDays.map((day, index) => {
          if (!day) {
            return <Box key={`empty-${index}`} sx={{ flex: '1 1 calc(14.28% - 8px)', minWidth: '80px' }} />;
          }

          const dayEvents = getEventsForDay(day);
          const isCurrentDay = isToday(day);

          return (
            <Box key={day.toISOString()} sx={{ flex: '1 1 calc(14.28% - 8px)', minWidth: '80px' }}>
              <Box
                onClick={() => onDateClick(day)}
                sx={{
                  aspectRatio: '1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  p: 0.5,
                  border: 1,
                  borderColor: isCurrentDay ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  cursor: 'pointer',
                  bgcolor: isCurrentDay ? 'primary.light' : 'background.paper',
                  '&:hover': {
                    bgcolor: 'action.hover'
                  },
                  transition: 'all 0.2s'
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: isCurrentDay ? 700 : 400,
                    color: isCurrentDay ? 'primary.contrastText' : 'text.primary'
                  }}
                >
                  {format(day, 'd')}
                </Typography>
                
                {/* Event indicators */}
                {dayEvents.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                    {dayEvents.slice(0, 3).map((event, idx) => (
                      <Circle
                        key={idx}
                        sx={{
                          fontSize: 6,
                          color: event.type === 'Interview' ? 'success.main' :
                                event.type === 'Drive' ? 'primary.main' :
                                event.type === 'Deadline' ? 'error.main' : 'info.main'
                        }}
                      />
                    ))}
                    {dayEvents.length > 3 && (
                      <Typography variant="caption" sx={{ fontSize: 8 }}>
                        +{dayEvents.length - 3}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
};

export default CalendarGrid;
