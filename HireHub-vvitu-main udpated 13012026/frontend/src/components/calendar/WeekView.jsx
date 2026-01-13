import {
  Paper,
  Typography,
  Box,
  Grid
} from '@mui/material';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';

const WeekView = ({ currentDate, events, onDateClick }) => {
  const weekStart = startOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 8 PM

  const getEventsForDateTime = (date, hour) => {
    return events.filter(event => {
      if (!isSameDay(new Date(event.date), date)) return false;
      if (!event.time) return false;
      
      const eventHour = parseInt(event.time.split(':')[0]);
      return eventHour === hour;
    });
  };

  return (
    <Paper sx={{ p: 2, overflow: 'auto' }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Week of {format(weekStart, 'MMM dd, yyyy')}
      </Typography>

      <Box sx={{ display: 'flex', minWidth: 800 }}>
        {/* Time column */}
        <Box sx={{ width: 80, flexShrink: 0 }}>
          <Box sx={{ height: 50 }} /> {/* Header spacer */}
          {hours.map(hour => (
            <Box
              key={hour}
              sx={{
                height: 60,
                borderTop: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'flex-start',
                p: 0.5
              }}
            >
              <Typography variant="caption" color="text.secondary">
                {hour % 12 || 12}:00 {hour < 12 ? 'AM' : 'PM'}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Days columns */}
        <Box sx={{ flexGrow: 1, display: 'flex' }}>
          {weekDays.map((day, dayIndex) => (
            <Box key={dayIndex} sx={{ flex: 1, borderLeft: 1, borderColor: 'divider' }}>
              {/* Day header */}
              <Box
                sx={{
                  height: 50,
                  borderBottom: 2,
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'background.default'
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {format(day, 'EEE')}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {format(day, 'd')}
                </Typography>
              </Box>

              {/* Time slots */}
              {hours.map((hour, hourIndex) => {
                const dayEvents = getEventsForDateTime(day, hour);
                return (
                  <Box
                    key={hourIndex}
                    sx={{
                      height: 60,
                      borderTop: 1,
                      borderColor: 'divider',
                      p: 0.5,
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                    onClick={() => onDateClick(day)}
                  >
                    {dayEvents.map((event, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          bgcolor: event.type === 'Interview' ? 'success.light' :
                                  event.type === 'Drive' ? 'primary.light' :
                                  event.type === 'Deadline' ? 'error.light' : 'info.light',
                          p: 0.5,
                          borderRadius: 0.5,
                          mb: 0.5,
                          overflow: 'hidden'
                        }}
                      >
                        <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>
                          {event.title}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
};

export default WeekView;
