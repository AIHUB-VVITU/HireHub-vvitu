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
  Stack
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
  Pending
} from '@mui/icons-material';
import { applicationService } from '../services/applicationService';
import { documentService } from '../services/documentService';
import { formatDate } from '../utils/dateFormatter';
import { StatusBadge } from '../components/common/StatusBadge';
import StatusTimeline from '../components/applications/StatusTimeline';
import WithdrawConfirmation from '../components/applications/WithdrawConfirmation';
import FeedbackView from '../components/applications/FeedbackView';
import DriveUpdatesFeed from '../components/drives/DriveUpdatesFeed';
import { Loading } from '../components/common/Loading';
import toast from 'react-hot-toast';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [timelineExpanded, setTimelineExpanded] = useState(false);

  const { data: application, isLoading } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationService.getApplicationByIdWithFallback(id)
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
        <Alert severity="error">Application not found</Alert>
      </Container>
    );
  }

  const appStatus = application.status || 'Applied';
  const canWithdraw = ['Applied', 'Shortlisted'].includes(appStatus);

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

      {/* COMPACT HERO CARD */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Business sx={{ fontSize: 40, color: 'primary.main' }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                {application.company}
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" sx={{ fontSize: '1rem' }}>
                {application.position}
              </Typography>
            </Box>
          </Box>
          <StatusBadge status={appStatus} />
        </Box>

        <Divider sx={{ my: 1.5 }} />

        {/* COMPACT ONE-LINE INFO */}
        <Stack direction="row" spacing={3} divider={<Divider orientation="vertical" flexItem />} sx={{ flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              Package
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              ₹{application.package} LPA
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              Applied On
            </Typography>
            <Typography variant="body2">{formatDate(application.appliedAt)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              Application ID
            </Typography>
            <Typography variant="body2">#{application.id}</Typography>
          </Box>
        </Stack>
      </Paper>

      {/* 2-COLUMN GRID LAYOUT */}
      <Grid container spacing={2}>
        {/* LEFT COLUMN - Primary Information */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2}>
            {/* STATUS TIMELINE - Collapsible */}
            <Paper sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
                  📊 Application Status
                </Typography>
                <IconButton size="small" onClick={() => setTimelineExpanded(!timelineExpanded)}>
                  {timelineExpanded ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              
              <Collapse in={timelineExpanded}>
                <StatusTimeline timeline={timeline} />
              </Collapse>

              {!timelineExpanded && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip 
                    label={appStatus} 
                    color={
                      appStatus === 'Selected' ? 'success' : 
                      appStatus === 'Rejected' ? 'error' : 
                      appStatus === 'Interview' ? 'info' : 'warning'
                    }
                    size="small"
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                    Click to view detailed timeline
                  </Typography>
                </Box>
              )}

              {canWithdraw && (
                <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Button
                    color="error"
                    variant="outlined"
                    size="small"
                    startIcon={<Delete />}
                    onClick={() => setWithdrawModalOpen(true)}
                  >
                    Withdraw Application
                  </Button>
                </Box>
              )}
            </Paper>

            {/* DOCUMENTS - 2 Column Grid */}
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 1.5 }}>
                📄 Documents Submitted
              </Typography>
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
                      <Card variant="outlined" sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Description fontSize="small" color="action" />
                              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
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
                            sx={{ fontSize: '0.7rem', height: 20 }}
                          />
                          {doc && (
                            <Button 
                              size="small" 
                              fullWidth 
                              variant="text"
                              startIcon={<Download />}
                              sx={{ mt: 1, fontSize: '0.75rem' }}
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
            {/* PLACEMENT CONTACT - Compact */}
            {application.contactPerson && (
              <Paper sx={{ p: 2, bgcolor: 'primary.lighter' }}>
                <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person color="primary" fontSize="small" />
                  Placement Contact
                </Typography>
                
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
                    href={`mailto:${application.contactPerson.email}`}
                    clickable
                    sx={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                  />
                  <Chip
                    icon={<Phone />}
                    label={application.contactPerson.phone}
                    size="small"
                    component="a"
                    href={`tel:${application.contactPerson.phone}`}
                    clickable
                    sx={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                  />
                  {application.contactPerson.officeHours && (
                    <Chip
                      icon={<Schedule />}
                      label={application.contactPerson.officeHours}
                      size="small"
                      sx={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                    />
                  )}
                </Stack>

                {application.contactPerson.responsibilities && application.contactPerson.responsibilities.length > 0 && (
                  <Box sx={{ mt: 1.5, p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5, fontSize: '0.7rem' }}>
                      Can help with:
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      {application.contactPerson.responsibilities.join(' • ')}
                    </Typography>
                  </Box>
                )}
              </Paper>
            )}

            {/* DRIVE UPDATES */}
            {application.driveId && (
              <DriveUpdatesFeed driveId={application.driveId} showAddButton={false} />
            )}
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
