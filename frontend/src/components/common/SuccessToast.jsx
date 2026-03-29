import { Snackbar, Alert, Slide } from '@mui/material';
import { useState } from 'react';

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

const SuccessToast = ({ message, open, onClose, severity = 'success', duration = 4000 }) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      TransitionComponent={SlideTransition}
    >
      <Alert 
        onClose={onClose} 
        severity={severity} 
        variant="filled"
        sx={{ 
          width: '100%',
          '& .MuiAlert-message': {
            fontSize: '0.9rem',
            fontWeight: 500
          }
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

// Hook to easily use success messages
export const useSuccessToast = () => {
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showSuccess = (message) => {
    setToast({ open: true, message, severity: 'success' });
  };

  const showError = (message) => {
    setToast({ open: true, message, severity: 'error' });
  };

  const showInfo = (message) => {
    setToast({ open: true, message, severity: 'info' });
  };

  const showWarning = (message) => {
    setToast({ open: true, message, severity: 'warning' });
  };

  const hideToast = () => {
    setToast({ ...toast, open: false });
  };

  const ToastComponent = () => (
    <SuccessToast
      open={toast.open}
      message={toast.message}
      severity={toast.severity}
      onClose={hideToast}
    />
  );

  return {
    showSuccess,
    showError,
    showInfo,
    showWarning,
    ToastComponent
  };
};

export default SuccessToast;
