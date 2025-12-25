import { Card, CardContent, Typography, Chip, Button, Box, Stack } from '@mui/material';
import { Business, LocationOn, CalendarToday, CheckCircle, Cancel } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { formatDeadline } from '../../utils/dateFormatter';
import { checkEligibility } from '../../utils/eligibilityChecker';
import { EligibilityBadge } from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const DriveCard = ({ drive, appliedDrives = [] }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const isApplied = appliedDrives?.some(id => id === drive.id);
  const deadline = formatDeadline(drive.deadline);
  
  // Check eligibility
  const student = {
    branch: user?.branch || 'CSE',
    cgpa: user?.cgpa || 8.5,
    backlogs: user?.backlogs || 0,
    year: user?.year || 'Final Year'
  };
  
  const eligibility = checkEligibility(student, drive.eligibilityCriteria);
  
  const handleViewDetails = () => {
    navigate(`/drives/${drive.id}`);
  };

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 6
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

        {/* Eligibility Badge */}
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <EligibilityBadge eligible={eligibility.isEligible} />
          {!eligibility.isEligible && eligibility.reasons.length > 0 && (
            <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
              {eligibility.reasons[0]}
            </Typography>
          )}
        </Box>

        {/* Action Buttons */}
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button
            variant="outlined"
            fullWidth
            onClick={handleViewDetails}
          >
            View Details
          </Button>
          {isApplied ? (
            <Button
              variant="contained"
              fullWidth
              color="success"
              startIcon={<CheckCircle />}
              onClick={handleViewDetails}
            >
              View Application
            </Button>
          ) : (
            <Button
              variant="contained"
              fullWidth
              disabled={!eligibility.isEligible || drive.isExpired}
              onClick={handleViewDetails}
            >
              Apply Now
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default DriveCard;
