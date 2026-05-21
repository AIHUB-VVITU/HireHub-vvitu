// import React from 'react';
// import { Box, Typography, Container, Paper } from '@mui/material';

// const MeetingInfo = () => {
//   return (
//     <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
//       <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
//         <Typography variant="h4" component="h1" gutterBottom>
//           Meeting Information
//         </Typography>
//         <Typography variant="body1">
//           This page will contain information about upcoming meetings, schedules, and links to join virtual meetings.
//         </Typography>
//       </Paper>
//     </Container>
//   );
// };

// export default MeetingInfo;

import React from 'react';
import {
  Typography,
  Box,
  Container,
  Paper
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import GroupsIcon from '@mui/icons-material/Groups'; // icon

import {
  pageBackgroundStyle,
  elevatedSurfaceStyle
} from '../../theme/designSystem';

const MeetingInfo = () => {
  const theme = useTheme();

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="lg" sx={{ py: 4 }}>

        {/* 🔥 Enhanced Hero Section */}
        <Box
          sx={{
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15), rgba(52, 211, 153, 0.15))'
              : 'linear-gradient(135deg, #1B365D, #2C5F8D)',
            borderRadius: 3,
            p: 4,
            mb: 4,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: theme.palette.mode === 'dark'
              ? '0 8px 32px rgba(0,0,0,0.4)'
              : '0 8px 32px rgba(27,54,93,0.4)',

            '&::before': {
              content: '""',
              position: 'absolute',
              inset: 0,
              background: theme.palette.mode === 'dark'
                ? 'radial-gradient(circle at center, rgba(96,165,250,0.1), transparent)'
                : 'radial-gradient(circle at center, rgba(255,255,255,0.1), transparent)',
              pointerEvents: 'none'
            }
          }}
        >
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 3
            }}
          >
            {/* Icon */}
            <Box
              sx={{
                width: 70,
                height: 70,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(10px)',
                background: 'rgba(255,255,255,0.2)',
                border: '2px solid rgba(255,255,255,0.3)'
              }}
            >
              <GroupsIcon sx={{ fontSize: 36, color: '#fff' }} />
            </Box>

            {/* Text */}
            <Box>
              <Typography variant="h4" fontWeight={700} sx={{ color: '#fff' }}>
                Meeting Info
              </Typography>

              <Typography
                variant="body1"
                sx={{ mt: 1, color: 'rgba(255,255,255,0.9)' }}
              >
                Stay updated with all meeting schedules, discussions, and important updates.
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* ✅ Content Section */}
        <Paper sx={elevatedSurfaceStyle(theme)}>
          <Box p={3}>
            <Typography>
              This page will contain information about meetings.
            </Typography>
          </Box>
        </Paper>

      </Container>
    </Box>
  );
};

export default MeetingInfo;