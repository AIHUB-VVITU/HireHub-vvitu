import { Chip } from '@mui/material';
import { APPLICATION_STATUS_COLORS, APPLICATION_STATUS_LABELS } from '../../utils/constants';

// Status badge for applications
export const StatusBadge = ({ status, size = 'small' }) => {
  const color = APPLICATION_STATUS_COLORS[status] || 'default';
  const label = APPLICATION_STATUS_LABELS[status] || status;

  return (
    <Chip
      label={label}
      color={color}
      size={size}
      sx={{
        fontWeight: 500,
        textTransform: 'capitalize'
      }}
    />
  );
};

// Eligibility badge
export const EligibilityBadge = ({ eligible, size = 'small' }) => {
  return (
    <Chip
      label={eligible ? 'Eligible' : 'Not Eligible'}
      color={eligible ? 'success' : 'error'}
      size={size}
      sx={{ fontWeight: 500 }}
    />
  );
};


// Priority badge
export const PriorityBadge = ({ priority, size = 'small' }) => {
  const colorMap = {
    high: 'error',
    medium: 'warning',
    low: 'info'
  };

  return (
    <Chip
      label={priority}
      color={colorMap[priority] || 'default'}
      size={size}
      sx={{
        fontWeight: 500,
        textTransform: 'uppercase'
      }}
    />
  );
};

// Verification status badge
export const VerificationBadge = ({ status, size = 'small' }) => {
  const colorMap = {
    verified: 'success',
    pending: 'warning',
    rejected: 'error'
  };

  const labelMap = {
    verified: 'Verified',
    pending: 'Pending',
    rejected: 'Rejected'
  };

  return (
    <Chip
      label={labelMap[status] || status}
      color={colorMap[status] || 'default'}
      size={size}
      sx={{ fontWeight: 500 }}
    />
  );
};

export default StatusBadge;
