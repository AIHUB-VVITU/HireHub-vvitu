import React from 'react';
import { Button, Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            height: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#1e1e1e',
          }}
        >
          <Box
            sx={{
              backgroundColor: '#fff',
              padding: 4,
              borderRadius: 2,
              textAlign: 'center',
              width: 400,
            }}
          >
            <Typography variant="h5" color="error" gutterBottom>
              Oops! Something went wrong
            </Typography>

            <Typography variant="body2" sx={{ mb: 3 }}>
              An unexpected error occurred in the application.
            </Typography>

            <Button
              variant="contained"
              color="primary"
              onClick={this.handleReload}
            >
              Go to Login
            </Button>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
