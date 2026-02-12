// pages/ApplicationDetail.jsx

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Breadcrumbs,
  Link,
  Divider,
  Alert,
  Chip,
  Collapse,
  IconButton,
  Stack,
  LinearProgress,
  useTheme
} from '@mui/material';
import {
  Business,
  CalendarToday,
  Description,
  Download,
  Event,
  ArrowBack,
  Delete,
  Person,
  Email,
  Phone,
  Schedule,
  ExpandMore,
  ExpandLess,
  CheckCircle,
  Cancel,
  Pending,
  Visibility,
  Edit,
  AccessTime,
  TrendingUp,
  Warning,
  WhatsApp,
  ChatBubble,
  NotificationAdd,
  Assignment,
  School,
  TipsAndUpdates,
  Groups,
  BarChart,
  MenuBook,
  Link as LinkIcon,
  CheckCircleOutline,
  HourglassEmpty,
  LocalLibrary
} from '@mui/icons-material';
import { applicationService } from '../services/applicationService';
import { documentService } from '../services/documentService';
import { formatDate } from '../utils/dateFormatter';
import { StatusBadge } from '../components/common/StatusBadge';
import StatusTimeline from '../components/applications/StatusTimeline';
import WithdrawConfirmation from '../components/applications/WithdrawConfirmation';
import FeedbackView from '../components/applications/FeedbackView';
import { Loading } from '../components/common/Loading';
import toast from 'react-hot-toast';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [timelineExpanded, setTimelineExpanded] = useState(true); // Auto-expanded for students

  const { data: application, isLoading, error } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationService.getApplicationByIdWithFallback(id),
    retry: 3,
    retryDelay: 1000, // Wait 1 second between retries
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['myDocuments'],
    queryFn: documentService.getMyDocuments
  });

  const withdrawMutation = useMutation({
    mutationFn: (reason) => applicationService.withdrawApplication(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries(['application', id]);
      queryClient.invalidateQueries(['myApplications']);
      toast.success('Application withdrawn successfully');
      navigate('/applications');
    }
  });

  if (isLoading) return <Loading />;

  if (!application) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Application not found. {error?.message && `Error: ${error.message}`}
        </Alert>
        <Button variant="contained" onClick={() => navigate('/applications')}>
          Back to My Applications
        </Button>
      </Container>
    );
  }

  const appStatus = application.status || 'Applied';
  const canWithdraw = ['Applied', 'Shortlisted'].includes(appStatus);

  // Calculate days since applied
  const daysSinceApplied = application.appliedAt 
    ? Math.floor((new Date() - new Date(application.appliedAt)) / (1000 * 60 * 60 * 24))
    : 0;

  // Check if deadline is approaching (within 3 days)
  const deadline = application.deadline || application.drive?.deadline;
  const daysUntilDeadline = deadline
    ? Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24))
    : null;
  const isDeadlineApproaching = daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 3;

  const timeline = [
    {
      title: 'Application Submitted',
      status: 'completed',
      date: application.appliedAt
    },
    {
      title: 'Under Review',
      status: appStatus !== 'Applied' ? 'completed' : 'current'
    },
    {
      title: 'Shortlisting',
      status: ['Shortlisted', 'Interview', 'Selected'].includes(appStatus)
        ? 'completed'
        : appStatus === 'Rejected'
        ? 'rejected'
        : 'pending'
    },
    {
      title: 'Interview',
      status:
        appStatus === 'Interview'
          ? 'current'
          : appStatus === 'Selected'
          ? 'completed'
          : 'pending'
    },
    {
      title: 'Final Result',
      status:
        appStatus === 'Selected'
          ? 'completed'
          : appStatus === 'Rejected'
          ? 'rejected'
          : 'pending'
    }
  ];

  // Calculate progress percentage
  const completedSteps = timeline.filter(t => t.status === 'completed').length;
  const progressPercentage = Math.round((completedSteps / timeline.length) * 100);

  // Calculate deadline progress for visual bar
  const totalDays = deadline ? Math.ceil((new Date(deadline) - new Date(application.appliedAt)) / (1000 * 60 * 60 * 24)) : 0;
  const remainingDays = daysUntilDeadline !== null ? daysUntilDeadline : 0;
  const deadlineProgress = totalDays > 0 ? Math.max(0, Math.min(100, ((totalDays - remainingDays) / totalDays) * 100)) : 0;
  const deadlineColor = remainingDays <= 1 ? 'error' : remainingDays <= 3 ? 'warning' : remainingDays <= 7 ? 'info' : 'success';

  // Determine next steps based on status
  const getNextSteps = () => {
    const missingDocs = ['Resume', '10th', '12th', 'Degree'].filter(name => {
      return !documents.find(d => {
        const docType = (d.documentType || '').toLowerCase().trim();
        const reqDoc = name.toLowerCase().trim();
        return docType === reqDoc || docType.includes(reqDoc) || reqDoc.includes(docType);
      });
    });

    switch (appStatus) {
      case 'Applied':
        return {
          title: '⏳ Application Under Review',
          actions: [
            missingDocs.length > 0 ? `Upload missing documents: ${missingDocs.join(', ')}` : 'All documents submitted ✓',
            'Check your email regularly for updates',
            'Prepare for potential aptitude test',
            daysUntilDeadline && daysUntilDeadline <= 7 ? `⚠️ Deadline in ${daysUntilDeadline} days` : null
          ].filter(Boolean),
          icon: HourglassEmpty,
          color: 'info'
        };
      case 'Shortlisted':
        return {
          title: '🎉 Congratulations! You\'re Shortlisted',
          actions: [
            'Prepare for interview - Review company profile',
            'Practice common interview questions',
            'Update your resume if needed',
            'Research the role and company culture',
            'Check interview schedule (if available)'
          ],
          icon: TipsAndUpdates,
          color: 'success'
        };
      case 'Interview':
        return {
          title: '📅 Interview Scheduled',
          actions: [
            application.interviewDate ? `Interview on ${formatDate(application.interviewDate)}` : 'Wait for interview date confirmation',
            'Prepare your introduction and key achievements',
            'Review technical concepts for your role',
            'Plan your interview outfit',
            'Test your internet connection if online'
          ],
          icon: Event,
          color: 'primary'
        };
      case 'Selected':
        return {
          title: '🎊 Congratulations! You\'re Selected',
          actions: [
            'Wait for official offer letter',
            'Prepare required documents for joining',
            'Review the offer details carefully',
            'Respond to the placement team',
            'Celebrate your success! 🎉'
          ],
          icon: CheckCircleOutline,
          color: 'success'
        };
      case 'Rejected':
        return {
          title: '💪 Keep Going - More Opportunities Ahead',
          actions: [
            'Review feedback if available',
            'Apply to other open drives',
            'Work on areas of improvement',
            'Connect with placement team for guidance',
            'Stay positive and keep trying!'
          ],
          icon: TrendingUp,
          color: 'warning'
        };
      default:
        return {
          title: '📋 Review Your Application',
          actions: [
            'Check all submitted documents',
            'Monitor application status regularly',
            'Contact placement team if you have questions'
          ],
          icon: Assignment,
          color: 'default'
        };
    }
  };

  const nextSteps = getNextSteps();

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link onClick={() => navigate('/applications')} sx={{ cursor: 'pointer' }}>
          My Applications
        </Link>
        <Typography>{application.company}</Typography>
      </Breadcrumbs>

      <Button startIcon={<ArrowBack />} onClick={() => navigate('/applications')} sx={{ mb: 2 }}>
        Back
      </Button>

      {/* DEADLINE ALERT */}
      {isDeadlineApproaching && (
        <Alert 
          severity="warning" 
          icon={<Warning />}
          sx={{ mb: 2 }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Deadline Approaching: {daysUntilDeadline === 0 ? 'Today' : `${daysUntilDeadline} day${daysUntilDeadline > 1 ? 's' : ''} left`}
          </Typography>
          <Typography variant="caption">
            Application deadline is on {formatDate(deadline)}
          </Typography>
        </Alert>
      )}

      {/* ENHANCED HERO CARD */}
      <Paper sx={{ 
        p: 2.5, 
        mb: 2, 
        background: isDarkMode 
          ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.8) 100%)'
          : 'linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%)'
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: 2,
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 2
              }}
            >
              <Business sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.75rem', mb: 0.5 }}>
                {application.company}
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ fontSize: '1.1rem', fontWeight: 500 }}>
                {application.position}
              </Typography>
            </Box>
          </Box>
          <StatusBadge status={appStatus} />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* DEADLINE PROGRESS BAR */}
        {deadline && (
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                ⏰ Deadline Progress
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem', color: `${deadlineColor}.main` }}>
                {daysUntilDeadline !== null && daysUntilDeadline >= 0 
                  ? `${daysUntilDeadline} ${daysUntilDeadline === 1 ? 'day' : 'days'} left` 
                  : 'Deadline passed'}
              </Typography>
            </Box>
            <Box sx={{ position: 'relative' }}>
              <LinearProgress 
                variant="determinate" 
                value={deadlineProgress} 
                color={deadlineColor}
                sx={{ 
                  height: 12, 
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 2
                  }
                }}
              />
              <Typography 
                variant="caption" 
                sx={{ 
                  position: 'absolute', 
                  left: '50%', 
                  top: '50%', 
                  transform: 'translate(-50%, -50%)',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  color: deadlineProgress > 50 ? 'white' : 'text.primary'
                }}
              >
                {Math.round(deadlineProgress)}%
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', display: 'block', mt: 0.5 }}>
              Deadline: {formatDate(deadline)}
            </Typography>
          </Box>
        )}

        {/* ENHANCED STATS GRID */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                ₹{application.package}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                LPA Package
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>
                {daysSinceApplied}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                Days Since Applied
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: daysUntilDeadline && daysUntilDeadline <= 3 ? 'error.main' : 'info.main' }}>
                {daysUntilDeadline !== null ? (daysUntilDeadline >= 0 ? daysUntilDeadline : '-') : 'N/A'}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                {daysUntilDeadline !== null ? 'Days to Deadline' : 'No Deadline'}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', display: 'block', mb: 0.5 }}>
                Applied On
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                {formatDate(application.appliedAt)}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* ACTION BUTTONS */}
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Visibility />}
            onClick={() => navigate(`/drives?openDrive=${application.driveId}`)}
            disabled={!application.driveId}
          >
            View Drive Details
          </Button>
          <Button
            variant="outlined"
            startIcon={<Edit />}
            onClick={() => navigate('/documents')}
          >
            Update Documents
          </Button>
          {canWithdraw && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<Delete />}
              onClick={() => setWithdrawModalOpen(true)}
            >
              Withdraw
            </Button>
          )}
        </Stack>

        {/* APPLICATION ID */}
        <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
            Application ID: <strong>#{application.id}</strong>
          </Typography>
        </Box>
      </Paper>

      {/* 2-COLUMN GRID LAYOUT */}
      <Grid container spacing={2}>
        {/* LEFT COLUMN - Primary Information */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2}>
            {/* STATUS TIMELINE - Auto-Expanded with Progress */}
            <Paper sx={{ p: 2.5, bgcolor: 'background.default' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUp color="primary" />
                  <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    Application Progress
                  </Typography>
                  <Chip 
                    label={`${progressPercentage}% Complete`} 
                    size="small" 
                    color="primary" 
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  />
                </Box>
                <IconButton size="small" onClick={() => setTimelineExpanded(!timelineExpanded)}>
                  {timelineExpanded ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              
              <Collapse in={timelineExpanded} timeout="auto">
                <StatusTimeline timeline={timeline} />
              </Collapse>

              {!timelineExpanded && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Chip 
                      label={appStatus} 
                      color={
                        appStatus === 'Selected' ? 'success' : 
                        appStatus === 'Rejected' ? 'error' : 
                        appStatus === 'Interview' ? 'info' : 'warning'
                      }
                      sx={{ fontWeight: 600, fontSize: '0.875rem' }}
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      Current Status • {progressPercentage}% Complete
                    </Typography>
                  </Box>
                  <Button size="small" endIcon={<ExpandMore />} onClick={() => setTimelineExpanded(true)} sx={{ fontSize: '0.875rem' }}>
                    View Timeline
                  </Button>
                </Box>
              )}
            </Paper>

            {/* NEXT STEPS CARD - NEW */}
            <Paper sx={{ 
              p: 2.5, 
              bgcolor: `${nextSteps.color}.lighter`,
              border: 2,
              borderColor: `${nextSteps.color}.main`,
              boxShadow: 3
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                {(() => {
                  const Icon = nextSteps.icon;
                  return <Icon color={nextSteps.color} sx={{ fontSize: 28 }} />;
                })()}
                <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  {nextSteps.title}
                </Typography>
              </Box>
              <List dense>
                {nextSteps.actions.map((action, idx) => (
                  <ListItem key={idx} sx={{ py: 0.5, px: 0 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <CheckCircle color={nextSteps.color} fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={action}
                      primaryTypographyProps={{ 
                        fontSize: '0.875rem',
                        fontWeight: action.includes('⚠️') || action.includes('Interview on') ? 600 : 400
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>

            {/* INTERVIEW INFORMATION CARD - NEW (if interview scheduled) */}
            {application.interviewDate && appStatus === 'Interview' && (
              <Paper sx={{ 
                p: 2.5, 
                bgcolor: 'primary.lighter',
                border: 2,
                borderColor: 'primary.main'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Event color="primary" sx={{ fontSize: 28 }} />
                  <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    📅 Upcoming Interview
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body1" sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 0.5 }}>
                    {formatDate(application.interviewDate)}
                  </Typography>
                  {application.interviewTime && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      ⏰ {application.interviewTime}
                    </Typography>
                  )}
                  {application.interviewMode && (
                    <Chip 
                      label={application.interviewMode} 
                      size="small" 
                      color="primary" 
                      sx={{ mt: 1, fontSize: '0.75rem' }}
                    />
                  )}
                </Box>
                {application.interviewLink && (
                  <Button 
                    variant="contained" 
                    fullWidth 
                    startIcon={<LinkIcon />}
                    href={application.interviewLink}
                    target="_blank"
                    sx={{ mb: 1, fontSize: '0.875rem' }}
                  >
                    Join Interview Link
                  </Button>
                )}
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<NotificationAdd />}
                  sx={{ fontSize: '0.875rem' }}
                >
                  Add to Calendar
                </Button>
              </Paper>
            )}

            {/* DOCUMENTS - Compact Grid */}
            <Paper sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Description color="primary" />
                  <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    Documents Submitted
                  </Typography>
                </Box>
                <Button 
                  size="small" 
                  startIcon={<Edit />}
                  onClick={() => navigate('/documents')}
                  variant="text"
                >
                  Manage
                </Button>
              </Box>
              <Grid container spacing={1.5}>
                {['Resume', '10th', '12th', 'Degree'].map((name) => {
                  const doc = documents.find(d => {
                    const docType = (d.documentType || '').toLowerCase().trim();
                    const reqDoc = name.toLowerCase().trim();
                    if (docType === reqDoc) return true;
                    if (docType.includes(reqDoc) || reqDoc.includes(docType)) return true;
                    if ((docType.includes('resume') || docType.includes('cv')) && (reqDoc.includes('resume') || reqDoc.includes('cv'))) return true;
                    if (docType.includes('marksheet') && reqDoc.includes('marksheet')) {
                      if (docType.includes('10') && reqDoc.includes('10')) return true;
                      if (docType.includes('12') && reqDoc.includes('12')) return true;
                      if (docType.includes('graduation') && reqDoc.includes('degree')) return true;
                    }
                    if ((docType.includes('aadhar') || docType.includes('aadhaar')) && (reqDoc.includes('aadhar') || reqDoc.includes('aadhaar'))) return true;
                    return false;
                  });

                  const statusColor = doc 
                    ? doc.verificationStatus === 'Verified' ? 'success' 
                    : doc.verificationStatus === 'Rejected' ? 'error' 
                    : 'warning'
                    : 'default';

                  const StatusIcon = doc 
                    ? doc.verificationStatus === 'Verified' ? CheckCircle 
                    : doc.verificationStatus === 'Rejected' ? Cancel 
                    : Pending
                    : Cancel;

                  return (
                    <Grid size={{ xs: 12, sm: 6 }} key={name}>
                      <Card variant="outlined" sx={{ height: '100%', transition: 'all 0.2s', '&:hover': { boxShadow: 3, transform: 'translateY(-2px)', borderColor: 'primary.main' } }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Description fontSize="small" color="action" />
                              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.938rem' }}>
                                {name}
                              </Typography>
                            </Box>
                            <StatusIcon fontSize="small" color={statusColor} />
                          </Box>
                          <Chip 
                            label={doc ? doc.verificationStatus : 'Not submitted'} 
                            size="small" 
                            color={statusColor}
                            variant="outlined"
                            sx={{ fontSize: '0.75rem', height: 22 }}
                          />
                          {doc && (
                            <Button 
                              size="small" 
                              fullWidth 
                              variant="text"
                              startIcon={<Download />}
                              sx={{ mt: 1, fontSize: '0.875rem' }}
                              onClick={async () => {
                                try {
                                  const res = await documentService.downloadDocument(doc.id || doc._id);
                                  const blob = await res.blob();
                                  const url = window.URL.createObjectURL(blob);
                                  const a = window.document.createElement('a');
                                  a.href = url;
                                  a.download = doc.name || doc.documentType || 'document.pdf';
                                  window.document.body.appendChild(a);
                                  a.click();
                                  a.remove();
                                  window.URL.revokeObjectURL(url);
                                } catch (err) {
                                  toast.error('Failed to download file');
                                }
                              }}
                            >
                              Download
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Paper>

            {/* FEEDBACK */}
            <FeedbackView feedback={application.feedback} />
          </Stack>
        </Grid>

        {/* RIGHT COLUMN - Support & Updates */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2}>
            {/* PLACEMENT CONTACT - Enhanced */}
            {application.contactPerson && (
              <Paper sx={{ p: 2.5, bgcolor: 'primary.lighter', border: 1, borderColor: 'primary.light' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Person color="primary" />
                  <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    Placement Contact
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {application.contactPerson.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    {application.contactPerson.role}
                    {application.contactPerson.department && ` • ${application.contactPerson.department}`}
                  </Typography>
                </Box>

                <Stack spacing={1}>
                  <Chip
                    icon={<Email />}
                    label={application.contactPerson.email}
                    size="small"
                    component="a"
                    href={`mailto:${application.contactPerson.email}?subject=Regarding ${application.company} Application`}
                    clickable
                    sx={{ justifyContent: 'flex-start', fontSize: '0.813rem' }}
                  />
                  <Chip
                    icon={<Phone />}
                    label={application.contactPerson.phone}
                    size="small"
                    component="a"
                    href={`tel:${application.contactPerson.phone}`}
                    clickable
                    sx={{ justifyContent: 'flex-start', fontSize: '0.813rem' }}
                  />
                  {application.contactPerson.whatsapp && (
                    <Chip
                      icon={<WhatsApp />}
                      label="WhatsApp Message"
                      size="small"
                      component="a"
                      href={`https://wa.me/${application.contactPerson.whatsapp.replace(/\D/g, '')}?text=Hi, I have a query regarding ${application.company} placement drive`}
                      target="_blank"
                      clickable
                      color="success"
                      sx={{ justifyContent: 'flex-start', fontSize: '0.813rem' }}
                    />
                  )}
                  {application.contactPerson.officeHours && (
                    <Chip
                      icon={<Schedule />}
                      label={application.contactPerson.officeHours}
                      size="small"
                      sx={{ justifyContent: 'flex-start', fontSize: '0.813rem' }}
                    />
                  )}
                </Stack>

                {/* Quick Action Buttons */}
                <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                  <Button 
                    variant="contained" 
                    size="small" 
                    fullWidth
                    startIcon={<ChatBubble />}
                    href={`mailto:${application.contactPerson.email}?subject=Query: ${application.company} Application&body=Dear ${application.contactPerson.name},%0D%0A%0D%0AI have a query regarding my application for ${application.position} at ${application.company}.%0D%0A%0D%0AApplication ID: ${application.id}%0D%0A%0D%0A`}
                    sx={{ fontSize: '0.813rem' }}
                  >
                    Send Query
                  </Button>
                </Box>

                {application.contactPerson.responsibilities && application.contactPerson.responsibilities.length > 0 && (
                  <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                      Can help with:
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                      {application.contactPerson.responsibilities.join(' • ')}
                    </Typography>
                  </Box>
                )}
              </Paper>
            )}

            {/* APPLICATION ANALYTICS - NEW */}
            <Paper sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <BarChart color="primary" />
                <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  Application Stats
                </Typography>
              </Box>
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Groups color="action" fontSize="small" />
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                      Total Applicants
                    </Typography>
                  </Box>
                  <Chip 
                    label={application.totalApplicants || '250+'} 
                    size="small" 
                    color="info"
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUp color="action" fontSize="small" />
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                      Success Rate
                    </Typography>
                  </Box>
                  <Chip 
                    label={application.successRate || '15-20%'} 
                    size="small" 
                    color="success"
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTime color="action" fontSize="small" />
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                      Avg. Response Time
                    </Typography>
                  </Box>
                  <Chip 
                    label={application.avgResponseTime || '7-10 days'} 
                    size="small" 
                    color="default"
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  />
                </Box>
              </Stack>
            </Paper>

            {/* RELATED RESOURCES - NEW */}
            <Paper sx={{ p: 2.5, bgcolor: 'info.lighter' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LocalLibrary color="info" />
                <Typography variant="h6" sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  Preparation Resources
                </Typography>
              </Box>
              <Stack spacing={1}>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<MenuBook />}
                  onClick={() => window.open(`https://www.google.com/search?q=${application.company}+interview+experience`, '_blank')}
                  sx={{ justifyContent: 'flex-start', fontSize: '0.875rem' }}
                >
                  Interview Experiences
                </Button>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<School />}
                  onClick={() => window.open(`https://www.google.com/search?q=${application.company}+company+culture`, '_blank')}
                  sx={{ justifyContent: 'flex-start', fontSize: '0.875rem' }}
                >
                  Company Research
                </Button>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<TipsAndUpdates />}
                  onClick={() => window.open(`https://www.google.com/search?q=${application.position}+interview+questions`, '_blank')}
                  sx={{ justifyContent: 'flex-start', fontSize: '0.875rem' }}
                >
                  Role-Specific Tips
                </Button>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<Assignment />}
                  onClick={() => navigate('/documents')}
                  sx={{ justifyContent: 'flex-start', fontSize: '0.875rem' }}
                >
                  Resume Templates
                </Button>
              </Stack>
              <Alert severity="info" sx={{ mt: 2, fontSize: '0.813rem' }}>
                💡 <strong>Pro Tip:</strong> Connect with seniors who got placed in {application.company} for insider tips!
              </Alert>
            </Paper>
          </Stack>
        </Grid>
      </Grid>

      <WithdrawConfirmation
        open={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        onConfirm={(reason) => withdrawMutation.mutate(reason)}
        isLoading={withdrawMutation.isPending}
      />
    </Container>
  );
};

export default ApplicationDetail;
