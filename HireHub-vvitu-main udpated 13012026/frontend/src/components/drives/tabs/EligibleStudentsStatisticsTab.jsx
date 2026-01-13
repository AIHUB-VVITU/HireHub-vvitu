import { useState, useMemo } from 'react';
import { Box, Typography, Chip, FormControl, Select, MenuItem, InputAdornment, TextField, CircularProgress, Alert, Grid, LinearProgress, Stack, useTheme } from '@mui/material';
import { Search, CheckCircle, Assessment, People, School, Timeline } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { driveService } from '../../../services/driveService';

const EligibleStudentsStatisticsTab = ({ drive }) => {
  const [sortBy, setSortBy] = useState('name');
  const [filterBranch, setFilterBranch] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data: eligibleStudentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ['eligible-students', drive.id],
    queryFn: () => driveService.getEligibleStudents(drive.id),
    enabled: !!drive.id
  });

  const eligibleStudents = useMemo(() => eligibleStudentsData?.students || [], [eligibleStudentsData]);
  const uniqueBranches = useMemo(() => [...new Set(eligibleStudents.map(s => s.branch).filter(Boolean))].sort(), [eligibleStudents]);

  // Calculate statistics from actual eligible students
  const stats = useMemo(() => {
    const total = eligibleStudents.length;
    const applied = eligibleStudents.filter(s => s.hasApplied).length;
    const notApplied = total - applied;
    const applicationRate = total > 0 ? ((applied / total) * 100).toFixed(0) : 0;
    
    // Branch-wise breakdown
    const branchStats = eligibleStudents.reduce((acc, student) => {
      const branch = student.branch || 'Unknown';
      if (!acc[branch]) {
        acc[branch] = { total: 0, applied: 0 };
      }
      acc[branch].total++;
      if (student.hasApplied) acc[branch].applied++;
      return acc;
    }, {});
    
    return {
      eligible: total,
      applied: applied,
      notApplied: notApplied,
      applicationRate: applicationRate,
      branchStats: branchStats,
      // These would come from backend in real scenario
      shortlisted: 0,
      selected: 0
    };
  }, [eligibleStudents]);

  const filteredStudents = useMemo(() => {
    return eligibleStudents
      .filter(student => {
        if (searchQuery) {
          const search = searchQuery.toLowerCase();
          const matchesSearch = (
            student.name?.toLowerCase().includes(search) ||
            student.rollno?.toLowerCase().includes(search) ||
            student.branch?.toLowerCase().includes(search)
          );
          if (!matchesSearch) return false;
        }
        if (filterBranch !== 'all' && student.branch !== filterBranch) return false;
        if (filterStatus === 'applied' && !student.hasApplied) return false;
        if (filterStatus === 'not-applied' && student.hasApplied) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'name': return (a.name || '').localeCompare(b.name || '');
          case 'cgpa': return (b.cgpa || 0) - (a.cgpa || 0);
          case 'branch': return (a.branch || '').localeCompare(b.branch || '');
          default: return 0;
        }
      });
  }, [eligibleStudents, searchQuery, sortBy, filterBranch, filterStatus]);

  // Process/Selection rounds
  const defaultProcess = [
    { name: 'Online Test', description: 'Aptitude + Technical + Coding' },
    { name: 'Technical Interview', description: 'Deep-dive technical discussion' },
    { name: 'HR Interview', description: 'Behavioral & cultural fit' },
    { name: 'Offer Discussion', description: 'Final compensation & role' }
  ];
  const process = drive.selectionProcess || defaultProcess;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Single Row Layout: Stats + Students */}
      <Grid container spacing={2} sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* LEFT: Compact Statistics */}
        <Grid size={{ xs: 12, md: 3 }} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.85rem' }}>Statistics</Typography>
          
          {/* Stats in Single Column */}
          <Stack spacing={0.75}>
            <Box sx={{ p: 1, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(156, 39, 176, 0.15)' : '#EDE7F6', borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(156, 39, 176, 0.3)' : 'transparent' }}>
              <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>Eligible</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: (theme) => theme.palette.mode === 'dark' ? '#BA68C8' : '#673AB7', fontSize: '1.2rem' }}>{stats.eligible}</Typography>
            </Box>
            <Box sx={{ p: 1, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(76, 175, 80, 0.15)' : '#E8F5E9', borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(76, 175, 80, 0.3)' : 'transparent' }}>
              <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>Applied</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: (theme) => theme.palette.mode === 'dark' ? '#81C784' : '#4CAF50', fontSize: '1.2rem' }}>{stats.applied} ({stats.applicationRate}%)</Typography>
            </Box>
            <Box sx={{ p: 1, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(3, 169, 244, 0.15)' : '#E1F5FE', borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(3, 169, 244, 0.3)' : 'transparent' }}>
              <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>Shortlisted</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: (theme) => theme.palette.mode === 'dark' ? '#4FC3F7' : '#03A9F4', fontSize: '1.2rem' }}>{stats.shortlisted}</Typography>
            </Box>
            <Box sx={{ p: 1, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 152, 0, 0.15)' : '#FFF3E0', borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 152, 0, 0.3)' : 'transparent' }}>
              <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>Selected</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: (theme) => theme.palette.mode === 'dark' ? '#FFB74D' : '#FF9800', fontSize: '1.2rem' }}>{stats.selected}</Typography>
            </Box>
          </Stack>
          
          {/* Motivational Message */}
          {stats.notApplied > 0 && (
            <Alert severity={stats.applicationRate < 30 ? "success" : "info"} sx={{ py: 0.5 }}>
              <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600 }}>
                {stats.applicationRate < 30 
                  ? `🎯 ${stats.notApplied} spots open!` 
                  : stats.applicationRate < 60
                  ? `⚡ ${stats.notApplied} yet to apply`
                  : `🔥 High demand!`
                }
              </Typography>
            </Alert>
          )}

          {/* Process Timeline - Compact */}
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.5, display: 'block', fontSize: '0.75rem' }}>Selection Process:</Typography>
            <Stack spacing={0.5}>
              {process.slice(0, 4).map((round, index) => {
                const roundInfo = typeof round === 'string' ? { name: round } : round;
                return (
                  <Box key={index} sx={{ display: 'flex', gap: 0.5, alignItems: 'center', p: 0.5, bgcolor: (theme) => index === 0 ? (theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'primary.lighter') : 'background.paper', borderRadius: 0.5, border: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'transparent' }}>
                    <Box sx={{ width: 18, height: 18, borderRadius: '50%', bgcolor: index === 0 ? 'primary.main' : 'grey.400', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Typography variant="caption" sx={{ fontSize: '0.6rem', fontWeight: 700 }}>{index + 1}</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>{roundInfo.name}</Typography>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Grid>

        {/* RIGHT: Student List */}
        <Grid size={{ xs: 12, md: 9 }} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {studentsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
              <CircularProgress size={20} />
            </Box>
          ) : eligibleStudents.length === 0 ? (
            <Alert severity="info" sx={{ py: 0.25, '& .MuiAlert-message': { py: 0 } }}>
              <Typography variant="caption">No eligible students</Typography>
            </Alert>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              {/* Title */}
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.85rem', mb: 1 }}>
                Your Batchmates ({filteredStudents.length})
              </Typography>

              {/* Compact Filter Row */}
              <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                <TextField
                  size="small"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                    sx: { height: 32, fontSize: '0.75rem' }
                  }}
                  sx={{ flex: 1 }}
                />
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} sx={{ height: 32, fontSize: '0.7rem' }}>
                    <MenuItem value="name">Name</MenuItem>
                    <MenuItem value="branch">Branch</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <Select value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)} sx={{ height: 32, fontSize: '0.7rem' }}>
                    <MenuItem value="all">All Branches</MenuItem>
                    {uniqueBranches.map(branch => (
                      <MenuItem key={branch} value={branch}>{branch}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} sx={{ height: 32, fontSize: '0.7rem' }}>
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="applied">Applied</MenuItem>
                    <MenuItem value="not-applied">Not Applied</MenuItem>
                  </Select>
                </FormControl>
              </Stack>

              {/* Student Table - Scrollable */}
              <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', maxHeight: '400px' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr 0.8fr', gap: 1, p: 1, bgcolor: 'primary.main', color: (theme) => theme.palette.mode === 'dark' ? 'common.black' : 'common.white', borderBottom: 1, borderColor: 'divider', position: 'sticky', top: 0, zIndex: 1 }}>
                  <Typography key="header-name" variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Student Name</Typography>
                  <Typography key="header-rollno" variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Roll No</Typography>
                  <Typography key="header-branch" variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Branch</Typography>
                  <Typography key="header-applied" variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>Applied</Typography>
                </Box>
                
                <Box sx={{ overflowY: 'auto' }}>
                  {filteredStudents.length === 0 ? (
                    <Box sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>No students found</Typography>
                    </Box>
                  ) : (
                    <>
                      {filteredStudents.map((student) => {
                        return (
                          <Box
                            key={student._id}
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: '2fr 1.2fr 1fr 0.8fr',
                            gap: 1,
                            p: 0.6,
                            borderBottom: 1,
                            borderColor: 'divider',
                            '&:hover': { bgcolor: 'action.hover' },
                            '&:last-child': { borderBottom: 0 }
                          }}
                        >
                          <Typography key={`${student._id}-name`} variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem', color: 'text.primary', alignSelf: 'center' }}>
                            {student.name}
                          </Typography>
                          <Typography key={`${student._id}-rollno`} variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary', alignSelf: 'center' }}>
                            {student.rollno || 'N/A'}
                          </Typography>
                          <Chip
                            key={`${student._id}-branch`}
                            label={student.branch || 'N/A'}
                            size="small"
                            sx={{ 
                              height: 18, 
                              fontSize: '0.68rem', 
                              alignSelf: 'center',
                              bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.15)' : 'grey.200',
                              color: (theme) => theme.palette.mode === 'dark' ? '#93C5FD' : 'text.primary',
                              border: 1,
                              borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.3)' : 'transparent'
                            }}
                          />
                          <Box key={`${student._id}-applied`} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {student.hasApplied ? (
                              <Chip 
                                label="✓ Applied" 
                                size="small" 
                                sx={{ 
                                  height: 18, 
                                  fontSize: '0.65rem', 
                                  fontWeight: 600,
                                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(52, 211, 153, 0.2)' : 'success.main',
                                  color: (theme) => theme.palette.mode === 'dark' ? '#6EE7B7' : 'white',
                                  border: 1,
                                  borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(52, 211, 153, 0.4)' : 'success.main'
                                }}
                              />
                            ) : (
                              <Chip 
                                label="Not Applied" 
                                size="small" 
                                variant="outlined"
                                sx={{ 
                                  height: 18, 
                                  fontSize: '0.65rem',
                                  borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'grey.400',
                                  color: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'text.secondary'
                                }}
                              />
                            )}
                          </Box>
                        </Box>
                      );
                      })}
                    </>
                  )}
                </Box>
                
                <Box sx={{ p: 0.5, borderTop: 1, borderColor: 'divider', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.8)' : 'grey.50', textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    Showing {filteredStudents.length} of {eligibleStudents.length} students
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default EligibleStudentsStatisticsTab;
