import { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Alert,
  Stack,
  Card,
  CardContent,
  Chip,
  Paper,
  useTheme,
} from '@mui/material';
import { Group as GroupIcon } from '@mui/icons-material';
import { getAssignedStudents } from '../../services/counselorService';
import { pageBackgroundStyle, heroSectionStyle, elevatedSurfaceStyle } from '../../theme/designSystem';

const Counselees = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);
  const [emptyStateMessage, setEmptyStateMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getAssignedStudents();
        const list = Array.isArray(response?.students) ? response.students : [];
        setStudents(list);
        setEmptyStateMessage(response?.message || (list.length === 0 ? 'No verified counselees are available yet. Students will appear here after counselor verification is completed.' : ''));
      } catch (err) {
        setError(err?.message || 'Failed to load counselees');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 2.5 }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <GroupIcon sx={{ fontSize: 38, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>My Counselees</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                A concise directory of the students currently assigned to you.
              </Typography>
              <Chip label={`Verified counselees: ${students.length}`} sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
            </Box>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          students.length === 0 ? (
            <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, borderRadius: 3 }}>
              <Alert severity="info">{emptyStateMessage || 'No verified counselees are available yet. Students will appear here after counselor verification is completed.'}</Alert>
            </Paper>
          ) : (
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' } }}>
              {students.map((student) => (
                <Card key={student.id} elevation={0} sx={{ ...elevatedSurfaceStyle(theme) }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 800 }} noWrap>{student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Student'}</Typography>
                    <Typography variant="body2" color="text.secondary">{student.rollNumber || 'N/A'} • {student.branch || 'N/A'}</Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 1.25, flexWrap: 'wrap' }}>
                      <Chip size="small" label={`Applications: ${student.appliedDrives || 0}`} />
                      <Chip size="small" label={student.email || 'No email'} />
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )
        )}
      </Container>
    </Box>
  );
};

export default Counselees;