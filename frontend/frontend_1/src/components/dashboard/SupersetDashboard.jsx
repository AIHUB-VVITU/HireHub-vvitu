import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  CircularProgress,
  Alert,
  AlertTitle,
  Button
} from '@mui/material';
import { Visibility as VisibilityIcon, Error as ErrorIcon } from '@mui/icons-material';
import supersetService from '../../services/supersetService';

/**
 * SupersetDashboard Component
 * Embeds Superset dashboards in iFrame for analytics visualization
 * 
 * @param {Object} props
 * @param {string} props.studentId - Student ID or Roll Number
 * @param {number} props.dashboardId - Dashboard ID in Superset (required)
 * @param {string} props.title - Dashboard title
 * @param {string} props.height - iFrame height (default: '600px')
 */
const SupersetDashboard = ({ 
  studentId, 
  dashboardId,
  title = 'Analytics Dashboard',
  height = '600px'
}) => {
  const [dashboardUrl, setDashboardUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!dashboardId) {
          setError('Dashboard ID is required');
          setLoading(false);
          return;
        }

        // Get embedded dashboard URL with guest token
        const url = await supersetService.getEmbeddedDashboardUrl(
          studentId,
          dashboardId
        );

        if (url) {
          setDashboardUrl(url);
        } else {
          setError('Failed to load dashboard. Please check Superset connection.');
        }
      } catch (err) {
        console.error('Dashboard loading error:', err);
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [studentId, dashboardId]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    
    // Reload dashboard after short delay
    setTimeout(() => {
      setDashboardUrl(null);
      const loadUrl = async () => {
        const url = await supersetService.getEmbeddedDashboardUrl(
          studentId,
          dashboardId
        );
        if (url) {
          setDashboardUrl(url);
        } else {
          setError('Failed to load dashboard. Please try again.');
        }
        setLoading(false);
      };
      loadUrl();
    }, 500);
  };

  return (
    <Card sx={{ marginY: 2, boxShadow: 2 }}>
      <CardHeader
        avatar={<VisibilityIcon sx={{ color: 'primary.main' }} />}
        title={title}
        subheader="Analytics Dashboard powered by Apache Superset"
      />
      
      <CardContent>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert 
            severity="error"
            icon={<ErrorIcon />}
            action={
              <Button 
                color="inherit" 
                size="small"
                onClick={handleRetry}
                sx={{ ml: 1 }}
              >
                Retry
              </Button>
            }
            sx={{ marginBottom: 2 }}
          >
            <AlertTitle>Error Loading Dashboard</AlertTitle>
            {error}
            <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
              Make sure Superset is running and dashboard ID is correct.
            </Typography>
          </Alert>
        )}

        {dashboardUrl && !loading && (
          <Box
            component="iframe"
            src={dashboardUrl}
            sx={{
              width: '100%',
              height: height,
              border: 'none',
              borderRadius: 1,
              boxShadow: 1
            }}
            title={title}
            allow="autoplay"
          />
        )}

        {!loading && !error && !dashboardUrl && (
          <Alert severity="warning">
            <AlertTitle>Dashboard Not Available</AlertTitle>
            The dashboard could not be loaded. Please check your Superset configuration.
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default SupersetDashboard;
