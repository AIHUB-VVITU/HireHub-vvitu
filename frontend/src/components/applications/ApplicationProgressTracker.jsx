import { 
  Box, 
  Stepper, 
  Step, 
  StepLabel, 
  StepConnector,
  Typography,
  Paper,
  Chip
} from '@mui/material';
import {
  Assignment as AppliedIcon,
  Event as InterviewIcon,
  EmojiEvents as ResultIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const ColorlibConnector = styled(StepConnector)(({ theme }) => ({
  alternativeLabel: {
    top: 22,
  },
  active: {
    '& .MuiStepConnector-line': {
      backgroundImage: 'linear-gradient(95deg, #0d7377 0%, #14919b 50%, #2dd4bf 100%)',
    },
  },
  completed: {
    '& .MuiStepConnector-line': {
      backgroundImage: 'linear-gradient(95deg, #4caf50 0%, #81c784 100%)',
    },
  },
  line: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
    borderRadius: 1,
  },
}));

const ColorlibStepIconRoot = styled('div')(({ theme, ownerState }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[700] : '#ccc',
  zIndex: 1,
  color: '#fff',
  width: 50,
  height: 50,
  borderRadius: '50%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  ...(ownerState.active && {
    backgroundImage: 'linear-gradient(136deg, #0d7377 0%, #14919b 50%, #2dd4bf 100%)',
    boxShadow: '0 4px 10px 0 rgba(0,0,0,.25)',
  }),
  ...(ownerState.completed && {
    backgroundImage: 'linear-gradient(136deg, #4caf50 0%, #81c784 100%)',
  }),
  ...(ownerState.error && {
    backgroundImage: 'linear-gradient(136deg, #f44336 0%, #e57373 100%)',
  }),
}));

function ColorlibStepIcon(props) {
  const { active, completed, className, icon, error } = props;
  const icons = {
    1: <AppliedIcon />,
    2: <InterviewIcon />,
    3: <ResultIcon />,
  };

  return (
    <ColorlibStepIconRoot ownerState={{ completed, active, error }} className={className}>
      {completed ? <CheckIcon /> : (error ? <CancelIcon /> : (icons[String(icon)] || <InterviewIcon />))}
    </ColorlibStepIconRoot>
  );
}

const normalizeRounds = (selectionProcess) => {
  if (!selectionProcess) return [];
  if (Array.isArray(selectionProcess)) {
    return selectionProcess
      .map((item, index) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          return String(item.round || item.name || item.title || `Round ${index + 1}`).trim();
        }
        return '';
      })
      .filter(Boolean);
  }
  if (typeof selectionProcess === 'string') {
    return selectionProcess
      .split(/\s*(?:→|->)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * Progress tracker aligned to drive selectionProcess (R5).
 * Falls back to Applied → Result only when no rounds exist.
 */
const ApplicationProgressTracker = ({
  status,
  selectionProcess = null,
  roundProgress = null,
  currentRound = null,
  rejectedAt = null,
}) => {
  const rounds = normalizeRounds(selectionProcess);
  const steps = rounds.length > 0
    ? [
        { label: 'Applied', value: 'applied' },
        ...rounds.map((name, idx) => ({ label: name, value: `round_${idx}`, roundIndex: idx })),
        { label: 'Result', value: 'result' },
      ]
    : [
        { label: 'Applied', value: 'applied' },
        { label: 'In Process', value: 'process' },
        { label: 'Result', value: 'result' },
      ];

  const currentStatus = String(status || 'applied').toLowerCase().replace(/[-\s]/g, '_');
  const progress = Array.isArray(roundProgress) ? roundProgress : [];

  let activeStep = 0;
  if (currentStatus === 'applied' || currentStatus === 'pending') {
    activeStep = 0;
  } else if (currentStatus === 'selected' || currentStatus === 'rejected' || currentStatus === 'withdrawn') {
    activeStep = steps.length - 1;
  } else if (rounds.length > 0) {
    let roundIdx = -1;
    if (currentRound) {
      const target = String(currentRound).trim().toLowerCase();
      roundIdx = rounds.findIndex((r) => r.toLowerCase() === target);
    }
    if (roundIdx < 0 && progress.length) {
      const latest = [...progress].sort((a, b) => Number(b.roundIndex || 0) - Number(a.roundIndex || 0))[0];
      roundIdx = Number(latest?.roundIndex ?? -1);
    }
    if (roundIdx < 0) {
      if (currentStatus === 'interview') roundIdx = Math.min(rounds.length - 1, Math.max(0, rounds.length - 2));
      else if (currentStatus === 'shortlisted') roundIdx = 0;
      else roundIdx = 0;
    }
    // steps: [Applied, ...rounds, Result] → round i is step i+1
    activeStep = Math.min(steps.length - 2, roundIdx + 1);
  } else {
    activeStep = currentStatus === 'interview' || currentStatus === 'shortlisted' ? 1 : 0;
  }

  const isRejected = currentStatus === 'rejected' || currentStatus === 'withdrawn';
  const isSelected = currentStatus === 'selected';

  return (
    <Paper sx={{ p: 3, my: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Application Progress
        </Typography>
        <Chip 
          label={
            isSelected ? 'Selected' :
            isRejected ? (currentStatus === 'withdrawn' ? 'Withdrawn' : 'Rejected') :
            String(status || 'Applied')
          }
          color={isSelected ? 'success' : isRejected ? 'error' : 'primary'}
          size="small"
        />
      </Box>

      <Stepper alternativeLabel activeStep={activeStep} connector={<ColorlibConnector />}>
        {steps.map((step, index) => {
          const stepError = isRejected && index === steps.length - 1;
          const completed = index < activeStep || (isSelected && index === steps.length - 1);
          return (
            <Step key={`${step.value}-${index}`} completed={completed}>
              <StepLabel
                error={stepError}
                StepIconComponent={(props) => (
                  <ColorlibStepIcon {...props} error={stepError} />
                )}
              >
                {step.label}
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
    </Paper>
  );
};

export default ApplicationProgressTracker;
