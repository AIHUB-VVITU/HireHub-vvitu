import { useState } from 'react';
import { Card, CardContent, Typography, Chip, Button, Box, Stack, Divider, IconButton } from '@mui/material';
import { Business, LocationOn, CalendarToday, CheckCircle, Cancel, People, Visibility, Send, School, TrendingUp, ExpandMore, ExpandLess } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDeadline, formatDate } from '../../utils/dateFormatter';
import { checkEligibility } from '../../utils/eligibilityChecker';
import { EligibilityBadge } from '../common/StatusBadge';
import { studentService } from '../../services/studentService';
import { driveService } from '../../services/driveService';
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
  
  // Calculate days left for deadline
  const deadlineDate = new Date(drive.deadline);
  const now = new Date();
  const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
  
  // Get primary location
  const primaryLocation = Array.isArray(drive.location) ? drive.location[0] : drive.location;
  const locationCount = Array.isArray(drive.location) ? drive.location.length : 1;
  
  // Application mutation - Fixed to use correct endpoint
  const applyMutation = useMutation({
    mutationFn: ({ driveId, ...applicationData }) => driveService.applyToDrive(driveId, applicationData),
    onSuccess: (data) => {
      toast.success('Application submitted successfully!');
      setApplyModalOpen(false);
      
      // Invalidate queries first
      queryClient.invalidateQueries(['myApplications']);
      queryClient.invalidateQueries(['drives']);
      
      // Redirect to application detail page if ID is returned
      // Increased timeout to ensure database write completes
      if (data?.applicationId) {
        setTimeout(() => {
          window.location.href = `/applications/${data.applicationId}`;
        }, 1000);
      }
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

  // List view mode - SIMPLIFIED horizontal layout
  if (viewMode === 'list') {
    return (
      <Card 
        id={`drive-${drive.id}`}
        variant="outlined"
        sx={{ 
          mb: 2,
          transition: 'all 0.3s',
          border: '1px solid',
          borderColor: 'divider',
          '&:hover': {
            boxShadow: 2,
            borderColor: 'primary.main'
          },
          opacity: drive.isExpired ? 0.7 : 1
        }}
      >
        <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'nowrap' }}>
            {/* Company & Role */}
            <Box sx={{ flex: '1 1 250px', minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Business color="primary" fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }} noWrap>
                  {drive.company}
                </Typography>
                {isApplied && !drive.isExpired && (
                  <Chip label="✓ Applied" color="success" size="small" sx={{ fontWeight: 600, height: 20 }} />
                )}
                {drive.isExpired && (
                  <Chip label="Expired" color="error" size="small" sx={{ height: 20 }} />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }} noWrap>
                {drive.role}
              </Typography>
            </Box>

            {/* CTC */}
            <Box sx={{ flex: '0 0 90px', textAlign: 'center' }}>
              <Typography variant="h6" color="primary" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                ₹{drive.ctc}L
              </Typography>
            </Box>

            {/* Location */}
            <Box sx={{ flex: '0 0 140px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <LocationOn fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }} noWrap>
                  {primaryLocation}
                  {locationCount > 1 && ` +${locationCount - 1}`}
                </Typography>
              </Box>
            </Box>

            {/* Deadline */}
            <Box sx={{ flex: '0 0 80px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CalendarToday fontSize="small" color="action" />
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: daysLeft <= 2 ? 'error.main' : daysLeft <= 7 ? 'warning.main' : 'text.secondary',
                    fontWeight: daysLeft <= 2 ? 600 : 400,
                    fontSize: '0.875rem'
                  }}
                >
                  {daysLeft <= 0 ? 'Expired' : daysLeft === 1 ? '1d' : `${daysLeft}d`}
                </Typography>
              </Box>
            </Box>

            {/* Eligibility */}
            <Box sx={{ flex: '0 0 90px' }}>
              {eligibility.isEligible ? (
                <Chip 
                  label="Eligible" 
                  color="success" 
                  size="small" 
                  icon={<CheckCircle />}
                  sx={{ fontWeight: 600, height: 24 }}
                />
              ) : (
                <Chip 
                  label="Not Eligible" 
                  color="error" 
                  size="small" 
                  icon={<Cancel />}
                  sx={{ height: 24 }}
                />
              )}
            </Box>

            {/* Action Buttons - Compact */}
            <Box sx={{ flex: '0 0 auto', display: 'flex', gap: 1, ml: 'auto' }}>
              {/* PRIMARY ACTION */}
              {!drive.isExpired && eligibility.isEligible && !isApplied && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleApply}
                  endIcon={<Send />}
                >
                  Apply
                </Button>
              )}
              
              {/* Already Applied - Show only View Application button (badge already shows Applied status) */}
              {isApplied && !drive.isExpired && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    const application = applications?.find(app => app.driveId === drive.id);
                    window.location.href = application ? `/applications/${application.id}` : '/applications';
                  }}
                >
                  View Application
                </Button>
              )}
              
              {/* Not Eligible */}
              {!drive.isExpired && !eligibility.isEligible && (
                <Button
                  variant="outlined"
                  size="small"
                  disabled
                >
                  Not Eligible
                </Button>
              )}
              
              {/* Expired */}
              {drive.isExpired && (
                <Button
                  variant="outlined"
                  size="small"
                  disabled
                >
                  Expired
                </Button>
              )}
              
              {/* View Details Toggle */}
              <Button
                variant="outlined"
                size="small"
                onClick={handleToggleExpansion}
                endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
              >
                {isExpanded ? 'Less' : 'Details'}
              </Button>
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

  // Grid view mode - SIMPLIFIED vertical layout
  return (
    <Card 
      id={`drive-${drive.id}`}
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
      {/* Applied Badge - Top Right */}
      {isApplied && !drive.isExpired && (
        <Chip
          label="✓ Applied"
          color="success"
          size="small"
          sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1, fontWeight: 600 }}
        />
      )}
      
      {/* Expired Badge */}
      {drive.isExpired && (
        <Chip
          label="Expired"
          color="error"
          size="small"
          sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}
        />
      )}

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5, pb: 2 }}>
        {/* Company Name & Role */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Business color="primary" sx={{ fontSize: 20 }} />
            <Typography variant="h6" component="h3" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
              {drive.company}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, ml: 3.5 }}>
            {drive.role}
          </Typography>
        </Box>

        {/* CTC & Location - Primary Info */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
          <Typography variant="h5" color="primary" sx={{ fontWeight: 700 }}>
            ₹{drive.ctc}L
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LocationOn fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {primaryLocation}
              {locationCount > 1 && ` +${locationCount - 1}`}
            </Typography>
          </Box>
        </Box>

        {/* Deadline - Show as "X days left" */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CalendarToday fontSize="small" color="action" />
          <Typography 
            variant="body2" 
            sx={{ 
              color: daysLeft <= 2 ? 'error.main' : daysLeft <= 7 ? 'warning.main' : 'text.secondary',
              fontWeight: daysLeft <= 2 ? 600 : 400 
            }}
          >
            {daysLeft <= 0 ? 'Expired' : daysLeft === 1 ? '1 day left' : `${daysLeft} days left`}
          </Typography>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        {/* Eligibility Status - CLEAR & SIMPLE */}
        <Box>
          {eligibility.isEligible ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 600 }}>
                You're Eligible
              </Typography>
            </Box>
          ) : (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Cancel sx={{ color: 'error.main', fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>
                  Not Eligible
                </Typography>
              </Box>
              {eligibility.reasons.length > 0 && (
                <Typography variant="caption" color="error" sx={{ display: 'block', ml: 3.5 }}>
                  {eligibility.reasons[0]}
                </Typography>
              )}
            </Box>
          )}
        </Box>

        {/* Action Buttons - Compact Layout */}
        <Stack direction="row" spacing={1} sx={{ mt: 'auto', pt: 1 }}>
          {/* Apply Button - Not Applied & Eligible */}
          {!drive.isExpired && eligibility.isEligible && !isApplied && (
            <Button
              variant="contained"
              onClick={handleApply}
              endIcon={<Send />}
              sx={{ flex: 1 }}
            >
              Apply
            </Button>
          )}
          
          {/* View Application - Already Applied */}
          {isApplied && !drive.isExpired && (
            <Button
              variant="outlined"
              onClick={() => {
                const application = applications?.find(app => app.driveId === drive.id);
                window.location.href = application ? `/applications/${application.id}` : '/applications';
              }}
              sx={{ flex: 1 }}
            >
              View Application
            </Button>
          )}
          
          {/* Not Eligible - Disabled */}
          {!drive.isExpired && !eligibility.isEligible && (
            <Button
              variant="outlined"
              disabled
              sx={{ flex: 1 }}
            >
              Not Eligible
            </Button>
          )}
          
          {/* Expired */}
          {drive.isExpired && (
            <Button
              variant="outlined"
              disabled
              sx={{ flex: 1 }}
            >
              Expired
            </Button>
          )}
          
          {/* Details Button - Always visible */}
          <Button
            variant="outlined"
            onClick={handleToggleExpansion}
            endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
          >
            Details
          </Button>
        </Stack>
      </CardContent>
      
      {/* Expandable Details Panel - Shows ALL the complex info */}
      {isExpanded && (
        <Box sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
          <CardContent>
            {/* Full Location List */}
            {Array.isArray(drive.location) && drive.location.length > 1 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Locations:
                </Typography>
                <Typography variant="body2">
                  {drive.location.join(', ')}
                </Typography>
              </Box>
            )}

            {/* Eligibility Criteria Details */}
            {drive.eligibilityCriteria && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Eligibility Criteria:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {drive.eligibilityCriteria.branches && drive.eligibilityCriteria.branches.length > 0 && (
                    <Chip 
                      label={`${drive.eligibilityCriteria.branches.join(', ')}`} 
                      size="small" 
                      variant="outlined"
                      icon={<School />}
                    />
                  )}
                  {drive.eligibilityCriteria.minCGPA && (
                    <Chip 
                      label={`CGPA ≥ ${drive.eligibilityCriteria.minCGPA}`} 
                      size="small" 
                      variant="outlined"
                      color={profile?.cgpa >= drive.eligibilityCriteria.minCGPA ? 'success' : 'error'}
                    />
                  )}
                  {drive.eligibilityCriteria.maxBacklogs !== undefined && (
                    <Chip 
                      label={`Max ${drive.eligibilityCriteria.maxBacklogs} backlogs`} 
                      size="small" 
                      variant="outlined"
                      color={(profile?.backlogs || 0) <= drive.eligibilityCriteria.maxBacklogs ? 'success' : 'error'}
                    />
                  )}
                </Box>
              </Box>
            )}

            {/* Competition Info - SOFTER LANGUAGE */}
            {drive.transparencyMetrics && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Application Statistics:
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <People fontSize="small" color="primary" />
                    <Typography variant="caption">
                      {drive.transparencyMetrics.eligibleCount} eligible
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Send fontSize="small" color="success" />
                    <Typography variant="caption">
                      {drive.transparencyMetrics.appliedCount} applied
                    </Typography>
                  </Box>
                </Box>
                
                {/* Softer Competition Message */}
                {(() => {
                  const { eligibleCount, appliedCount } = drive.transparencyMetrics;
                  if (eligibleCount === 0) return null;
                  const percentage = (appliedCount / eligibleCount) * 100;
                  
                  let message, color;
                  if (percentage < 10) {
                    message = '💡 Great opportunity! Be among the first to apply.';
                    color = 'success.main';
                  } else if (percentage < 30) {
                    message = '📈 Popular drive. Early application recommended.';
                    color = 'info.main';
                  } else if (percentage < 50) {
                    message = '⭐ Competitive drive. Ensure strong application.';
                    color = 'warning.main';
                  } else {
                    message = '🎯 Highly competitive. Perfect your documents.';
                    color = 'warning.main';
                  }
                  
                  return (
                    <Typography variant="caption" sx={{ color, display: 'block', fontWeight: 500 }}>
                      {message}
                    </Typography>
                  );
                })()}
              </Box>
            )}

            {/* CTC Breakdown if available */}
            {drive.ctcBreakdown && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                  CTC Breakdown:
                </Typography>
                <Typography variant="body2">
                  Base: ₹{drive.ctcBreakdown.base}L | Bonus: ₹{drive.ctcBreakdown.bonus}L
                </Typography>
              </Box>
            )}

            {/* Full deadline */}
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                Application Deadline:
              </Typography>
              <Typography variant="body2">
                {formatDate(drive.deadline)}
              </Typography>
            </Box>
          </CardContent>
        </Box>
      )}
      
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
