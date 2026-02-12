import { useState } from 'react';
import { Box, Typography, Chip, Stack, Grid, Alert, Paper, Button } from '@mui/material';
import { CheckCircle, Cancel, School, Upload, Email, Description, Phone, BusinessCenter, AccessTime } from '@mui/icons-material';
import { formatDate } from '../../../utils/dateFormatter';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { driveService } from '../../../services/driveService';
import { studentService } from '../../../services/studentService';
import { checkEligibility } from '../../../utils/eligibilityChecker';
import ApplyModal from '../ApplyModal';

const OverviewTab = ({ drive }) => {
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch student profile
  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  const student = {
    branch: profile?.branch,
    cgpa: profile?.cgpa,
    backlogs: profile?.backlogs,
    year: profile?.year
  };

  const eligibility = checkEligibility(student, drive.eligibilityCriteria);
  const criteria = drive.eligibilityCriteria || {};

  // Apply mutation
  const applyMutation = useMutation({
    mutationFn: (data) => driveService.applyToDrive(drive.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['drives']);
      queryClient.invalidateQueries(['myApplications']);
      setApplyModalOpen(false);
    }
  });

  const handleConfirmApply = (applicationData) => {
    applyMutation.mutate(applicationData);
  };

  const handleApply = () => {
    setApplyModalOpen(true);
  };

  // Documents list
  const defaultDocuments = [
    'Updated Resume (PDF)',
    'Academic Transcripts',
    'Government ID'
  ];
  const documents = drive.requiredDocuments || defaultDocuments;

  return (
    <Box>
      <Grid container spacing={2}>
        {/* Eligibility Banner - Full Width */}
        <Grid size={{ xs: 12 }}>
          <Alert 
            severity={eligibility.isEligible ? 'success' : 'error'} 
            icon={eligibility.isEligible ? <CheckCircle /> : <Cancel />}
            sx={{ py: 1 }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {eligibility.isEligible ? '\u2713 YOU ARE ELIGIBLE' : '\u2717 NOT ELIGIBLE'}
              </Typography>
              {drive.ctcBreakdown && (
                <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                  <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>CTC:</Typography>
                  <Chip label={`₹${drive.ctc}L`} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }} />
                  <Chip label={`Base: ${drive.ctcBreakdown.base}L`} variant="outlined" size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
                  <Chip label={`Bonus: ${drive.ctcBreakdown.bonus}L`} variant="outlined" size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
                </Box>
              )}
            </Box>
            {!eligibility.isEligible && eligibility.reasons && eligibility.reasons.length > 0 && (
              <Typography variant="caption" sx={{ fontSize: '0.72rem', display: 'block', mt: 0.5 }}>
                {eligibility.reasons.join('; ')}
              </Typography>
            )}
          </Alert>
        </Grid>

        {/* Eligibility Criteria */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'primary.main', fontSize: '0.85rem' }}>
            Eligibility Criteria
          </Typography>
          <Stack spacing={0.75}>
            {criteria.branches && criteria.branches.length > 0 && (
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.75rem', mb: 0.5 }}>
                  <School sx={{ fontSize: 16 }} /> Branches
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {criteria.branches.map((branch, idx) => (
                    <Chip 
                      key={idx}
                      label={branch} 
                      size="small" 
                      color={profile?.branch === branch ? 'success' : 'default'}
                      sx={{ height: 20, fontSize: '0.75rem' }}
                    />
                  ))}
                </Box>
              </Box>
            )}
            
            {criteria.minCGPA !== undefined && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>Min CGPA:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant="body2" component="span" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                    ≥ {criteria.minCGPA}
                  </Typography>
                  {profile?.cgpa !== undefined && (
                    <Chip 
                      label={`Your CGPA: ${profile.cgpa}`}
                      size="small" 
                      color={profile.cgpa >= criteria.minCGPA ? 'success' : 'error'}
                      sx={{ height: 18, fontSize: '0.7rem' }}
                    />
                  )}
                </Box>
              </Box>
            )}
            
            {criteria.maxBacklogs !== undefined && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>Max Backlogs:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant="body2" component="span" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                    {criteria.maxBacklogs === 0 ? 'No Backlogs Allowed' : `≤ ${criteria.maxBacklogs}`}
                  </Typography>
                  {profile?.backlogs !== undefined && (
                    <Chip 
                      label={`You: ${profile.backlogs}`}
                      size="small" 
                      color={profile.backlogs <= criteria.maxBacklogs ? 'success' : 'error'}
                      sx={{ height: 18, fontSize: '0.7rem' }}
                    />
                  )}
                </Box>
              </Box>
            )}
          </Stack>
        </Grid>

        {/* Documents + Apply */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.85rem' }}>
            <Description sx={{ fontSize: 16 }} /> Required Documents
          </Typography>
          
          <Stack spacing={0.5}>
            {documents.slice(0, 3).map((doc, index) => {
              const docName = typeof doc === 'string' ? doc : doc.name;
              return (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, p: 0.5, bgcolor: 'background.paper', borderRadius: 1, border: 1, borderColor: 'divider' }}>
                  <CheckCircle sx={{ fontSize: 14, color: 'action.disabled' }} />
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', flex: 1 }}>
                    {docName}
                  </Typography>
                </Box>
              );
            })}
            {documents.length > 3 && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', mt: 0.5 }}>
                +{documents.length - 3} more documents required
              </Typography>
            )}
            {eligibility.isEligible && !drive.isExpired && (
              <Button 
                variant="contained" 
                size="small" 
                startIcon={<Upload />}
                sx={{ mt: 1 }}
                onClick={handleApply}
              >
                Upload Documents & Apply
              </Button>
            )}
          </Stack>
        </Grid>

        {/* Contact Footer */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 2, bgcolor: 'info.lighter', border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'primary.main', fontSize: '0.85rem' }}>
              📞 Placement Contact
            </Typography>
            
            {drive.contactPerson ? (
              <Grid container spacing={2}>
                {/* Contact Person Details */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {drive.contactPerson.name}
                      </Typography>
                      <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                        {drive.contactPerson.role}{drive.contactPerson.department ? ` • ${drive.contactPerson.department}` : ''}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Email sx={{ fontSize: 16, color: 'info.main' }} />
                        <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                          {drive.contactPerson.email}
                        </Typography>
                      </Box>
                      {drive.contactPerson.phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Phone sx={{ fontSize: 16, color: 'info.main' }} />
                          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                            {drive.contactPerson.phone}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Grid>

                {/* Office Hours & Responsibilities */}
                <Grid size={{ xs: 12, md: 6 }}>
                  {drive.contactPerson.officeHours && (
                    <Box sx={{ mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <AccessTime sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
                          Office Hours
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                        {drive.contactPerson.officeHours}
                      </Typography>
                    </Box>
                  )}
                  
                  {drive.contactPerson.responsibilities && drive.contactPerson.responsibilities.length > 0 && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <BusinessCenter sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
                          Handles
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {drive.contactPerson.responsibilities.slice(0, 3).map((resp, idx) => (
                          <Chip 
                            key={idx}
                            label={resp} 
                            size="small" 
                            variant="outlined"
                            sx={{ height: 18, fontSize: '0.65rem' }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                  
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'info.main', display: 'block', mt: 1 }}>
                    💡 Response within 24 hours
                  </Typography>
                </Grid>
              </Grid>
            ) : (
              // Fallback if no contact person
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Email sx={{ fontSize: 18, color: 'info.main' }} />
                  <Box>
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block' }}>
                      Need help? Contact Support
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {drive.contactEmail || 'placement@vvit.ac.in'}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'info.main' }}>
                  💡 Response within 24 hours
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Apply Modal */}
      <ApplyModal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        drive={drive}
        onApply={handleConfirmApply}
        isLoading={applyMutation.isPending}
      />
    </Box>
  );
};

export default OverviewTab;
