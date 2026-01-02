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
  Alert
} from '@mui/material';
import {
  Business,
  CalendarToday,
  Description,
  Download,
  Event,
  ArrowBack,
  Delete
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
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);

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
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link onClick={() => navigate('/applications')} sx={{ cursor: 'pointer' }}>
          My Applications
        </Link>
        <Typography>{application.company}</Typography>
      </Breadcrumbs>

      <Button startIcon={<ArrowBack />} onClick={() => navigate('/applications')} sx={{ mb: 3 }}>
        Back
      </Button>

      <Paper sx={{ p: 4, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Business sx={{ fontSize: 48, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4">{application.company}</Typography>
              <Typography variant="h6" color="text.secondary">
                {application.position}
              </Typography>
            </Box>
          </Box>
          <StatusBadge status={appStatus} />
        </Box>

        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid size={12}>
            <Typography variant="caption">Package</Typography>
            <Typography variant="h6">₹{application.package} LPA</Typography>
          </Grid>
          <Grid size={12}>
            <Typography variant="caption">Applied On</Typography>
            <Typography>{formatDate(application.appliedAt)}</Typography>
          </Grid>
          <Grid size={12}>
            <Typography variant="caption">Application ID</Typography>
            <Typography>#{application.id}</Typography>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid size={12}>
          <StatusTimeline timeline={timeline} />

          {canWithdraw && (
            <Paper sx={{ p: 3, mt: 3 }}>
              <Button
                color="error"
                variant="outlined"
                startIcon={<Delete />}
                onClick={() => setWithdrawModalOpen(true)}
              >
                Withdraw Application
              </Button>
            </Paper>
          )}
        </Grid>

        <Grid size={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6">Documents Submitted</Typography>
            <Divider sx={{ mb: 2 }} />
            <List dense>
              {['Resume', '10th', '12th', 'Degree'].map((name, i) => {
                const doc = documents.find(d => {
                  const docType = (d.documentType || '').toLowerCase().trim();
                  const reqDoc = name.toLowerCase().trim();
                  // Exact match
                  if (docType === reqDoc) return true;
                  // Contains
                  if (docType.includes(reqDoc) || reqDoc.includes(docType)) return true;
                  // Resume/CV
                  if ((docType.includes('resume') || docType.includes('cv')) && (reqDoc.includes('resume') || reqDoc.includes('cv'))) return true;
                  // Marksheet
                  if (docType.includes('marksheet') && reqDoc.includes('marksheet')) {
                    if (docType.includes('10') && reqDoc.includes('10')) return true;
                    if (docType.includes('12') && reqDoc.includes('12')) return true;
                    if (docType.includes('graduation') && reqDoc.includes('degree')) return true;
                  }
                  // Aadhar/Aadhaar
                  if ((docType.includes('aadhar') || docType.includes('aadhaar')) && (reqDoc.includes('aadhar') || reqDoc.includes('aadhaar'))) return true;
                  return false;
                });
                return (
                  <ListItem key={`doc-${name}`}>
                    <ListItemIcon>
                      <Description />
                    </ListItemIcon>
                    <ListItemText
                      primary={name}
                      secondary={doc ? doc.verificationStatus : 'Not submitted'}
                    />
                    {doc && (
                      <Button size="small" onClick={async () => {
                        try {
                          // Use the same logic as DocumentLibrary.jsx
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
                          console.error(err);
                          // Optionally, show a toast or alert here
                        }
                      }}>
                        Download
                      </Button>
                    )}
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Feedback Section */}
      <FeedbackView feedback={application.feedback} />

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
