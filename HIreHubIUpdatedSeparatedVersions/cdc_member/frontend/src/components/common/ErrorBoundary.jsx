import React from 'react';
import { Box, Container, Typography, Button, Paper } from '@mui/material';
import { ErrorOutline, Refresh, Home } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorFallback 
        error={this.state.error}
        errorInfo={this.state.errorInfo}
        onReset={this.handleReset}
      />;
    }

    return this.props.children;
  }
}

const ErrorFallback = ({ error, errorInfo, onReset }) => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ mt: 8 }}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          textAlign: 'center',
          borderTop: '4px solid #f44336'
        }}
      >
        <ErrorOutline 
          sx={{ 
            fontSize: 80, 
            color: 'error.main',
            mb: 2 
          }} 
        />
        
        <Typography variant="h4" gutterBottom color="error">
          Oops! Something went wrong
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          We apologize for the inconvenience. An unexpected error occurred.
        </Typography>

        {process.env.NODE_ENV === 'development' && error && (
          <Box 
            sx={{ 
              mt: 3, 
              p: 2, 
              bgcolor: '#f5f5f5',
              borderRadius: 1,
              textAlign: 'left',
              overflow: 'auto',
              maxHeight: 300
            }}
          >
            <Typography variant="body2" color="error" sx={{ fontFamily: 'monospace' }}>
              {error.toString()}
            </Typography>
            {errorInfo && (
              <Typography 
                variant="caption" 
                component="pre" 
                sx={{ 
                  mt: 1, 
                  fontSize: '0.75rem',
                  whiteSpace: 'pre-wrap' 
                }}
              >
                {errorInfo.componentStack}
              </Typography>
            )}
          </Box>
        )}

        <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={onReset}
          >
            Try Again
          </Button>
          <Button
            variant="outlined"
            startIcon={<Home />}
            onClick={() => navigate('/cdc/dashboard')}
          >
            Go Home
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ErrorBoundary;
