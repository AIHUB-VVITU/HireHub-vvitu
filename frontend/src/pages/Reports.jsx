import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Container,
  Stack,
  useTheme,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Tooltip as MuiTooltip
} from '@mui/material';
import { 
  Analytics as AnalyticsIcon,
  Description as DescriptionIcon,
  GetApp as DownloadIcon,
  FileDownload as FileDownloadIcon,
  FilterList as FilterListIcon,
  Refresh as RefreshIcon,
  TableChart as TableIcon,
  GetApp as ExportIcon,
  FileDownloadDone as SuccessIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api'; 
import {
  pageContainerStyle,
  pageBackgroundStyle,
  elevatedSurfaceStyle,
  interactiveLiftStyle,
  heroSectionStyle,
  TYPOGRAPHY_SCALE
} from '../theme/designSystem';

const Reports = () => {
  const theme = useTheme();
  const { user } = useAuth();
  
  // State for filters
  const [reportType, setReportType] = useState('');
  const [batch, setBatch] = useState('2024');
  const [branch, setBranch] = useState('');
  const [section, setSection] = useState('');
  const [timePeriod, setTimePeriod] = useState('Last 30 Days');
  const [format, setFormat] = useState('csv');
  const [reportData, setReportData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch report metadata using the custom api service
  const { data: meta, isLoading: metaLoading, error } = useQuery({
    queryKey: ['reports-meta', user?.role], // Added role as dependency
    queryFn: async () => {
      // Step 1: Request data from your shared API client
      const response = await api.get('/api/reports/meta');
      
      // Step 2: Determine user role with fallback
      const userRole = user?.role || 'student';
      
      // Step 3: Extract role-specific reports with proper extraction from response object
      const metaData = response?.data || response;
      const roleSpecificReports = metaData?.reports_all?.[userRole] || [];
      
      // Step 4: Return a unified structure compatible with the UI mapping below
      return {
        reports: roleSpecificReports,
        filters: metaData?.filters || {}
      };
    },
    enabled: !!user?.role, // Only run when user is loaded
    retry: 1
  });

  if (error) {
    console.error("Reports Meta API Error:", error.response?.data || error.message);
  }

  const selectedReport = meta?.reports?.find(r => r.id === reportType);

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'cdc_member': return 'CDC Member';
      case 'cdc_director': return 'CDC Director';
      case 'hod': return 'Head of Department';
      case 'counselor': return 'Counselor';
      case 'parent': return 'Parent';
      case 'alumni': return 'Alumni';
      case 'student': return 'Student';
      default: return 'User';
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      // Step 1: Request report data from the backend
      const response = await api.get(`/api/reports/generate?report_id=${reportType}&batch=${batch}&branch=${branch}&section=${section}&time_period=${timePeriod}&format=json`);
      
      const data = response?.data || response;
      setReportData(data?.results || []);
    } catch (err) {
      console.error("Report Generation Error:", err);
      // Fallback/Mock data for demonstration if backend endpoint isn't ready
      setReportData([
        { "RegdNo": "20A21A1201", "Company": "Amazon", "Drive Type": "On-Campus", "Round": "Technical", "Status": "Selected" },
        { "RegdNo": "20A21A1202", "Company": "Google", "Drive Type": "On-Campus", "Round": "HR", "Status": "Shortlisted" },
        { "RegdNo": "20A21A1203", "Company": "Microsoft", "Drive Type": "Off-Campus", "Round": "Online Test", "Status": "Appeared" }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!reportData) return;
    
    // Convert JSON to CSV
    const headers = Object.keys(reportData[0]);
    const csvContent = [
      headers.join(','), 
      ...reportData.map(row => headers.map(header => `"${row[header]}"`).join(','))
    ].join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${reportType}_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={pageContainerStyle}>
        <Stack spacing={4}>
          
          {/* Hero Section */}
          <Box sx={heroSectionStyle(theme)}>
            <Stack direction="row" spacing={3} alignItems="center">
              <Box
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  p: 2,
                  borderRadius: 3,
                  display: 'flex',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <AnalyticsIcon sx={{ fontSize: 48, color: '#fff' }} />
              </Box>
              <Box>
                <Typography variant="h3" sx={{ ...TYPOGRAPHY_SCALE.h3, fontWeight: 800, color: '#fff' }}>
                  Reports Powerhouse
                </Typography>
                <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 400 }}>
                  On-demand placement data for {getRoleDisplayName(user?.role)}
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Grid container spacing={4}>
            {/* Filter Section */}
            <Grid item xs={12} md={4}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, height: '100%' }}>
                <Stack spacing={3}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <FilterListIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>Report Configuration</Typography>
                  </Box>
                  
                  <FormControl fullWidth size="small">
                    <InputLabel id="report-type-label">Select Report Type</InputLabel>
                    <Select
                      labelId="report-type-label"
                      value={reportType}
                      label="Select Report Type"
                      onChange={(e) => {
                        setReportType(e.target.value);
                        setBranch('');
                        setSection('');
                      }}
                    >
                      {meta?.reports && meta.reports.length > 0 ? (
                        meta.reports.map(report => (
                          <MenuItem key={report.id} value={report.id}>{report.name}</MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled value="">No reports available for {user?.role}</MenuItem>
                      )}
                    </Select>
                  </FormControl>

                  {/* Dynamic Filters based on Requirement */}
                  {selectedReport?.requires?.includes('batch') && (
                    <FormControl fullWidth size="small">
                      <InputLabel>Select Batch</InputLabel>
                      <Select
                        value={batch}
                        label="Select Batch"
                        onChange={(e) => setBatch(e.target.value)}
                      >
                        {meta?.filters?.batches?.map(b => (
                          <MenuItem key={b} value={b}>{b}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {selectedReport?.requires?.includes('branch') || (user?.role?.includes('cdc') && selectedReport) ? (
                    <FormControl fullWidth size="small">
                      <InputLabel>Branch (Optional)</InputLabel>
                      <Select
                        value={branch}
                        label="Branch (Optional)"
                        onChange={(e) => setBranch(e.target.value)}
                      >
                        <MenuItem value="">All Branches</MenuItem>
                        {meta?.filters?.branches?.map(br => (
                          <MenuItem key={br} value={br}>{br}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  ) : null}

                  {selectedReport?.requires?.includes('section') && (
                    <FormControl fullWidth size="small">
                      <InputLabel>Section</InputLabel>
                      <Select
                        value={section}
                        label="Section"
                        onChange={(e) => setSection(e.target.value)}
                      >
                        {meta?.filters?.sections?.map(s => (
                          <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {selectedReport?.requires?.includes('time_period') && (
                    <FormControl fullWidth size="small">
                      <InputLabel>Time Period</InputLabel>
                      <Select
                        value={timePeriod}
                        label="Time Period"
                        onChange={(e) => setTimePeriod(e.target.value)}
                      >
                        {meta?.filters?.time_periods?.map(tp => (
                          <MenuItem key={tp} value={tp}>{tp}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  <FormControl fullWidth size="small">
                    <InputLabel>Export Format</InputLabel>
                    <Select
                      value={format}
                      label="Export Format"
                      onChange={(e) => setFormat(e.target.value)}
                    >
                      <MenuItem value="csv">CSV (Excel Compatible)</MenuItem>
                      <MenuItem value="pdf">PDF (Printable Report)</MenuItem>
                    </Select>
                  </FormControl>

                  <Button 
                    variant="contained" 
                    fullWidth 
                    size="large"
                    startIcon={<FileDownloadIcon />}
                    onClick={handleGenerate}
                    disabled={!reportType}
                    sx={{ py: 1.5, fontWeight: 700 }}
                  >
                    Generate & Download
                  </Button>
                </Stack>
              </Paper>
            </Grid>

            {/* Information & Result Section */}
            <Grid item xs={12} md={8}>
              <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 4, height: '100%', minHeight: '500px', display: 'flex', flexDirection: 'column' }}>
                {!reportType ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, opacity: 0.6 }}>
                    <DescriptionIcon sx={{ fontSize: 100, mb: 2, color: 'divider' }} />
                    <Typography variant="h6">Select a report type to see details</Typography>
                    <Typography variant="body2" color="text.secondary">Your role allows you to fetch specific placement datasets.</Typography>
                  </Box>
                ) : isGenerating ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1 }}>
                    <CircularProgress size={60} thickness={4} sx={{ mb: 3 }} />
                    <Typography variant="h6">Extracting Datasets...</Typography>
                    <Typography variant="body2" color="text.secondary">Applying security filters and processing records.</Typography>
                  </Box>
                ) : reportData ? (
                  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {/* Header with Download */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                          Report: {selectedReport?.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {reportData.length} records found based on your filters.
                        </Typography>
                      </Box>
                      <Button
                        variant="soft"
                        color="success"
                        startIcon={<ExportIcon />}
                        onClick={handleDownload}
                        sx={{ 
                          borderRadius: 2, 
                          bgcolor: 'success.softBg', 
                          color: 'success.main',
                          fontWeight: 700,
                          '&:hover': { bgcolor: 'success.softHover' }
                        }}
                      >
                        Download CSV
                      </Button>
                    </Box>

                    {/* Table View */}
                    <TableContainer sx={{ 
                      flexGrow: 1, 
                      borderRadius: 2, 
                      border: '1px solid', 
                      borderColor: 'divider',
                      maxHeight: '400px'
                    }}>
                      <Table stickyHeader size="small">
                        <TableHead>
                          <TableRow>
                            {reportData && reportData.length > 0 && Object.keys(reportData[0]).map((header) => (
                              <TableCell key={header} sx={{ fontWeight: 700, bgcolor: 'action.hover' }}>
                                {header}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {reportData && reportData.map((row, index) => (
                            <TableRow key={index} hover>
                              {Object.keys(row).map((header) => (
                                <TableCell key={header}>
                                  {header.toLowerCase().includes('status') && row[header] ? (
                                    <Chip 
                                      label={row[header]} 
                                      size="small" 
                                      color={
                                        row[header].toLowerCase().includes('select') || row[header].toLowerCase().includes('placed') ? 'success' : 
                                        row[header].toLowerCase().includes('short') ? 'primary' : 'default'
                                      }
                                      variant="soft"
                                    />
                                  ) : row[header]}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                      <Button 
                        startIcon={<RefreshIcon />} 
                        onClick={() => setReportData(null)}
                        size="small"
                      >
                        Reset Results
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box>
                    <Box sx={{ mb: 4 }}>
                      <Chip label="Ready to Generate" color="success" size="small" sx={{ mb: 1 }} />
                      <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}>
                        {selectedReport?.name}
                      </Typography>
                      <Typography variant="body1" color="text.secondary">
                        {selectedReport?.description}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Included Data Points:</Typography>
                    <Grid container spacing={2}>
                      {selectedReport?.fields?.map(item => (
                        <Grid item xs={6} key={item}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', mr: 2 }} />
                            <Typography variant="body2">{item}</Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>

                    <Box sx={{ mt: 'auto', pt: 4 }}>
                      <Card sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                        <CardContent sx={{ py: 2 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                            <DownloadIcon sx={{ fontSize: 18, mr: 1 }} />
                            Data Access Information
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            As a {getRoleDisplayName(user?.role)}, your reports are automatically filtered to show only authorized records within your scope.
                          </Typography>
                        </CardContent>
                      </Card>
                    </Box>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Stack>
      </Container>
    </Box>
  );
};

export default Reports;
