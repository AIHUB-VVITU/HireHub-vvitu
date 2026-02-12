import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  Divider,
  Alert,
  Stack
} from '@mui/material';
import {
  ArrowBack,
  PriorityHigh,
  CalendarToday,
  Business,
  Attachment
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { announcementService } from '../../services/announcementService';
import { driveService } from '../../services/driveService';
import { formatDate } from '../../utils/dateFormatter';
import Loading from '../../components/common/Loading';
// import {handleViewDetails} from '../../components/drives/DriveCard';

const AnnouncementDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasMarkedAsRead = useRef(false);

  const { data: announcement, isLoading } = useQuery({
    queryKey: ['announcement', id],
    queryFn: () => announcementService.getAnnouncementByIdWithFallback(id)
  });

  // Fetch related drive details if announcement has relatedDrive
  const relatedDriveId =
  announcement?.relatedDrive &&
  typeof announcement.relatedDrive === 'string'
    ? announcement.relatedDrive
    : null;

  const {
    data: relatedDrive,
    isError: isDriveError
  } = useQuery({
      queryKey: ['drive', relatedDriveId],
      queryFn: () => driveService.getDriveById(relatedDriveId),
      enabled: !!relatedDriveId,
      retry: false // ❗ important
    });



  const markAsReadMutation = useMutation({
    mutationFn: announcementService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['announcements']);
    }
  });

  // Mark as read when viewing (but not for sample announcements)
  useEffect(() => {
    if (announcement && !announcement.isRead && !announcement.isSample && !hasMarkedAsRead.current) {
      hasMarkedAsRead.current = true;
      markAsReadMutation.mutate(id);
    }
  }, [announcement, id, markAsReadMutation]);

  const getPriorityColor = () => {
    const colors = {
      High: 'error',
      Medium: 'warning',
      Low: 'info'
    };
    return colors[announcement?.priority] || 'default';
  };

  if (isLoading) return <Loading />;
  if (!announcement) {
    return (
      <Box>
        <Typography>Announcement not found</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/announcements')}
        sx={{ mb: 2 }}
      >
        Back to Announcements
      </Button>

      {/* Sample View Banner */}
      {announcement.isSample && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
            Sample Announcement View
          </Typography>
          <Typography variant="body2">
            The requested announcement was not found in the system. This sample view demonstrates
            how announcement details are typically displayed, including priority levels, content,
            attachments, and related information.
          </Typography>
        </Alert>
      )}

      <Paper sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Chip
              label={announcement.priority}
              color={getPriorityColor()}
              icon={<PriorityHigh />}
            />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CalendarToday sx={{ fontSize: 14 }} />
              {formatDate(announcement.createdAt)}
            </Typography>
          </Box>

          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
            {announcement.title}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Content */}
        <Typography
          variant="body1"
          paragraph
          sx={{
            whiteSpace: 'pre-wrap',
            lineHeight: 1.8
          }}
        >
          {announcement.content}
        </Typography>

        {/* Related Drive */}
        {announcement.relatedDrive && relatedDrive && (
          <Alert
            severity="info"
            icon={<Business />}
            sx={{ mt: 3, mb: 2 }}
            action={
              <Button
                size="small"
                variant="contained"
                onClick={() => navigate(`/drives/${announcement.relatedDrive}`)}
                // onClick={() => navigate(`/drives/${handleViewDetails}`)}
              >
                View Full Drive Details
              </Button>
            }
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              📌 Related Placement Drive
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              <strong>{relatedDrive.company}</strong> - {relatedDrive.role}
            </Typography>
            <Typography variant="caption" display="block" color="text.secondary">
              This placement drive is no longer available, but your application has already been submitted successfully.
            </Typography>
          </Alert>
        )}

        {/* Attachments */}
        {announcement.attachments && announcement.attachments.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Attachment />
              Attachments
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {announcement.attachments.map((attachment, index) => (
                <Chip
                  key={index}
                  label={attachment.name}
                  onClick={() => window.open(attachment.url, '_blank')}
                  clickable
                  variant="outlined"
                />
              ))}
            </Stack>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default AnnouncementDetail;
