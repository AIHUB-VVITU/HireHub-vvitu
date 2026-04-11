import { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  Button,
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import analyticsService from '../services/analyticsService';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DownloadIcon from '@mui/icons-material/Download';
import SchoolIcon from '@mui/icons-material/School';
import BusinessIcon from '@mui/icons-material/Business';
import QueryStatsIcon from '@mui/icons-material/QueryStats';
import InsightsIcon from '@mui/icons-material/Insights';
import PaidIcon from '@mui/icons-material/Paid';
import toast from 'react-hot-toast';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { downloadStudentOfficialWorkbook } from '../services/officialWorkbookExports';
import {
  pageBackgroundStyle,
  heroSectionStyle,
  elevatedSurfaceStyle,
} from '../theme/designSystem';

const COLORS = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#14B8A6'];

function Analytics() {
  const theme = useTheme();
  const [isExporting, setIsExporting] = useState(false);
  const isCompact = useMediaQuery(theme.breakpoints.down('lg'));
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const chartHeights = {
    standard: isMobile ? 250 : isCompact ? 280 : 330,
    large: isMobile ? 300 : isCompact ? 340 : 390,
  };
  const isDark = theme.palette.mode === 'dark';
  const axisColor = isDark ? 'rgba(226, 232, 240, 0.92)' : '#334155';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(148, 163, 184, 0.3)';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
    color: isDark ? '#E2E8F0' : '#0F172A',
    borderRadius: '8px',
  };
  const tooltipCursorStyle = { fill: 'transparent', stroke: 'transparent' };

  const truncateLabel = (value, length = 12) => (
    typeof value === 'string' && value.length > length ? `${value.slice(0, length)}...` : value
  );

  const panelSx = (themeRef) => ({
    ...elevatedSurfaceStyle(themeRef),
    p: { xs: 1.5, md: 2 },
    borderRadius: 3,
    height: '100%',
    minWidth: 0,
  });

  const dashboardGridSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
    gap: { xs: 1.5, md: 2 },
  };

  const tileSx = {
    minWidth: 0,
    gridColumn: 'span 12',
  };

  const { data: personalData, isLoading: personalLoading, error: personalError } = useQuery({
    queryKey: ['personalAnalytics'],
    queryFn: analyticsService.getPersonalAnalytics,
  });

  const { data: branchData, isLoading: branchLoading, error: branchError } = useQuery({
    queryKey: ['branchAnalytics'],
    queryFn: analyticsService.getBranchAnalytics,
  });

  const { data: companyData, isLoading: companyLoading, error: companyError } = useQuery({
    queryKey: ['companyAnalytics'],
    queryFn: analyticsService.getCompanyAnalytics,
  });

  const { data: skillsData, isLoading: skillsLoading, error: skillsError } = useQuery({
    queryKey: ['skillsAnalytics'],
    queryFn: analyticsService.getSkillsAnalytics,
  });

  const { data: cgpaData, isLoading: cgpaLoading, error: cgpaError } = useQuery({
    queryKey: ['cgpaDistribution'],
    queryFn: analyticsService.getCGPADistribution,
  });

  const hasAnyError = personalError || branchError || companyError || skillsError || cgpaError;
  const allLoading = personalLoading && branchLoading && companyLoading && skillsLoading && cgpaLoading;

  const userStats = personalData?.userStats || {};
  const branchAverage = personalData?.branchAverage || {};
  const topCompanies = companyData?.topCompanies || [];
  const topSkills = skillsData?.topSkills || [];

  const comparisonData = useMemo(() => ([
    {
      name: 'Applications',
      You: userStats.applicationsSubmitted || 0,
      'Branch Avg': branchAverage.applicationsPerStudent || 0,
    },
    {
      name: 'Shortlisted',
      You: userStats.shortlisted || 0,
      'Branch Avg': branchAverage.avgShortlisted || 0,
    },
    {
      name: 'Avg Package',
      You: userStats.avgPackageOffered || 0,
      'Branch Avg': branchAverage.avgPackage || 0,
    },
  ]), [userStats, branchAverage]);

  const branchChartData = useMemo(() => (
    Object.entries(branchData || {}).map(([branch, stats]) => ({
      branch,
      students: stats.totalStudents || 0,
      placementRate: stats.placementRate || 0,
      avgPackage: stats.avgPackage || 0,
      applications: stats.applicationsPerStudent || 0,
    }))
  ), [branchData]);

  const topCompaniesData = useMemo(() => (
    topCompanies.slice(0, 10).map((company) => ({
      name: company.company,
      applications: company.totalApplications || 0,
      successRate: company.successRate || 0,
      selected: company.selected || 0,
    }))
  ), [topCompanies]);

  const funnelData = useMemo(() => {
    const applications = userStats.applicationsSubmitted || 0;
    const shortlisted = userStats.shortlisted || 0;
    const selected = userStats.isPlaced ? 1 : 0;
    return [
      { name: 'Applied', value: applications },
      { name: 'Shortlisted', value: shortlisted },
      { name: 'Selected', value: selected },
    ];
  }, [userStats]);

  const shortlistRate = userStats.applicationsSubmitted
    ? ((userStats.shortlisted || 0) / userStats.applicationsSubmitted) * 100
    : 0;

  const heroTopSkill = topSkills[0]?.skill || 'N/A';

  const handleExportWorkbook = async () => {
    try {
      setIsExporting(true);
      const result = await downloadStudentOfficialWorkbook();
      toast.success(`Export downloaded: ${result.fileName}`);
    } catch (err) {
      toast.error(err.message || 'Failed to export BI workbook');
    } finally {
      setIsExporting(false);
    }
  };

  if (hasAnyError) {
    return (
      <Box sx={pageBackgroundStyle(theme)}>
        <Box sx={{ maxWidth: 1200, mx: 'auto', px: 3, py: 4 }}>
          <Alert severity="error">
            Unable to load analytics dashboard. Please refresh and try again.
          </Alert>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, px: 3 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: theme.palette.mode === 'dark'
                ? 'rgba(96, 165, 250, 0.2)'
                : 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: theme.palette.mode === 'dark'
                ? '2px solid rgba(96, 165, 250, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
            }}
          >
            <TrendingUpIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 1 }}>
              Placement Analytics Dashboard
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
              Unified analytics view for personal progress, branch trends, company outcomes, and skill demand.
            </Typography>
            <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Applications: ${userStats.applicationsSubmitted || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Shortlist Rate: ${shortlistRate.toFixed(1)}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Avg Package: ${(userStats.avgPackageOffered || 0).toFixed(1)} LPA`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Branch Avg Apps: ${(branchAverage.applicationsPerStudent || 0).toFixed(1)}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Top Skill: ${heroTopSkill}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
            </Box>
          </Box>
          <Button
            variant="contained"
            color="inherit"
            startIcon={<DownloadIcon />}
            onClick={handleExportWorkbook}
            disabled={isExporting}
            sx={{ color: '#0F172A', fontWeight: 700 }}
          >
            {isExporting ? 'Exporting...' : 'Export BI Workbook'}
          </Button>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1440, mx: 'auto', px: { xs: 1.5, md: 2.5 }, pb: 4 }}>
        {allLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={dashboardGridSx}>
            <Box sx={{ ...tileSx, gridColumn: { xs: 'span 12', xl: 'span 8' } }}>
              <Paper sx={panelSx}>
                <Typography variant="h6" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <QueryStatsIcon color="primary" />
                  You vs Branch Benchmark
                </Typography>
                <ResponsiveContainer width="100%" height={chartHeights.standard}>
                  <BarChart data={comparisonData}>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 12 }} />
                    <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                    <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursorStyle} />
                    <Legend wrapperStyle={{ color: axisColor }} />
                    <Bar dataKey="You" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Branch Avg" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Box>

            <Box sx={{ ...tileSx, gridColumn: { xs: 'span 12', xl: 'span 4' } }}>
              <Paper sx={panelSx}>
                <Typography variant="h6" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InsightsIcon color="primary" />
                  Application Funnel
                </Typography>
                <ResponsiveContainer width="100%" height={chartHeights.standard}>
                  <PieChart>
                    <Pie
                      data={funnelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={118}
                      dataKey="value"
                    >
                      {funnelData.map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} cursor={false} />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Box>

            <Box sx={{ ...tileSx, gridColumn: { xs: 'span 12', md: 'span 6' } }}>
              <Paper sx={panelSx}>
                <Typography variant="h6" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SchoolIcon color="primary" />
                  Branch Placement Rates
                </Typography>
                <ResponsiveContainer width="100%" height={chartHeights.standard}>
                  <BarChart data={branchChartData}>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                    <XAxis dataKey="branch" tick={{ fill: axisColor, fontSize: 12 }} tickFormatter={(value) => truncateLabel(value, 8)} />
                    <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                    <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursorStyle} />
                    <Bar dataKey="placementRate" fill="#8B5CF6" name="Placement Rate (%)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Box>

            <Box sx={{ ...tileSx, gridColumn: { xs: 'span 12', md: 'span 6' } }}>
              <Paper sx={panelSx}>
                <Typography variant="h6" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PaidIcon color="primary" />
                  Branch Average Package
                </Typography>
                <ResponsiveContainer width="100%" height={chartHeights.standard}>
                  <BarChart data={branchChartData}>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                    <XAxis dataKey="branch" tick={{ fill: axisColor, fontSize: 12 }} tickFormatter={(value) => truncateLabel(value, 8)} />
                    <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                    <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursorStyle} />
                    <Bar dataKey="avgPackage" fill="#06B6D4" name="Avg Package (LPA)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Box>

            {Array.isArray(cgpaData) && cgpaData.length > 0 && (
              <Box sx={tileSx}>
                <Paper sx={panelSx}>
                  <Typography variant="h6" sx={{ mb: 1.5 }}>CGPA Distribution vs Placement</Typography>
                  <ResponsiveContainer width="100%" height={chartHeights.standard}>
                    <LineChart data={cgpaData}>
                      <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                      <XAxis dataKey="range" tick={{ fill: axisColor, fontSize: 12 }} />
                      <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                      <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursorStyle} />
                      <Legend wrapperStyle={{ color: axisColor }} />
                      <Line type="monotone" dataKey="placementRate" stroke="#EF4444" strokeWidth={3} name="Placement Rate (%)" />
                    </LineChart>
                  </ResponsiveContainer>
                </Paper>
              </Box>
            )}

            <Box sx={{ ...tileSx, gridColumn: { xs: 'span 12', md: 'span 7' } }}>
              <Paper sx={panelSx}>
                <Typography variant="h6" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BusinessIcon color="primary" />
                  Top Companies by Applications
                </Typography>
                <ResponsiveContainer width="100%" height={chartHeights.large}>
                  <BarChart data={topCompaniesData} layout="vertical">
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                    <XAxis type="number" tick={{ fill: axisColor, fontSize: 12 }} />
                    <YAxis dataKey="name" type="category" width={isMobile ? 95 : isCompact ? 120 : 150} tick={{ fill: axisColor, fontSize: 11 }} tickFormatter={(value) => truncateLabel(value, isMobile ? 8 : 12)} />
                    <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursorStyle} />
                    <Legend wrapperStyle={{ color: axisColor }} />
                    <Bar dataKey="applications" fill="#4F46E5" name="Applications" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Box>

            <Box sx={{ ...tileSx, gridColumn: { xs: 'span 12', md: 'span 5' } }}>
              <Paper sx={panelSx}>
                <Typography variant="h6" sx={{ mb: 1.5 }}>Company Success Rates</Typography>
                <ResponsiveContainer width="100%" height={chartHeights.large}>
                  <BarChart data={topCompaniesData}>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      angle={-35}
                      textAnchor="end"
                      height={isMobile ? 90 : 110}
                      interval={0}
                      tick={{ fontSize: isMobile ? 10 : 11 }}
                      tickFormatter={(value) => truncateLabel(value, isMobile ? 8 : 11)}
                    />
                    <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                    <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursorStyle} />
                    <Bar dataKey="successRate" fill="#10B981" name="Success Rate (%)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Box>

          </Box>
        )}
      </Box>
    </Box>
  );
}

export default Analytics;
