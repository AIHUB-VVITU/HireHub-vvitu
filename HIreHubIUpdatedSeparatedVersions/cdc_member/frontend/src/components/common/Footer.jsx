import { Box, Container, Typography, Link, Stack, Divider } from '@mui/material';
import { Email as EmailIcon, Phone as PhoneIcon, LocationOn as LocationIcon } from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'background.paper',
        borderTop: 1,
        borderColor: 'divider',
        mt: 'auto',
        py: 4
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'space-between' }}>
            <Box sx={{ flex: '1 1 300px' }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                HireHub CDC | VVIT
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Career Development Cell Management Dashboard for managing placement drives and student applications.
              </Typography>
            </Box>
            
            <Box sx={{ flex: '1 1 200px' }}>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                Quick Links
              </Typography>
              <Stack spacing={1}>
                <Link href="/cdc/job-notifications" underline="hover" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  Job Notifications
                </Link>
                <Link href="/cdc/create-job-notification" underline="hover" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  Create Notification
                </Link>
              </Stack>
            </Box>
            
            <Box sx={{ flex: '1 1 250px' }}>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                Contact Information
              </Typography>
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EmailIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    cdc@vvit.net
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    +91 9876543210
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    VVIT, Nambur, Guntur
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Box>
          
          <Divider />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} VVIT Career Development Cell. All rights reserved.
            </Typography>
            <Stack direction="row" spacing={2}>
              <Link href="#" underline="hover" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                Privacy Policy
              </Link>
              <Link href="#" underline="hover" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                Terms of Service
              </Link>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default Footer;
