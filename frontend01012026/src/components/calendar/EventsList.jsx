import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Box,
  Chip
} from '@mui/material';
import {
  Event,
  Business,
  AccessTime,
  LocationOn,
  EventAvailable
} from '@mui/icons-material';
import { format, isSameDay } from 'date-fns';

const EventsList = ({ events, selectedDate }) => {
  const filteredEvents = events
    .filter(event =>
      isSameDay(new Date(event.startTime || event.date), selectedDate)
    )
    .sort((a, b) => {
      if (!a.time || !b.time) return 0;
      return a.time.localeCompare(b.time);
    });

  const getTypeColor = (type) => {
    const colors = {
      Interview: 'success',
      Drive: 'primary',
      Deadline: 'error',
      Announcement: 'warning',
      Other: 'info'
    };
    return colors[type] || 'default';
  };

  const getIcon = (type) => {
    const icons = {
      Interview: <Event color="success" />,
      Drive: <Business color="primary" />,
      Deadline: <AccessTime color="error" />,
      Announcement: <EventAvailable color="warning" />
    };
    return icons[type] || <Event />;
  };

  if (filteredEvents.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Event sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
        <Typography variant="body2" color="text.secondary">
          No events scheduled for this day
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Events on {format(selectedDate, 'MMMM dd, yyyy')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {filteredEvents.length}{' '}
          {filteredEvents.length === 1 ? 'event' : 'events'}
        </Typography>
      </Box>

      <List>
        {filteredEvents.map((event) => (
          <ListItem
            key={event.id || `${event.type}-${event.startTime}`}
            sx={{
              borderLeft: 4,
              borderColor: `${getTypeColor(event.type)}.main`,
              '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <ListItemIcon>{getIcon(event.type)}</ListItemIcon>

            <ListItemText
              primary={
                <Box
                  component="span"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <Typography
                    component="span"
                    variant="subtitle1"
                    sx={{ fontWeight: 600 }}
                  >
                    {event.title}
                  </Typography>

                  <Chip
                    label={event.type}
                    size="small"
                    color={getTypeColor(event.type)}
                  />
                </Box>
              }
              secondary={
                <Box component="span">
                  {event.time && (
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                      display="block"
                    >
                      {event.time}
                    </Typography>
                  )}

                  {event.location && (
                    <Typography
                      component="span"
                      variant="caption"
                      display="flex"
                      alignItems="center"
                      gap={0.5}
                    >
                      <LocationOn sx={{ fontSize: 14 }} />
                      {event.location}
                    </Typography>
                  )}

                  {event.company && (
                    <Typography
                      component="span"
                      variant="caption"
                      display="flex"
                      alignItems="center"
                      gap={0.5}
                    >
                      <Business sx={{ fontSize: 14 }} />
                      {event.company}
                    </Typography>
                  )}

                  {event.description && (
                    <Typography
                      component="span"
                      variant="caption"
                      display="block"
                      sx={{ mt: 0.5 }}
                    >
                      {event.description}
                    </Typography>
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default EventsList;
