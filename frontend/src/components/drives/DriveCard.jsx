import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, Typography, Chip, Button, Box, Stack, Divider, Grid, Paper, FormControl, Select, MenuItem, TextField, InputAdornment, Pagination, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { Business, LocationOn, CalendarToday, CheckCircle, Cancel, People, Visibility, Send, School, ExpandMore, ExpandLess, FilterList, Sort, Search } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDate, formatDateShort } from '../../utils/dateFormatter';
import { checkEligibility } from '../../utils/eligibilityChecker';
import { studentService } from '../../services/studentService';
import { driveService } from '../../services/driveService';
import ApplyModal from './ApplyModal';
import toast from 'react-hot-toast';
import { elevatedSurfaceStyle, interactiveLiftStyle } from '../../theme/designSystem';

const DriveCard = ({ drive, appliedDrives = [], applications = [], viewMode = 'grid', isExpanded = false, onToggle }) => {
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [liveViewedCount, setLiveViewedCount] = useState(null);
  const [hasSyncedViewCount, setHasSyncedViewCount] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilter, setStudentFilter] = useState('applied');
  const [studentSort, setStudentSort] = useState('name');
  const [studentPage, setStudentPage] = useState(1);
  const [updateSearch, setUpdateSearch] = useState('');
  const [updateSort, setUpdateSort] = useState('newest');
  const [selectedTimelineId, setSelectedTimelineId] = useState('');
  const queryClient = useQueryClient();

  // Fetch student profile once; React Query will cache across cards
  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  const isApplied = appliedDrives?.some(id => id === drive.id);

  // Check eligibility
  const student = {
    branch: profile?.branch,
    cgpa: profile?.cgpa,
    backlogs: profile?.backlogs,
    year: profile?.year
  };

  const eligibility = checkEligibility(student, drive.eligibilityCriteria);

  const eligibleCount = drive.transparencyMetrics?.eligibleCount || 0;
  const viewedCount = liveViewedCount ?? (drive.transparencyMetrics?.viewCount ?? drive.transparencyMetrics?.viewedCount ?? 0);
  const appliedCount = drive.transparencyMetrics?.appliedCount || 0;

  const { data: eligibleStudentsData, isFetching: isEligibleStudentsLoading } = useQuery({
    queryKey: ['drive-eligible-students', drive.id],
    queryFn: () => driveService.getEligibleStudents(drive.id),
    enabled: isExpanded && viewMode === 'list'
  });

  const { data: driveUpdatesData, isFetching: isDriveUpdatesLoading } = useQuery({
    queryKey: ['drive-updates', drive.id],
    queryFn: () => driveService.getDriveUpdates(drive.id),
    enabled: isExpanded && viewMode === 'list'
  });

  const eligibleStudents = Array.isArray(eligibleStudentsData?.students) ? eligibleStudentsData.students : [];

  const normalizedUpdates = useMemo(() => {
    const source = Array.isArray(driveUpdatesData) ? driveUpdatesData : (Array.isArray(drive?.updates) ? drive.updates : []);

    return source
      .map((update, index) => {
        const updateId = update?.id || update?._id || `local-update-${index}`;
        const createdAt = update?.createdAt || update?.timestamp || null;
        const content = update?.content || update?.description || '';
        const title = update?.title || '';

        return {
          id: String(updateId),
          createdAt,
          content,
          title,
          label: createdAt ? new Date(createdAt).toLocaleDateString('en-GB') : `Update ${index + 1}`
        };
      })
      .sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });
  }, [driveUpdatesData, drive?.updates]);

  const filteredSortedUpdates = useMemo(() => {
    const search = updateSearch.trim().toLowerCase();
    const filtered = normalizedUpdates.filter((item) => {
      if (!search) return true;
      return (item.title || '').toLowerCase().includes(search) || (item.content || '').toLowerCase().includes(search);
    });

    return [...filtered].sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return updateSort === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }, [normalizedUpdates, updateSearch, updateSort]);

  const filteredAndSortedStudents = useMemo(() => {
    const search = studentSearch.trim().toLowerCase();
    const filtered = eligibleStudents.filter((studentRow) => {
      const matchesSearch = !search
        || (studentRow.name || '').toLowerCase().includes(search)
        || (studentRow.rollno || '').toLowerCase().includes(search);
      if (!matchesSearch) return false;

      if (studentFilter === 'applied') return !!studentRow.hasApplied;
      if (studentFilter === 'not-applied') return !studentRow.hasApplied;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (studentSort === 'rollno') return (a.rollno || '').localeCompare(b.rollno || '');
      if (studentSort === 'branch') return (a.branch || '').localeCompare(b.branch || '');
      if (studentSort === 'status') return Number(!!b.hasApplied) - Number(!!a.hasApplied);
      return (a.name || '').localeCompare(b.name || '');
    });

    return sorted;
  }, [eligibleStudents, studentSearch, studentFilter, studentSort]);

  const rowsPerPage = 5;
  const paginatedStudents = filteredAndSortedStudents.slice((studentPage - 1) * rowsPerPage, studentPage * rowsPerPage);
  const emptyStudentRows = Math.max(0, rowsPerPage - paginatedStudents.length);

  const createdTimelineDate = drive.postedDate || drive.driveDate || drive.deadline;
  const timelineItems = useMemo(() => {
    const createdItem = {
      id: 'created',
      kind: 'created',
      createdAt: createdTimelineDate,
      label: `Created - ${formatDate(createdTimelineDate)}`
    };

    const updateItems = filteredSortedUpdates.map((item, index) => ({
      ...item,
      kind: 'update',
      label: `${item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB') : `Update ${index + 1}`}`
    }));

    if (updateSort === 'oldest') {
      return [createdItem, ...updateItems];
    }

    return [...updateItems, createdItem];
  }, [createdTimelineDate, filteredSortedUpdates, updateSort]);

  const selectedTimelineItem = timelineItems.find((item) => item.id === selectedTimelineId) || timelineItems[0] || null;
  const detailsTitle = selectedTimelineItem?.kind === 'update'
    ? (selectedTimelineItem.title || 'Drive Update')
    : 'Job Description';
  const detailsContent = selectedTimelineItem?.kind === 'update'
    ? (selectedTimelineItem.content || 'No content available for this update.')
    : (drive.description || 'No job description available.');

  useEffect(() => {
    setLiveViewedCount(null);
    setHasSyncedViewCount(false);
  }, [drive.id]);

  useEffect(() => {
    if (viewMode !== 'list' || !isExpanded || hasSyncedViewCount) {
      return;
    }

    let cancelled = false;

    const syncViewMetric = async () => {
      try {
        const latestDrive = await driveService.getDriveById(drive.id);
        const latestCount = latestDrive?.transparencyMetrics?.viewCount ?? latestDrive?.transparencyMetrics?.viewedCount;

        if (!cancelled && typeof latestCount === 'number') {
          setLiveViewedCount(latestCount);
          queryClient.invalidateQueries(['drives']);
        }
      } catch {
        // Keep current metric if sync fails.
      } finally {
        if (!cancelled) {
          setHasSyncedViewCount(true);
        }
      }
    };

    syncViewMetric();

    return () => {
      cancelled = true;
    };
  }, [viewMode, isExpanded, hasSyncedViewCount, drive.id, queryClient]);

  useEffect(() => {
    if (!isExpanded) {
      setSelectedTimelineId('');
      setStudentPage(1);
      return;
    }

    if (isDriveUpdatesLoading) {
      return;
    }

    if (timelineItems.length === 0) {
      setSelectedTimelineId('created');
      return;
    }

    const hasCurrent = selectedTimelineId && timelineItems.some((item) => item.id === selectedTimelineId);
    if (!hasCurrent) {
      setSelectedTimelineId(timelineItems[0].id);
    }
  }, [isExpanded, timelineItems, selectedTimelineId, isDriveUpdatesLoading, updateSort]);

  const createdDateDisplay = formatDate(drive.postedDate || drive.driveDate || drive.deadline);
  const updatedDateDisplay = normalizedUpdates[0]?.createdAt
    ? formatDate(normalizedUpdates[0].createdAt)
    : formatDate(drive.updatedAt || drive.postedDate || drive.driveDate || drive.deadline);

  const eligibleBranches = Array.isArray(drive.eligibilityCriteria?.branches)
    ? drive.eligibilityCriteria.branches.join(', ')
    : 'All Branches';

  const minCgpa = drive.eligibilityCriteria?.minCGPA ?? drive.eligibilityCriteria?.cgpa ?? 'N/A';
  const contactName = drive.contactPerson?.name || drive.contactName || 'N/A';
  const contactEmail = drive.contactPerson?.email || drive.contactEmail || 'N/A';
  const contactPhone = drive.contactPerson?.phone || drive.contactPhone || 'N/A';
  const contactRole = drive.contactPerson?.role || drive.contactDesignation || '';
  const deadlineDisplay = formatDateShort(drive.deadline || drive.driveDate);

  // Get primary location
  const primaryLocation = Array.isArray(drive.location) ? drive.location[0] : drive.location;
  const locationCount = Array.isArray(drive.location) ? drive.location.length : 1;

  // Application mutation - Fixed to use correct endpoint
  const applyMutation = useMutation({
    mutationFn: ({ driveId, ...applicationData }) => driveService.applyToDrive(driveId, applicationData),
    onSuccess: (data) => {
      toast.success('Application submitted successfully!');
      setApplyModalOpen(false);

      // Invalidate queries first
      queryClient.invalidateQueries(['myApplications']);
      queryClient.invalidateQueries(['drives']);
      queryClient.invalidateQueries(['eligible-students', drive.id]);

      // Redirect to application detail page if ID is returned
      // Increased timeout to ensure database write completes
      if (data?.applicationId) {
        setTimeout(() => {
          window.location.href = `/student/applications/${data.applicationId}`;
        }, 1000);
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit application');
    }
  });

  const handleApply = () => {
    setApplyModalOpen(true);
  };

  const handleConfirmApply = (applicationData) => {
    applyMutation.mutate(applicationData);
  };

  const handleToggleExpansion = () => {
    if (onToggle) {
      onToggle(drive.id);
    }
  };

  // List view mode - strict header + 3-column expanded layout
  if (viewMode === 'list') {
    return (
      <Card
        id={`drive-${drive.id}`}
        variant="outlined"
        sx={(theme) => ({
          mb: 2,
          ...elevatedSurfaceStyle(theme),
          ...interactiveLiftStyle(theme),
          '&:hover': {
            ...interactiveLiftStyle(theme)['&:hover'],
            transform: 'none',
            boxShadow: 2
          },
          opacity: drive.isExpired ? 0.7 : 1
        })}
      >
        {/* ========== COLLAPSED STATE ========== */}
        {!isExpanded && (
          <CardContent
            sx={(theme) => ({
              py: 1.1,
              px: 1.5,
              '&:last-child': { pb: 1.1 },
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(180deg, rgba(20,31,45,0.45) 0%, rgba(20,31,45,0.12) 100%)'
                : 'linear-gradient(180deg, rgba(246,251,255,0.96) 0%, rgba(246,251,255,0.58) 100%)'
            })}
          >
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 170px auto' }, gap: 1, alignItems: 'stretch' }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.7, alignContent: 'center' }}>
                <Chip size="small" label={`Created ${createdDateDisplay}`} sx={{ fontWeight: 600 }} />
                <Chip size="small" label={`Updated ${updatedDateDisplay}`} sx={{ fontWeight: 600 }} />
                <Chip size="small" label={`Deadline ${deadlineDisplay}`} sx={{ fontWeight: 600 }} />
                <Chip size="small" label={drive.company} color="primary" sx={{ fontWeight: 700 }} />
                <Chip size="small" label={drive.role || 'Role N/A'} color="primary" sx={{ fontWeight: 700 }} />
                <Chip size="small" label={`CGPA >= ${minCgpa}`} variant="outlined" sx={{ fontWeight: 600 }} />
                <Chip size="small" label={eligibleBranches} variant="outlined" sx={{ fontWeight: 600, maxWidth: '100%' }} />
              </Box>

              <Paper
                variant="outlined"
                sx={(theme) => ({
                  overflow: 'hidden',
                  display: 'grid',
                  gridTemplateRows: '1fr 1fr 1fr',
                  minHeight: 78,
                  borderRadius: 1.2,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(16,25,37,0.9)' : 'rgba(255,255,255,0.96)',
                  boxShadow: theme.palette.mode === 'dark' ? '0 4px 14px rgba(0,0,0,0.25)' : '0 4px 14px rgba(11,61,122,0.08)'
                })}
              >
                <Box sx={{ px: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>Eligible</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>{eligibleCount}</Typography>
                </Box>
                <Box sx={{ px: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'info.main' }}>Viewed</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>{viewedCount}</Typography>
                </Box>
                <Box sx={{ px: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'success.main' }}>Applied</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>{appliedCount}</Typography>
                </Box>
              </Paper>

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleToggleExpansion}
                  endIcon={<ExpandMore sx={{ fontSize: '0.8rem' }} />}
                  sx={{ fontSize: '0.72rem', py: 0.5 }}
                >
                  Details
                </Button>
              </Box>
            </Box>
          </CardContent>
        )}

        {/* ========== EXPANDED STATE ========== */}
        {isExpanded && (
          <Box>
            <CardContent
              sx={(theme) => ({
                py: 1.1,
                px: 1.5,
                '&:last-child': { pb: 1.1 },
                background: theme.palette.mode === 'dark'
                  ? 'linear-gradient(180deg, rgba(20,31,45,0.45) 0%, rgba(20,31,45,0.12) 100%)'
                  : 'linear-gradient(180deg, rgba(246,251,255,0.96) 0%, rgba(246,251,255,0.58) 100%)'
              })}
            >
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 170px auto' }, gap: 1, alignItems: 'stretch' }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.7, alignContent: 'center' }}>
                  <Chip size="small" label={`Created ${createdDateDisplay}`} sx={{ fontWeight: 600 }} />
                  <Chip size="small" label={`Updated ${updatedDateDisplay}`} sx={{ fontWeight: 600 }} />
                  <Chip size="small" label={`Deadline ${deadlineDisplay}`} sx={{ fontWeight: 600 }} />
                  <Chip size="small" label={drive.company} color="primary" sx={{ fontWeight: 700 }} />
                  <Chip size="small" label={drive.role || 'Role N/A'} color="primary" sx={{ fontWeight: 700 }} />
                  <Chip size="small" label={`CGPA >= ${minCgpa}`} variant="outlined" sx={{ fontWeight: 600 }} />
                  <Chip size="small" label={eligibleBranches} variant="outlined" sx={{ fontWeight: 600, maxWidth: '100%' }} />
                </Box>

                <Paper
                  variant="outlined"
                  sx={(theme) => ({
                    overflow: 'hidden',
                    display: 'grid',
                    gridTemplateRows: '1fr 1fr 1fr',
                    minHeight: 78,
                    borderRadius: 1.2,
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(16,25,37,0.9)' : 'rgba(255,255,255,0.96)',
                    boxShadow: theme.palette.mode === 'dark' ? '0 4px 14px rgba(0,0,0,0.25)' : '0 4px 14px rgba(11,61,122,0.08)'
                  })}
                >
                  <Box sx={{ px: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>Eligible</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>{eligibleCount}</Typography>
                  </Box>
                  <Box sx={{ px: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'info.main' }}>Viewed</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>{viewedCount}</Typography>
                  </Box>
                  <Box sx={{ px: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'success.main' }}>Applied</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>{appliedCount}</Typography>
                  </Box>
                </Paper>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                  <Button
                    variant="contained"
                    size="small"
                    color="inherit"
                    onClick={handleToggleExpansion}
                    endIcon={<ExpandLess sx={{ fontSize: '0.8rem' }} />}
                    sx={{ fontSize: '0.72rem', py: 0.5 }}
                  >
                    Less
                  </Button>
                </Box>
              </Box>
            </CardContent>

            <Box
              sx={{
                px: 1.5,
                pb: 1.5,
                borderTop: 1,
                borderColor: 'divider',
                bgcolor: 'background.default',
                height: { xs: 'auto', lg: 560 },
                maxHeight: { xs: 'none', lg: 560 },
                overflow: 'hidden'
              }}
            >
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 0.9fr 1.45fr' }, gap: 1.2, height: { xs: 'auto', lg: '100%' }, pt: 1.2 }}>
                <Paper variant="outlined" sx={(theme) => ({
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                  height: { xs: 380, lg: '100%' },
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(19,27,38,0.72)' : 'rgba(247,251,255,0.9)',
                  borderRadius: 1.5
                })}>
                  <Box sx={{ px: 1.25, py: 0.85, borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Eligible Students</Typography>
                  </Box>

                  <Box sx={{ px: 1, py: 0.8, borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 0.8, alignItems: 'center', flexWrap: 'nowrap', overflowX: 'auto' }}>
                    <TextField
                      size="small"
                      placeholder="Search name or roll number"
                      sx={{ minWidth: 220, flex: 1 }}
                      value={studentSearch}
                      onChange={(event) => {
                        setStudentSearch(event.target.value);
                        setStudentPage(1);
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search sx={{ fontSize: 16, color: 'text.secondary' }} />
                          </InputAdornment>
                        )
                      }}
                    />

                    <FormControl size="small" sx={{ minWidth: 124, flexShrink: 0 }}>
                      <Select
                        value={studentFilter}
                        onChange={(event) => {
                          setStudentFilter(event.target.value);
                          setStudentPage(1);
                        }}
                        startAdornment={<FilterList sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />}
                      >
                        <MenuItem value="all">All</MenuItem>
                        <MenuItem value="applied">Applied</MenuItem>
                        <MenuItem value="not-applied">Not Applied</MenuItem>
                      </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 124, flexShrink: 0 }}>
                      <Select
                        value={studentSort}
                        onChange={(event) => {
                          setStudentSort(event.target.value);
                          setStudentPage(1);
                        }}
                        startAdornment={<Sort sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />}
                      >
                        <MenuItem value="name">Name</MenuItem>
                        <MenuItem value="rollno">Roll No</MenuItem>
                        <MenuItem value="branch">Branch</MenuItem>
                        <MenuItem value="status">Status</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  <TableContainer
                    sx={(theme) => ({
                      flex: 1,
                      overflow: 'auto',
                      px: 1,
                      py: 0.9,
                      '& .MuiTable-root': {
                        borderCollapse: 'separate',
                        borderSpacing: 0
                      },
                      '& .MuiTableCell-root': {
                        borderColor: '#000'
                      }
                    })}
                  >
                    <Table size="small" stickyHeader sx={{ border: '1.5px solid #000', borderRadius: 1.2, overflow: 'hidden' }}>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper', borderBottom: 1, borderColor: '#000' }}>Name</TableCell>
                          <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper', borderBottom: 1, borderColor: '#000' }}>Roll No</TableCell>
                          <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper', borderBottom: 1, borderColor: '#000' }}>Branch</TableCell>
                          <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper', borderBottom: 1, borderColor: '#000' }}>Status</TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {isEligibleStudentsLoading ? (
                          <TableRow sx={{ height: 52 }}>
                            <TableCell colSpan={4}>
                              <Typography variant="caption" color="text.secondary">Loading eligible students...</Typography>
                            </TableCell>
                          </TableRow>
                        ) : paginatedStudents.length > 0 ? (
                          <>
                            {paginatedStudents.map((studentRow) => (
                              <TableRow key={`${studentRow.rollno}-${studentRow.name}`} hover sx={{ height: 52 }}>
                                <TableCell sx={{ maxWidth: 180 }}>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                                    {studentRow.name || '-'}
                                  </Typography>
                                </TableCell>
                                <TableCell>{studentRow.rollno || '-'}</TableCell>
                                <TableCell>{studentRow.branch || '-'}</TableCell>
                                <TableCell>
                                  <Chip
                                    size="small"
                                    color={studentRow.hasApplied ? 'success' : 'default'}
                                    label={studentRow.hasApplied ? 'Applied' : 'Not Applied'}
                                    sx={{ fontWeight: 600, minWidth: 92 }}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}

                            {Array.from({ length: emptyStudentRows }).map((_, idx) => (
                              <TableRow key={`empty-row-${idx}`} sx={{ height: 52 }}>
                                <TableCell colSpan={4} />
                              </TableRow>
                            ))}
                          </>
                        ) : (
                            <TableRow sx={{ height: 52 }}>
                            <TableCell colSpan={4}>
                              <Typography variant="caption" color="text.secondary">No students found for this filter.</Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {filteredAndSortedStudents.length > rowsPerPage && (
                    <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'center' }}>
                      <Pagination
                        count={Math.ceil(filteredAndSortedStudents.length / rowsPerPage)}
                        page={studentPage}
                        size="small"
                        onChange={(_, page) => setStudentPage(page)}
                      />
                    </Box>
                  )}
                </Paper>

                <Paper variant="outlined" sx={(theme) => ({
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                  height: { xs: 300, lg: '100%' },
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(22,31,44,0.72)' : 'rgba(250,252,255,0.95)',
                  borderRadius: 1.5
                })}>
                  <Box sx={{ px: 1.25, py: 0.85, borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Date Selection</Typography>
                  </Box>

                  <Box sx={{ p: 1, borderBottom: 1, borderColor: 'divider', display: 'grid', gap: 0.8 }}>
                    <TextField
                      size="small"
                      placeholder="Search updates"
                      fullWidth
                      value={updateSearch}
                      onChange={(event) => setUpdateSearch(event.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search sx={{ fontSize: 16, color: 'text.secondary' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                    <FormControl size="small" fullWidth>
                      <Select
                        value={updateSort}
                        onChange={(event) => setUpdateSort(event.target.value)}
                        startAdornment={<Sort sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />}
                      >
                        <MenuItem value="newest">Newest to Oldest</MenuItem>
                        <MenuItem value="oldest">Oldest to Newest</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  <Box sx={{ p: 1, overflowY: 'auto', flex: 1 }}>
                    {isDriveUpdatesLoading ? (
                      <Typography variant="caption" color="text.secondary">Loading update dates...</Typography>
                    ) : (
                      <Stack spacing={0.7}>
                        {timelineItems.map((item) => {
                          const isActive = selectedTimelineId === item.id;
                          return (
                            <Button
                              key={item.id}
                              variant={isActive ? 'contained' : 'outlined'}
                              color={isActive ? 'primary' : 'inherit'}
                              sx={(theme) => ({
                                justifyContent: 'space-between',
                                textTransform: 'none',
                                fontSize: '0.76rem',
                                fontWeight: isActive ? 700 : 500,
                                borderColor: theme.palette.mode === 'dark' ? 'rgba(118,145,176,0.45)' : 'rgba(34,69,107,0.2)'
                              })}
                              onClick={() => setSelectedTimelineId(item.id)}
                            >
                              <span>{item.label}</span>
                              <Chip
                                size="small"
                                label={item.kind === 'created' ? 'Created' : 'Update'}
                                color={isActive ? 'secondary' : 'default'}
                                variant={isActive ? 'filled' : 'outlined'}
                                sx={(theme) => ({
                                  ml: 0.8,
                                  height: 18,
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  bgcolor: isActive
                                    ? undefined
                                    : (theme.palette.mode === 'dark' ? 'rgba(90,109,130,0.22)' : 'rgba(18,66,128,0.08)'),
                                  borderColor: theme.palette.mode === 'dark' ? 'rgba(122,146,170,0.45)' : 'rgba(34,69,107,0.25)'
                                })}
                              />
                            </Button>
                          );
                        })}
                      </Stack>
                    )}
                  </Box>
                </Paper>

                <Paper variant="outlined" sx={(theme) => ({
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                  height: { xs: 360, lg: '100%' },
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(21,29,41,0.82)' : 'rgba(255,255,255,0.98)',
                  borderRadius: 1.5
                })}>
                  <Box sx={{ px: 1.25, py: 0.85, borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Drive Details / Updates</Typography>
                  </Box>

                  <Box sx={{ p: 1.25, overflowY: 'auto', flex: 1, borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>{detailsTitle}</Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>{detailsContent}</Typography>
                  </Box>

                  <Box sx={{ p: 1.25 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.9 }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.4 }}>
                          Eligibility Status
                        </Typography>
                        <Chip
                          size="small"
                          label={eligibility.isEligible ? 'Eligible' : 'Not Eligible'}
                          color={eligibility.isEligible ? 'success' : 'error'}
                        />
                      </Box>

                      {!drive.isExpired && eligibility.isEligible && !isApplied && (
                        <Button variant="contained" size="small" onClick={handleApply} endIcon={<Send />}>
                          Apply Now
                        </Button>
                      )}

                      {isApplied && !drive.isExpired && (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => {
                            const application = applications?.find(app => app.driveId === drive.id);
                            window.location.href = application ? `/student/applications/${application.id}` : '/student/applications';
                          }}
                        >
                          View Application
                        </Button>
                      )}
                    </Box>

                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.5 }}>
                      Contact Information
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.5 }} noWrap>
                      {contactRole ? `Role: ${contactRole} | ` : ''}HR: {contactName} | Email: {contactEmail} | Phone: {contactPhone}
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            </Box>
          </Box>
        )}

        {/* Apply Modal */}
        <ApplyModal
          open={applyModalOpen}
          onClose={() => setApplyModalOpen(false)}
          drive={drive}
          onApply={handleConfirmApply}
          isLoading={applyMutation.isPending}
        />
      </Card>
    );
  }

  // Grid view mode - UNCHANGED
  return (
    <Card
      id={`drive-${drive.id}`}
      sx={(theme) => ({
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...elevatedSurfaceStyle(theme),
        ...interactiveLiftStyle(theme),
        '&:hover': {
          ...interactiveLiftStyle(theme)['&:hover'],
          transform: 'translateY(-2px)',
          boxShadow: 4
        },
        position: 'relative',
        opacity: drive.isExpired ? 0.6 : 1
      })}
    >
      {/* Applied Badge - Top Right */}
      {isApplied && !drive.isExpired && (
        <Chip
          label="✓ Applied"
          color="success"
          size="small"
          sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1, fontWeight: 600 }}
        />
      )}

      {/* Expired Badge */}
      {drive.isExpired && (
        <Chip
          label="Expired"
          color="error"
          size="small"
          sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}
        />
      )}

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5, pb: 2 }}>
        {/* Company Name & Role */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Business color="primary" sx={{ fontSize: 20 }} />
            <Typography variant="h6" component="h3" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
              {drive.company}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, ml: 3.5 }}>
            {drive.role}
          </Typography>
        </Box>

        {/* CTC & Location - Primary Info */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
          <Typography variant="h5" color="primary" sx={{ fontWeight: 700 }}>
            ₹{drive.ctc}L
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LocationOn fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {primaryLocation}
              {locationCount > 1 && ` +${locationCount - 1}`}
            </Typography>
          </Box>
        </Box>

        {/* Deadline */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CalendarToday fontSize="small" color="action" sx={{ fontSize: 16 }} />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {formatDate(drive.deadline)}
          </Typography>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        {/* Eligibility Status - CLEAR & SIMPLE */}
        <Box>
          {eligibility.isEligible ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 600 }}>
                You're Eligible
              </Typography>
            </Box>
          ) : (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Cancel sx={{ color: 'error.main', fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>
                  Not Eligible
                </Typography>
              </Box>
              {eligibility.reasons.length > 0 && (
                <Typography variant="caption" color="error" sx={{ display: 'block', ml: 3.5 }}>
                  {eligibility.reasons[0]}
                </Typography>
              )}
            </Box>
          )}
        </Box>

        {/* Action Buttons - Compact Layout */}
        <Stack direction="row" spacing={1} sx={{ mt: 'auto', pt: 1 }}>
          {/* Apply Button - Not Applied & Eligible */}
          {!drive.isExpired && eligibility.isEligible && !isApplied && (
            <Button
              variant="contained"
              onClick={handleApply}
              endIcon={<Send />}
              sx={{ flex: 1 }}
            >
              Apply
            </Button>
          )}

          {/* View Application - Already Applied */}
          {isApplied && !drive.isExpired && (
            <Button
              variant="outlined"
              onClick={() => {
                const application = applications?.find(app => app.driveId === drive.id);
                window.location.href = application ? `/student/applications/${application.id}` : '/student/applications';
              }}
              sx={{ flex: 1 }}
            >
              View Application
            </Button>
          )}

          {/* Not Eligible - Disabled */}
          {!drive.isExpired && !eligibility.isEligible && (
            <Button
              variant="outlined"
              disabled
              sx={{ flex: 1 }}
            >
              Not Eligible
            </Button>
          )}

          {/* Expired */}
          {drive.isExpired && (
            <Button
              variant="outlined"
              disabled
              sx={{ flex: 1 }}
            >
              Expired
            </Button>
          )}

          {/* Details Button - Always visible */}
          <Button
            variant="outlined"
            onClick={handleToggleExpansion}
            endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
          >
            Details
          </Button>
        </Stack>
      </CardContent>

      {/* Expandable Details Panel - Shows ALL the complex info */}
      {isExpanded && (
        <Box sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
          <CardContent>
            {/* Full Location List */}
            {drive.location && Array.isArray(drive.location) && drive.location.length > 1 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Locations:
                </Typography>
                <Typography variant="body2">
                  {drive.location.join(', ')}
                </Typography>
              </Box>
            )}

            {/* Eligibility Criteria Details */}
            {drive.eligibilityCriteria && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Eligibility Criteria:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {drive.eligibilityCriteria.branches && drive.eligibilityCriteria.branches.length > 0 && (
                    <Chip
                      label={`${drive.eligibilityCriteria.branches.join(', ')}`}
                      size="small"
                      variant="outlined"
                      icon={<School />}
                    />
                  )}
                  {drive.eligibilityCriteria.minCGPA && (
                    <Chip
                      label={`CGPA ≥ ${drive.eligibilityCriteria.minCGPA}`}
                      size="small"
                      variant="outlined"
                      color={profile?.cgpa >= drive.eligibilityCriteria.minCGPA ? 'success' : 'error'}
                    />
                  )}
                  {drive.eligibilityCriteria.maxBacklogs !== undefined && (
                    <Chip
                      label={`Max ${drive.eligibilityCriteria.maxBacklogs} backlogs`}
                      size="small"
                      variant="outlined"
                      color={(profile?.backlogs || 0) <= drive.eligibilityCriteria.maxBacklogs ? 'success' : 'error'}
                    />
                  )}
                </Box>
              </Box>
            )}

            {/* Application Statistics */}
            {drive.transparencyMetrics && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Application Statistics:
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <People fontSize="small" color="primary" />
                    <Typography variant="caption">
                      {eligibleCount} eligible
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Visibility fontSize="small" color="info" />
                    <Typography variant="caption">
                      {viewedCount} viewed
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Send fontSize="small" color="success" />
                    <Typography variant="caption">
                      {appliedCount} applied
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}

            {/* CTC Breakdown if available */}
            {drive.ctcBreakdown && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  CTC Breakdown:
                </Typography>
                <Typography variant="body2">
                  Base: ₹{drive.ctcBreakdown.base}L | Bonus: ₹{drive.ctcBreakdown.bonus}L
                </Typography>
              </Box>
            )}

            {/* Full deadline */}
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                Application Deadline:
              </Typography>
              <Typography variant="body2">
                {formatDateShort(drive.deadline)}
              </Typography>
            </Box>
          </CardContent>
        </Box>
      )}

      {/* Apply Modal */}
      <ApplyModal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        drive={drive}
        onApply={handleConfirmApply}
        isLoading={applyMutation.isPending}
      />
    </Card>
  );
};

export default DriveCard;
