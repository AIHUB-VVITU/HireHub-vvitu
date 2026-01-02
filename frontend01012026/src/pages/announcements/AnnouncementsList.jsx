import { useState, useMemo } from 'react';
import { Box, Typography, Tabs, Tab, Grid } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { announcementService } from '../../services/announcementService';
import AnnouncementCard from '../../components/announcements/AnnouncementCard';
import AnnouncementFilters from '../../components/announcements/AnnouncementFilters';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';

const AnnouncementsList = () => {
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    priority: 'All',
    dateFrom: null,
    dateTo: null
  });

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: announcementService.getAllAnnouncements
  });

  const filteredAnnouncements = useMemo(() => {
    let filtered = announcements;

    // Tab filter (Unread/All)
    if (tabValue === 0) {
      filtered = filtered.filter(a => !a.isRead);
    }

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(a => {
        if (!a) return false;
        const title = (a.title || '').toLowerCase();
        const content = (a.content || '').toLowerCase();
        return title.includes(searchLower) || content.includes(searchLower);
      });
    }

    // Priority filter
    if (filters.priority !== 'All') {
      filtered = filtered.filter(a => a.priority === filters.priority);
    }

    // Date range filter
    if (filters.dateFrom) {
      filtered = filtered.filter(a => new Date(a.createdAt) >= filters.dateFrom);
    }
    if (filters.dateTo) {
      filtered = filtered.filter(a => new Date(a.createdAt) <= filters.dateTo);
    }

    // Sort by date (newest first)
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [announcements, tabValue, filters]);

  const unreadCount = announcements.filter(a => !a.isRead).length;

  if (isLoading) return <Loading />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
        Announcements
      </Typography>

      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
        <Tab label={`Unread (${unreadCount})`} />
        <Tab label={`All (${announcements.length})`} />
      </Tabs>

      <AnnouncementFilters
        filters={filters}
        onFilterChange={setFilters}
      />

      {filteredAnnouncements.length === 0 ? (
        <EmptyState
          title={tabValue === 0 ? 'No Unread Announcements' : 'No Announcements'}
          message={tabValue === 0 ? 'All caught up! Check back later for updates.' : 'No announcements found matching your filters.'}
        />
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 2 }}>
            Showing {filteredAnnouncements.length} {filteredAnnouncements.length === 1 ? 'announcement' : 'announcements'}
          </Typography>

          <Grid container spacing={3}>
            {filteredAnnouncements.map((announcement) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={announcement.id}>
                <AnnouncementCard announcement={announcement} />
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Box>
  );
};

export default AnnouncementsList;
