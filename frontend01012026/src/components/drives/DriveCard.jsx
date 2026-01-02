import { useState } from 'react';
import { Card, CardContent, Typography, Chip, Button, Box, Stack, Divider, IconButton } from '@mui/material';
import { Business, LocationOn, CalendarToday, CheckCircle, Cancel, People, Visibility, Send, School, TrendingUp, ExpandMore, ExpandLess } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDeadline } from '../../utils/dateFormatter';
import { checkEligibility } from '../../utils/eligibilityChecker';
import { EligibilityBadge } from '../common/StatusBadge';
import { studentService } from '../../services/studentService';
import { applicationService } from '../../services/applicationService';
import DriveDetailsPanel from './DriveDetailsPanel';
import ApplyModal from './ApplyModal';
import toast from 'react-hot-toast';

const DriveCard = ({ drive, appliedDrives = [], applications = [], viewMode = 'grid', isExpanded = false, onToggle }) => {
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch student profile once; React Query will cache across cards
  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  const isApplied = appliedDrives?.some(id => id === drive.id);
  const deadline = formatDeadline(drive.deadline);
  
  // Check eligibility
  const student = {
    branch: profile?.branch,
    cgpa: profile?.cgpa,
    backlogs: profile?.backlogs,
    year: profile?.year
  };
  
  const eligibility = checkEligibility(student, drive.eligibilityCriteria);
  
  // Application mutation
  const applyMutation = useMutation({
    mutationFn: (applicationData) => applicationService.createApplication(applicationData),
    onSuccess: () => {
      toast.success('Application submitted successfully!');
      setApplyModalOpen(false);
      queryClient.invalidateQueries(['myApplications']);
      queryClient.invalidateQueries(['drives']);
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

  // List view mode - horizontal layout
  if (viewMode === 'list') {
    return (
      <Card 
        sx={{ 
          transition: 'all 0.3s',
          '&:hover': {
            boxShadow: 4
          },
          opacity: drive.isExpired ? 0.6 : 1
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Company & Role */}
            <Box sx={{ flex: '1 1 300px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Business color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {drive.company}
                </Typography>
                {isApplied && (
                  <Chip label="Applied" color="success" size="small" icon={<CheckCircle />} />
                )}
                {drive.isExpired && (
                  <Chip label="Expired" color="error" size="small" />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {drive.role}
              </Typography>
              {/* Inline Eligibility Criteria */}
              {drive.eligibilityCriteria && (
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mt: 0.5 }}>
                  {drive.eligibilityCriteria.branches && drive.eligibilityCriteria.branches.length > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                      <School fontSize="inherit" /> {drive.eligibilityCriteria.branches.join(', ')}
                    </Typography>
                  )}
                  {drive.eligibilityCriteria.minCGPA && (
                    <Typography variant="caption" color="text.secondary">
                      • CGPA ≥ {drive.eligibilityCriteria.minCGPA}
                    </Typography>
                  )}
                  {drive.eligibilityCriteria.maxBacklogs !== undefined && (
                    <Typography variant="caption" color="text.secondary">
                      • Max {drive.eligibilityCriteria.maxBacklogs} Backlog{drive.eligibilityCriteria.maxBacklogs !== 1 ? 's' : ''}
                    </Typography>
                  )}
                </Box>
              )}
            </Box>

            {/* CTC */}
            <Box sx={{ flex: '0 0 120px', textAlign: 'center' }}>
              <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                ₹{drive.ctc} LPA
              </Typography>
            </Box>

            {/* Location */}
            <Box sx={{ flex: '0 0 150px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {Array.isArray(drive.location) ? drive.location.join(', ') : drive.location}
                </Typography>
              </Box>
            </Box>

            {/* Deadline */}
            <Box sx={{ flex: '0 0 180px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarToday fontSize="small" color="action" />
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: deadline.color,
                    fontWeight: deadline.urgent ? 600 : 400 
                  }}
                >
                  {deadline.text}
                </Typography>
              </Box>
            </Box>

            {/* Eligibility */}
            <Box sx={{ flex: '0 0 120px' }}>
              <EligibilityBadge eligible={eligibility.isEligible} />
            </Box>

            {/* Transparency Metrics */}
            {drive.transparencyMetrics && (
              <Box sx={{ flex: '1 1 300px', display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip 
                  icon={<People fontSize="small" />} 
                  label={`Eligible: ${drive.transparencyMetrics.eligibleCount}`} 
                  size="small" 
                  variant="outlined"
                  color="primary"
                />
                <Chip 
                  icon={<Visibility fontSize="small" />} 
                  label={`Viewed: ${drive.transparencyMetrics.viewCount}`} 
                  size="small" 
                  variant="outlined"
                />
                <Chip 
                  icon={<Send fontSize="small" />} 
                  label={`Applied: ${drive.transparencyMetrics.appliedCount}`} 
                  size="small" 
                  variant="outlined"
                  color="success"
                />
                {/* Competition Indicator */}
                {(() => {
                  const { eligibleCount, appliedCount } = drive.transparencyMetrics;
                  if (eligibleCount === 0) return null;
                  const percentage = (appliedCount / eligibleCount) * 100;
                  
                  let level, color, message;
                  if (percentage < 10) {
                    level = 'LOW'; color = 'success'; 
                    message = 'Be the first!';
                  } else if (percentage < 30) {
                    level = 'MEDIUM'; color = 'warning';
                    message = 'Apply soon!';
                  } else if (percentage < 50) {
                    level = 'HIGH'; color = 'error';
                    message = 'Stand out!';
                  } else {
                    level = 'VERY HIGH'; color = 'error';
                    message = 'Very competitive';
                  }
                  
                  return (
                    <Chip 
                      label={`Competition: ${level} - ${message}`}
                      color={color}
                      size="small"
                      icon={<TrendingUp fontSize="small" />}
                    />
                  );
                })()}
              </Box>
            )}

            {/* Actions */}
            <Box sx={{ flex: '0 0 auto', display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={handleToggleExpansion}
                endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
              >
                {isExpanded ? 'Hide' : 'View'}
              </Button>
              {!drive.isExpired && eligibility.isEligible && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => {
                    if (isApplied) {
                      const application = applications?.find(app => app.driveId === drive.id);
                      window.location.href = application ? `/applications/${application.id}` : '/applications';
                    } else {
                      handleApply();
                    }
                  }}
                >
                  {isApplied ? 'View Application' : 'Apply'}
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
        
        {/* Expandable Details Panel */}
        <DriveDetailsPanel drive={drive} isExpanded={isExpanded} />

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

  // Grid view mode - vertical layout (original)
  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4
        },
        position: 'relative',
        opacity: drive.isExpired ? 0.6 : 1
      }}
    >
      {/* Applied Badge */}
      {isApplied && (
        <Chip
          label="Applied"
          color="success"
          size="small"
          icon={<CheckCircle />}
          sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}
        />
      )}
      
      {/* Expired Badge */}
      {drive.isExpired && (
        <Chip
          label="Expired"
          color="error"
          size="small"
          sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}
        />
      )}

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Company Name */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Business color="primary" />
          <Typography variant="h6" component="h3" sx={{ fontWeight: 600 }}>
            {drive.company}
          </Typography>
        </Box>

        {/* Job Role */}
        <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
          {drive.role}
        </Typography>

        {/* Inline Eligibility Criteria */}
        {drive.eligibilityCriteria && (
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            {drive.eligibilityCriteria.branches && drive.eligibilityCriteria.branches.length > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                <School fontSize="inherit" /> {drive.eligibilityCriteria.branches.join(', ')}
              </Typography>
            )}
            {drive.eligibilityCriteria.minCGPA && (
              <Typography variant="caption" color="text.secondary">
                • CGPA ≥ {drive.eligibilityCriteria.minCGPA}
              </Typography>
            )}
            {drive.eligibilityCriteria.maxBacklogs !== undefined && (
              <Typography variant="caption" color="text.secondary">
                • Max {drive.eligibilityCriteria.maxBacklogs} Backlog{drive.eligibilityCriteria.maxBacklogs !== 1 ? 's' : ''}
              </Typography>
            )}
          </Box>
        )}

        {/* CTC */}
        <Box>
          <Typography variant="h5" color="primary" sx={{ fontWeight: 700 }}>
            ₹{drive.ctc} LPA
          </Typography>
          {drive.ctcBreakdown && (
            <Typography variant="caption" color="text.secondary">
              Base: ₹{drive.ctcBreakdown.base}L | Bonus: ₹{drive.ctcBreakdown.bonus}L
            </Typography>
          )}
        </Box>

        {/* Location */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocationOn fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary">
            {Array.isArray(drive.location) ? drive.location.join(', ') : drive.location}
          </Typography>
        </Box>

        {/* Deadline */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarToday fontSize="small" color="action" />
          <Typography 
            variant="body2" 
            sx={{ 
              color: deadline.color,
              fontWeight: deadline.urgent ? 600 : 400 
            }}
          >
            Deadline: {deadline.text}
          </Typography>
        </Box>

        {/* Transparency Metrics */}
        {drive.transparencyMetrics && (
          <>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <People fontSize="small" color="primary" />
                <Typography variant="caption" color="text.secondary">
                  Eligible students: <strong>{drive.transparencyMetrics.eligibleCount}</strong>
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Visibility fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Viewed: <strong>{drive.transparencyMetrics.viewCount}</strong>
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Send fontSize="small" color="success" />
                <Typography variant="caption" color="text.secondary">
                  Applied: <strong>{drive.transparencyMetrics.appliedCount}</strong>
                </Typography>
              </Box>
            </Box>
            
            {/* Competition Level Indicator */}
            {(() => {
              const { eligibleCount, appliedCount } = drive.transparencyMetrics;
              if (eligibleCount === 0) return null;
              const percentage = (appliedCount / eligibleCount) * 100;
              
              let level, color, message;
              if (percentage < 10) {
                level = 'LOW'; color = 'success.main'; 
                message = 'Be the first! High selection chances.';
              } else if (percentage < 30) {
                level = 'MEDIUM'; color = 'warning.main';
                message = 'Moderate competition. Apply soon!';
              } else if (percentage < 50) {
                level = 'HIGH'; color = 'error.main';
                message = 'Popular drive. Stand out with strong resume.';
              } else {
                level = 'VERY HIGH'; color = 'error.main';
                message = 'Very competitive. Ensure perfect application.';
              }
              
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                  <TrendingUp fontSize="small" sx={{ color }} />
                  <Typography variant="caption" sx={{ color, fontWeight: 600 }}>
                    Competition: {level}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    - {message}
                  </Typography>
                </Box>
              );
            })()}
            <Divider sx={{ my: 1 }} />
          </>
        )}

        {/* Enhanced Eligibility Badge */}
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <EligibilityBadge eligible={eligibility.isEligible} />
          {!eligibility.isEligible && eligibility.reasons.length > 0 && (
            <Box sx={{ mt: 0.5 }}>
              <Typography variant="caption" color="error" sx={{ display: 'block', fontWeight: 600 }}>
                Not Eligible:
              </Typography>
              {eligibility.reasons.map((reason, index) => (
                <Typography key={index} variant="caption" color="error" sx={{ display: 'block', ml: 1 }}>
                  • {reason}
                </Typography>
              ))}
            </Box>
          )}
          {eligibility.isEligible && (
            <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 0.5, fontWeight: 600 }}>
              ✓ Perfect Match! All requirements met.
            </Typography>
          )}
        </Box>

        {/* Action Buttons */}
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {!drive.isExpired && eligibility.isEligible && (
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                if (isApplied) {
                  const application = applications?.find(app => app.driveId === drive.id);
                  window.location.href = application ? `/applications/${application.id}` : '/applications';
                } else {
                  handleApply();
                }
              }}
            >
              {isApplied ? 'View Application' : 'Apply'}
            </Button>
          )}
          {(drive.isExpired || !eligibility.isEligible) && (
            <Button
              variant="outlined"
              fullWidth
              onClick={() => window.location.href = `/drives/${drive.id}`}
            >
              View Details
            </Button>
          )}
        </Stack>
      </CardContent>
      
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
