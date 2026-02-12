import { useState, useMemo } from 'react';
import { Container, Typography, Box, Paper, Grid, Tabs, Tab } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { driveService } from '../../services/driveService';
import { applicationService } from '../../services/applicationService';
import { studentService } from '../../services/studentService';
import { checkEligibility } from '../../utils/eligibilityChecker';
import DriveList from '../../components/drives/DriveList';
import DriveFilters from '../../components/drives/DriveFilters';

const ActiveDrives = () => {
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    branch: 'All',
    location: 'All',
    minCtc: 0,
    maxCtc: 50,
    showOnlyEligible: false,
    showExpired: false,
    applicationStatus: 'all', // all, applied, notApplied
    sortBy: 'deadline', // deadline, ctcHigh, ctcLow, recent
    datePosted: 'all' // all, today, lastWeek, lastMonth
  });

  // Fetch student profile for accurate eligibility checks
  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  // Fetch drives with backend filtering
  const driveParams = useMemo(() => {
    const params = {};
    
    // Backend filters
    if (filters.minCtc > 0) params.min_ctc = filters.minCtc;
    if (filters.maxCtc < 50) params.max_ctc = filters.maxCtc;
    if (filters.location !== 'All') params.location = filters.location;
    if (filters.showOnlyEligible) params.filter_eligible = true;
    
    if (process.env.NODE_ENV === 'development') {
      console.log('[ActiveDrives] Drive params:', params);
      console.log('[ActiveDrives] Show only eligible:', filters.showOnlyEligible);
    }
    
    return params;
  }, [filters]);

  // Fetch ALL drives (without eligibility filter) for accurate total count
  const { data: totalDrivesData = [] } = useQuery({
    queryKey: ['drives-total'],
    queryFn: () => driveService.getAllDrives({}),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const { data: allDrives = [], isLoading: drivesLoading } = useQuery({
    queryKey: ['drives', driveParams],
    queryFn: () => driveService.getAllDrives(driveParams),
    onSuccess: (data) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[ActiveDrives] Fetched drives count:', data?.length || 0);
        console.log('[ActiveDrives] Filters active:', filters.showOnlyEligible);
      }
    }
  });

  // Fetch applications to show applied status
  const { data: applications = [] } = useQuery({
    queryKey: ['myApplications'],
    queryFn: applicationService.getMyApplications
  });

  const appliedDriveIds = applications.map(app => app.driveId);

  // Student info for eligibility (source of truth: profile data)
  const student = {
    branch: profile?.branch,
    cgpa: profile?.cgpa,
    backlogs: profile?.backlogs,
    year: profile?.year
  };

  // Filter and categorize drives
  const filteredDrives = useMemo(() => {
    let filtered = allDrives.filter(drive => {
      if (!drive) return false;

      // Search filter
      if (filters.search) {
        const search = filters.search.toLowerCase();
        const company = (drive.company || '').toLowerCase();
        const role = (drive.role || '').toLowerCase();
        if (!company.includes(search) && !role.includes(search)) {
          return false;
        }
      }

      // Branch filter
      if (filters.branch !== 'All') {
        const branches = drive.eligibilityCriteria?.branches || [];
        if (!branches.includes(filters.branch)) {
          return false;
        }
      }

      // Location filter
      if (filters.location !== 'All') {
        const driveLocations = Array.isArray(drive.location) ? drive.location : [drive.location || ''];
        if (!driveLocations.some(loc => loc === filters.location)) {
          return false;
        }
      }

      // CTC filter
      const ctc = drive.ctc || 0;
      if (ctc < filters.minCtc || ctc > filters.maxCtc) {
        return false;
      }

      // Eligibility filter - SKIP frontend filtering when backend already filtered
      // When showOnlyEligible=true, backend filters via filter_eligible=true
      // So we trust backend results and don't double-filter here
      // (Backend filtering is more reliable as it uses actual profile data from DB)

      // Expired filter
      if (!filters.showExpired && drive.isExpired) {
        return false;
      }

      // Date posted filter
      if (filters.datePosted !== 'all' && drive.postedDate) {
        const now = new Date();
        const postedDate = new Date(drive.postedDate);
        const daysDiff = Math.floor((now - postedDate) / (1000 * 60 * 60 * 24));
        
        if (filters.datePosted === 'today' && daysDiff > 0) return false;
        if (filters.datePosted === 'lastWeek' && daysDiff > 7) return false;
        if (filters.datePosted === 'lastMonth' && daysDiff > 30) return false;
      }

      return true;
    });

    // Application status filter
    if (filters.applicationStatus === 'applied') {
      filtered = filtered.filter(d => appliedDriveIds.includes(d.id));
    } else if (filters.applicationStatus === 'notApplied') {
      filtered = filtered.filter(d => !appliedDriveIds.includes(d.id));
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'deadline':
          return new Date(a.deadline) - new Date(b.deadline);
        case 'ctcHigh':
          return (b.ctc || 0) - (a.ctc || 0);
        case 'ctcLow':
          return (a.ctc || 0) - (b.ctc || 0);
        case 'recent':
          return new Date(b.postedDate) - new Date(a.postedDate);
        default:
          return 0;
      }
    });

    return filtered;
  }, [allDrives, filters, student]);

  // Categorize drives
  const activeDrives = filteredDrives.filter(d => d && !d.isExpired);
  const expiredDrives = filteredDrives.filter(d => d && d.isExpired);

  // Calculate total active drives from totalDrivesData (unfiltered count)
  const totalActiveCount = totalDrivesData.filter(d => d && !d.isExpired).length;

  const eligibleCount = activeDrives.filter(drive => 
    drive && drive.eligibilityCriteria && checkEligibility(student, drive.eligibilityCriteria).isEligible
  ).length;

  const handleClearFilters = () => {
    setFilters({
      search: '',
      branch: 'All',
      location: 'All',
      minCtc: 0,
      maxCtc: 50,
      showOnlyEligible: false,
      showExpired: false,
      applicationStatus: 'all',
      sortBy: 'deadline',
      datePosted: 'all'
    });
  };

  const getCurrentDrives = () => {
    switch (tabValue) {
      case 0: return activeDrives;
      case 1: return expiredDrives;
      default: return activeDrives;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
        Placement Drives
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Browse and apply to placement opportunities
      </Typography>

      {/* Statistics */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">{totalActiveCount}</Typography>
            <Typography variant="body2" color="text.secondary">Total Drives</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">{activeDrives.length}</Typography>
            <Typography variant="body2" color="text.secondary">Active</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="info.main">{appliedDriveIds.length}</Typography>
            <Typography variant="body2" color="text.secondary">Applied</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">{eligibleCount}</Typography>
            <Typography variant="body2" color="text.secondary">Eligible</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <DriveFilters 
        filters={filters} 
        onFilterChange={setFilters}
        onClearFilters={handleClearFilters}
      />

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="fullWidth"
        >
          <Tab label={`Active (${activeDrives.length})`} />
          <Tab label={`Expired (${expiredDrives.length})`} />
        </Tabs>
      </Paper>

      {/* Drive List */}
      <DriveList 
        drives={getCurrentDrives()} 
        appliedDrives={appliedDriveIds}
        applications={applications}
        isLoading={drivesLoading}
        filters={filters}
        onFilterChange={setFilters}
      />
    </Box>
  );
};

export default ActiveDrives;
