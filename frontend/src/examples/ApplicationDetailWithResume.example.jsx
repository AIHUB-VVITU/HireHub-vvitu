// Example: How to integrate ApplicationResumeManager into your ApplicationDetail page

import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, Paper, Typography, Divider, Grid } from '@mui/material';
import { applicationService } from '../services/applicationService';
import ApplicationResumeManager from '../components/applications/ApplicationResumeManager';
import toast from 'react-hot-toast';

const ApplicationDetailWithResume = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();

  // Fetch application details
  const { data: application, isLoading } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationService.getApplicationById(id)
  });

  // Resume update mutation
  const updateResumeMutation = useMutation({
    mutationFn: async ({ applicationId, resumeData }) => {
      // If new file is uploaded, upload it first
      if (resumeData.file) {
        const formData = new FormData();
        formData.append('file', resumeData.file);
        formData.append('type', 'Resume');
        
        // Upload file to documents
        const uploadedDoc = await documentService.uploadDocument(formData);
        
        // Update application with new resume reference
        return applicationService.updateApplicationResume(applicationId, {
          resumeId: uploadedDoc.id,
          resumeType: 'drive-specific',
          resumeName: uploadedDoc.name,
          resumeSize: uploadedDoc.size,
          resumeUrl: uploadedDoc.url
        });
      } else {
        // Using existing resume (profile or drive-specific)
        return applicationService.updateApplicationResume(applicationId, resumeData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['application', id]);
      queryClient.invalidateQueries(['myApplications']);
      toast.success('Resume updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update resume');
    }
  });

  const handleResumeUpdate = (applicationId, resumeData) => {
    updateResumeMutation.mutate({ applicationId, resumeData });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <Box sx={{ p: 3 }}>
      {/* Application Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          {application.company}
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {application.position}
        </Typography>
      </Paper>

      {/* Application Details */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Application Status
            </Typography>
            {/* Your existing application status content */}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Quick Info
            </Typography>
            {/* Your existing quick info content */}
          </Paper>
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* 🆕 Resume Management Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <ApplicationResumeManager
          application={application}
          onUpdateResume={handleResumeUpdate}
          isLoading={updateResumeMutation.isPending}
        />
      </Paper>

      {/* Rest of your application details */}
    </Box>
  );
};

export default ApplicationDetailWithResume;
