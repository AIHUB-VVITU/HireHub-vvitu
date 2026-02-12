import {
  Paper,
  Typography,
  Box
} from '@mui/material';
import { format, isSameDay } from 'date-fns';

const DayView = ({ currentDate, events }) => {
  const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 8 PM

  const getEventsForHour = (hour) => {
    return events.filter(event => {
      if (!isSameDay(new Date(event.date), currentDate)) return false;
      if (!event.time) return false;
      
      const eventHour = parseInt(event.time.split(':')[0]);
      return eventHour === hour;
    });
  };

  const allDayEvents = events.filter(event =>
    isSameDay(new Date(event.date), currentDate) && !event.time
  );

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        {format(currentDate, 'EEEE, MMMM dd, yyyy')}
      </Typography>

      {/* All-day events */}
      {allDayEvents.length > 0 && (
        <Box sx={{ mb: 2, p: 1, bgcolor: 'background.default', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary" gutterBottom>
            All Day
          </Typography>
          {allDayEvents.map((event, idx) => (
            <Box
              key={idx}
              sx={{
                p: 1,
                mb: 0.5,
                bgcolor: event.type === 'Interview' ? 'success.light' :
                        event.type === 'Drive' ? 'primary.light' :
                        event.type === 'Deadline' ? 'error.light' : 'info.light',
                borderRadius: 0.5
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {event.title}
              </Typography>
              {event.description && (
                <Typography variant="caption">
                  {event.description}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}

      {/* Hour slots */}
      <Box>
        {hours.map(hour => {
          const hourEvents = getEventsForHour(hour);
          return (
            <Box
              key={hour}
              sx={{
                display: 'flex',
                minHeight: 80,
                borderTop: 1,
                borderColor: 'divider'
              }}
            >
              {/* Time label */}
              <Box
                sx={{
                  width: 100,
                  flexShrink: 0,
                  p: 1,
                  bgcolor: 'background.default'
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {hour % 12 || 12}:00 {hour < 12 ? 'AM' : 'PM'}
                </Typography>
              </Box>

              {/* Events */}
              <Box sx={{ flexGrow: 1, p: 1 }}>
                {hourEvents.map((event, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      p: 1.5,
                      mb: 1,
                      bgcolor: event.type === 'Interview' ? 'success.light' :
                              event.type === 'Drive' ? 'primary.light' :
                              event.type === 'Deadline' ? 'error.light' : 'info.light',
                      borderRadius: 1,
                      borderLeft: 4,
                      borderColor: event.type === 'Interview' ? 'success.main' :
                                  event.type === 'Drive' ? 'primary.main' :
                                  event.type === 'Deadline' ? 'error.main' : 'info.main'
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {event.title}
                    </Typography>
                    <Typography variant="caption" display="block">
                      {event.time}
                    </Typography>
                    {event.location && (
                      <Typography variant="caption" display="block" color="text.secondary">
                        📍 {event.location}
                      </Typography>
                    )}
                    {event.description && (
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {event.description}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
};

export default DayView;
