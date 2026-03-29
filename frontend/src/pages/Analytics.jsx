import { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Divider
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
  ResponsiveContainer
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import analyticsService from '../services/analyticsService';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SchoolIcon from '@mui/icons-material/School';
import BusinessIcon from '@mui/icons-material/Business';
import PsychologyIcon from '@mui/icons-material/Psychology';
import InfoIcon from '@mui/icons-material/Info';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

function Analytics() {
  const [activeTab, setActiveTab] = useState(0);

  // Fetch all analytics data
  const { data: personalData, isLoading: personalLoading, error: personalError } = useQuery({
    queryKey: ['personalAnalytics'],
    queryFn: analyticsService.getPersonalAnalytics
  });

  const { data: branchData, isLoading: branchLoading, error: branchError } = useQuery({
    queryKey: ['branchAnalytics'],
    queryFn: analyticsService.getBranchAnalytics
  });

  const { data: companyData, isLoading: companyLoading, error: companyError } = useQuery({
    queryKey: ['companyAnalytics'],
    queryFn: analyticsService.getCompanyAnalytics
  });

  const { data: skillsData, isLoading: skillsLoading, error: skillsError } = useQuery({
    queryKey: ['skillsAnalytics'],
    queryFn: analyticsService.getSkillsAnalytics
  });

  const { data: cgpaData, isLoading: cgpaLoading, error: cgpaError } = useQuery({
    queryKey: ['cgpaDistribution'],
    queryFn: analyticsService.getCGPADistribution
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // My Performance Tab
  const MyPerformanceTab = () => {
    if (personalLoading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
          <CircularProgress />
        </Box>
      );
    }

    if (personalError) {
      return <Alert severity="error">Error loading personal analytics: {personalError.message}</Alert>;
    }

    // Add null checks and default values
    if (!personalData) {
      return <Alert severity="info">No analytics data available yet.</Alert>;
    }

    const userStats = personalData.userStats || {};
    const branchAverage = personalData.branchAverage || {};
    const insights = personalData.insights || [];

    // Prepare comparison data for chart
    const comparisonData = [
      {
        name: 'Applications',
        You: userStats.applicationsSubmitted || 0,
        'Branch Avg': branchAverage.applicationsPerStudent || 0
      },
      {
        name: 'Shortlisted',
        You: userStats.shortlisted || 0,
        'Branch Avg': branchAverage.avgShortlisted || 0
      },
      {
        name: 'Avg Package',
        You: userStats.avgPackageOffered || 0,
        'Branch Avg': branchAverage.avgPackage || 0
      }
    ];

    return (
      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Applications Submitted
              </Typography>
              <Typography variant="h4">{userStats.applicationsSubmitted || 0}</Typography>
              <Typography variant="body2" color="textSecondary">
                Branch Average: {(branchAverage.applicationsPerStudent || 0).toFixed(1)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Shortlisted
              </Typography>
              <Typography variant="h4">{userStats.shortlisted || 0}</Typography>
              <Typography variant="body2" color="textSecondary">
                Branch Average: {(branchAverage.avgShortlisted || 0).toFixed(1)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Placement Status
              </Typography>
              <Typography variant="h4">
                {userStats.isPlaced ? 'Placed' : 'Seeking'}
              </Typography>
              {userStats.isPlaced && userStats.avgPackageOffered && (
                <Typography variant="body2" color="primary">
                  Package: {userStats.avgPackageOffered.toFixed(1)} LPA
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Comparison Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Performance Comparison
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="You" fill="#8884d8" />
                <Bar dataKey="Branch Avg" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Insights */}
        {insights && insights.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon color="primary" />
                Personalized Insights
              </Typography>
              <List>
                {insights.map((insight, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={insight}
                      primaryTypographyProps={{
                        sx: {
                          bgcolor: 'primary.light',
                          color: 'primary.contrastText',
                          p: 1.5,
                          borderRadius: 1,
                          fontSize: '0.95rem'
                        }
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        )}
      </Grid>
    );
  };

  // Branch Insights Tab
  const BranchInsightsTab = () => {
    if (branchLoading || cgpaLoading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
          <CircularProgress />
        </Box>
      );
    }

    if (branchError) {
      return <Alert severity="error">Error loading branch analytics: {branchError.message}</Alert>;
    }

    if (!branchData) {
      return <Alert severity="warning">No branch data available</Alert>;
    }

    // Prepare branch comparison data
    const branchChartData = Object.entries(branchData).map(([branch, stats]) => ({
      branch,
      students: stats.totalStudents,
      placementRate: stats.placementRate,
      avgPackage: stats.avgPackage,
      applications: stats.applicationsPerStudent
    }));

    return (
      <Grid container spacing={3}>
        {/* Branch Comparison Cards */}
        {Object.entries(branchData).map(([branch, stats]) => (
          <Grid item xs={12} md={6} lg={4} key={branch}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {branch}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Total Students: <strong>{stats.totalStudents || 0}</strong>
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Placement Rate: <strong>{(stats.placementRate || 0).toFixed(1)}%</strong>
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={stats.placementRate || 0}
                    sx={{ mt: 0.5, mb: 2, height: 8, borderRadius: 1 }}
                  />
                  <Typography variant="body2" color="textSecondary">
                    Avg Package: <strong>{(stats.avgPackage || 0).toFixed(1)} LPA</strong>
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Applications/Student: <strong>{(stats.applicationsPerStudent || 0).toFixed(1)}</strong>
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {/* Branch Comparison Bar Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Placement Rate by Branch
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="branch" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="placementRate" fill="#8884d8" name="Placement Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Average Package Comparison */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Average Package by Branch
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="branch" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgPackage" fill="#82ca9d" name="Avg Package (LPA)" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* CGPA Distribution */}
        {cgpaData && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                CGPA-wise Placement Rate
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={cgpaData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="placementRate" stroke="#8884d8" name="Placement Rate (%)" />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        )}
      </Grid>
    );
  };

  // Company Insights Tab
  const CompanyInsightsTab = () => {
    if (companyLoading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
          <CircularProgress />
        </Box>
      );
    }

    if (companyError) {
      return <Alert severity="error">Error loading company analytics: {companyError.message}</Alert>;
    }

    if (!companyData) {
      return <Alert severity="warning">No company data available</Alert>;
    }

    const topCompanies = companyData.topCompanies || [];

    // Prepare data for charts
    const topCompaniesData = topCompanies.slice(0, 10).map(company => ({
      name: company.company,
      applications: company.totalApplications,
      successRate: company.successRate
    }));

    return (
      <Grid container spacing={3}>
        {/* Top Companies by Applications */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Top 10 Companies by Applications
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topCompaniesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip />
                <Legend />
                <Bar dataKey="applications" fill="#8884d8" name="Total Applications" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Success Rate Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Success Rate by Company (Top 10)
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topCompaniesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="successRate" fill="#82ca9d" name="Success Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Company List with Details */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              All Companies - Detailed Statistics
            </Typography>
            <List>
              {topCompanies.map((company, index) => (
                <Box key={index}>
                  <ListItem>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={4}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {company.company}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={8}>
                        <Grid container spacing={1}>
                          <Grid item>
                            <Chip
                              label={`${company.totalApplications} Applications`}
                              color="primary"
                              size="small"
                            />
                          </Grid>
                          <Grid item>
                            <Chip
                              label={`${(company.successRate || 0).toFixed(1)}% Success`}
                              color="success"
                              size="small"
                            />
                          </Grid>
                          <Grid item>
                            <Chip
                              label={`${company.selected} Selected`}
                              color="secondary"
                              size="small"
                            />
                          </Grid>
                        </Grid>
                      </Grid>
                    </Grid>
                  </ListItem>
                  {index < topCompanies.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  // Skills & Trends Tab
  const SkillsTrendsTab = () => {
    if (skillsLoading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
          <CircularProgress />
        </Box>
      );
    }

    if (skillsError) {
      return <Alert severity="error">Error loading skills analytics: {skillsError.message}</Alert>;
    }

    if (!skillsData) {
      return <Alert severity="warning">No skills data available</Alert>;
    }

    const topSkills = skillsData.topSkills || [];

    return (
      <Grid container spacing={3}>
        {/* Skills Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Most In-Demand Skills
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={topSkills.slice(0, 7)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ skill, percentage }) => `${skill} (${(percentage || 0).toFixed(0)}%)`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="percentage"
                >
                  {topSkills.slice(0, 7).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Skills Bar Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Skills Demand Score
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topSkills.slice(0, 10)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="skill" type="category" width={120} />
                <Tooltip />
                <Legend />
                <Bar dataKey="demandScore" fill="#8884d8" name="Demand Score" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Skills List with Details */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Top Skills in Placed Students
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {topSkills.map((skill, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" color="primary" gutterBottom>
                        {skill.skill}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Found in <strong>{skill.count}</strong> placed students
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Presence: <strong>{(skill.percentage || 0).toFixed(1)}%</strong>
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={skill.percentage || 0}
                        sx={{ mt: 1, height: 6, borderRadius: 1 }}
                      />
                      <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                        Demand Score: {(skill.demandScore || 0).toFixed(1)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TrendingUpIcon fontSize="large" color="primary" />
          Placement Analytics
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Gain insights into your placement performance and trends
        </Typography>
      </Box>

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<TrendingUpIcon />}
            label="My Performance"
            iconPosition="start"
          />
          <Tab
            icon={<SchoolIcon />}
            label="Branch Insights"
            iconPosition="start"
          />
          <Tab
            icon={<BusinessIcon />}
            label="Company Insights"
            iconPosition="start"
          />
          <Tab
            icon={<PsychologyIcon />}
            label="Skills & Trends"
            iconPosition="start"
          />
        </Tabs>
      </Paper>

      <Box sx={{ mt: 3 }}>
        {activeTab === 0 && <MyPerformanceTab />}
        {activeTab === 1 && <BranchInsightsTab />}
        {activeTab === 2 && <CompanyInsightsTab />}
        {activeTab === 3 && <SkillsTrendsTab />}
      </Box>
    </Container>
  );
}

export default Analytics;
