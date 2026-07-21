import { Box, Typography, Button, Chip, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Business as BusinessIcon,
  Work as WorkIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useState } from 'react';
import toast from 'react-hot-toast';

import { applicationService } from '../../../services/applicationService';
import { studentService } from '../../../services/studentService';
import { downloadStudentOfficialWorkbook } from '../../../services/officialWorkbookExports';

import ApplicationsList from '../../../components/applications/ApplicationsList';
import EmptyState from '../../../components/common/EmptyState';

import {
  pageBackgroundStyle,
  heroSectionStyle,
} from '../../../theme/designSystem';

const MyApplications = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [isExporting, setIsExporting] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['myApplications'],
    queryFn: applicationService.getMyApplications,
  });

  const { data: stats } = useQuery({
    queryKey: ['applicationStats'],
    queryFn: applicationService.getApplicationStats,
  });

  const handleExportWorkbook = async () => {
    try {
      setIsExporting(true);
      const result = await downloadStudentOfficialWorkbook();
      toast.success(`Export downloaded: ${result.fileName}`);
    } catch (err) {
      toast.error(err.message || 'Failed to export BI workbook');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      {/* Gradient Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ maxWidth: '1400px', mx: 'auto', px: 3 }}>
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              flexWrap: 'wrap',
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background:
                  theme.palette.mode === 'dark'
                    ? 'rgba(96, 165, 250, 0.2)'
                    : 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border:
                  theme.palette.mode === 'dark'
                    ? '2px solid rgba(96, 165, 250, 0.3)'
                    : '2px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              }}
            >
              <WorkIcon sx={{ fontSize: 40, color: '#fff' }} />
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: '#fff', mb: 1 }}
              >
                My Applications
              </Typography>

              <Typography
                variant="body1"
                sx={{ color: 'rgba(255, 255, 255, 0.9)' }}
              >
                Track all your application statuses and next steps
              </Typography>

              {stats && (
                <Box
                  sx={{
                    mt: 1.5,
                    display: 'flex',
                    gap: 1,
                    flexWrap: 'wrap',
                  }}
                >
                  <Chip
                    label={`Total: ${stats.total || 0}`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                    }}
                  />
                  <Chip
                    label={`Shortlisted: ${stats.shortlisted || 0}`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                    }}
                  />
                  <Chip
                    label={`Interviews: ${stats.interview || 0}`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                    }}
                  />
                  <Chip
                    label={`Selected: ${stats.selected || 0}`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                    }}
                  />
                </Box>
              )}
            </Box>

            <Button
              variant="contained"
              color="inherit"
              startIcon={<DownloadIcon />}
              onClick={handleExportWorkbook}
              disabled={isExporting}
              sx={{ color: '#0F172A', fontWeight: 700 }}
            >
              {isExporting ? 'Exporting...' : 'Export BI Workbook'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Applications List */}
      {!isLoading && applications.length === 0 ? (
        <EmptyState
          icon={<BusinessIcon sx={{ fontSize: 64 }} />}
          title="No Applications Yet"
          message="Start applying to placement drives to track your progress here. Browse active drives and apply to opportunities that match your profile."
          action={
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/student/drives')}
              sx={{ mt: 2 }}
            >
              Browse Active Drives
            </Button>
          }
        />
      ) : (
        <ApplicationsList
          applications={applications}
          isLoading={isLoading}
        />
      )}
    </Box>
  );
};

export default MyApplications;