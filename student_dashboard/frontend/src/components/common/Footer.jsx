import { Box, Container, Typography, Link, Divider, IconButton } from '@mui/material';
import { GitHub, LinkedIn, Email } from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: 'background.paper',
        borderTop: 1,
        borderColor: 'divider'
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} Placement Assistance System
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Version 3.0 • Built with React & Material-UI
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Link href="/privacy" color="text.secondary" underline="hover" variant="body2">
              Privacy Policy
            </Link>
            <Divider orientation="vertical" flexItem />
            <Link href="/terms" color="text.secondary" underline="hover" variant="body2">
              Terms of Service
            </Link>
            <Divider orientation="vertical" flexItem />
            <Link href="/help" color="text.secondary" underline="hover" variant="body2">
              Help
            </Link>
          </Box>

          <Box>
            <IconButton size="small" href="https://github.com" target="_blank">
              <GitHub fontSize="small" />
            </IconButton>
            <IconButton size="small" href="https://linkedin.com" target="_blank">
              <LinkedIn fontSize="small" />
            </IconButton>
            <IconButton size="small" href="mailto:support@placement.edu">
              <Email fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
