// ICS (iCalendar) export utility
// Generates .ics files for importing into Google Calendar, Outlook, etc.

export const generateICS = (event) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const escapeString = (str) => {
    if (!str) return '';
    return str.replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  };

  const dtStart = formatDate(event.startTime);
  const dtEnd = formatDate(event.endTime);
  const dtStamp = formatDate(new Date().toISOString());

  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Placement Dashboard//Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event._id}@placement-dashboard.vvit.edu`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeString(event.title)}`,
    `DESCRIPTION:${escapeString(event.description)}`,
  ];

  if (event.location) {
    icsContent.push(`LOCATION:${escapeString(event.location)}`);
  }

  if (event.onlineMeeting?.joinUrl) {
    icsContent.push(`URL:${event.onlineMeeting.joinUrl}`);
  }

  if (event.organizer) {
    icsContent.push(`ORGANIZER;CN=${escapeString(event.organizer.name)}:MAILTO:noreply@vvit.edu`);
  }

  // Add attendees
  if (event.attendees && event.attendees.length > 0) {
    event.attendees.forEach(attendee => {
      if (attendee.email) {
        icsContent.push(`ATTENDEE;CN=${escapeString(attendee.name)};RSVP=TRUE:MAILTO:${attendee.email}`);
      }
    });
  }

  // Add reminders
  if (event.reminders && event.reminders.length > 0) {
    event.reminders.forEach(minutes => {
      icsContent.push('BEGIN:VALARM');
      icsContent.push('TRIGGER:-PT' + minutes + 'M');
      icsContent.push('ACTION:DISPLAY');
      icsContent.push(`DESCRIPTION:Reminder: ${escapeString(event.title)}`);
      icsContent.push('END:VALARM');
    });
  }

  // Add recurrence rule if present
  if (event.recurrence?.rule) {
    icsContent.push(`RRULE:${event.recurrence.rule}`);
  }

  // Add categories
  if (event.categories && event.categories.length > 0) {
    icsContent.push(`CATEGORIES:${event.categories.join(',')}`);
  }

  icsContent.push('STATUS:CONFIRMED');
  icsContent.push('SEQUENCE:0');
  icsContent.push('END:VEVENT');
  icsContent.push('END:VCALENDAR');

  return icsContent.join('\r\n');
};

export const downloadICS = (event) => {
  const icsContent = generateICS(event);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  
  // Create filename from event title
  const filename = `${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${event._id}.ics`;
  link.setAttribute('download', filename);
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

// Generate Google Calendar URL
export const getGoogleCalendarUrl = (event) => {
  const formatDateForGoogle = (dateString) => {
    return new Date(dateString).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${formatDateForGoogle(event.startTime)}/${formatDateForGoogle(event.endTime)}`,
    details: event.description || '',
    location: event.location || '',
  });

  if (event.onlineMeeting?.joinUrl) {
    params.set('details', `${event.description || ''}\n\nJoin: ${event.onlineMeeting.joinUrl}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// Generate Outlook Calendar URL
export const getOutlookCalendarUrl = (event) => {
  const formatDateForOutlook = (dateString) => {
    return new Date(dateString).toISOString();
  };

  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: event.title,
    startdt: formatDateForOutlook(event.startTime),
    enddt: formatDateForOutlook(event.endTime),
    body: event.description || '',
    location: event.location || '',
  });

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
};
