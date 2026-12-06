import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Groups as GroupsIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { getAssignedStudents } from '../../services/counselorService';
import {
  pageBackgroundStyle,
  pageShellSx,
  heroSectionStyle,
  elevatedSurfaceStyle,
} from '../../theme/designSystem';

const YEAR_OPTIONS = [
  { value: 'all', label: 'All years' },
  { value: '1', label: 'I Year' },
  { value: '2', label: 'II Year' },
  { value: '3', label: 'III Year' },
  { value: '4', label: 'IV Year' },
];

const branchLabel = (student) => {
  const name = student.branchName;
  const code = student.programCode || student.branch;
  if (name && code && name !== code) return `${name} (${code})`;
  return name || code || '—';
};

const studentName = (student) =>
  student.name ||
  `${student.firstName || ''} ${student.lastName || ''}`.trim() ||
  'Student';

const detailPathFor = (student) => {
  const key = encodeURIComponent(String(student.rollNumber || student.id || '').trim());
  return `/counselor/students/${key}`;
};

export default function CounselorStudents() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);
  const [emptyStateMessage, setEmptyStateMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('rollNumber');
  const [sortDir, setSortDir] = useState('asc');

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true);
        const response = await getAssignedStudents();
        if (response?.success) {
          const list = Array.isArray(response.students) ? response.students : [];
          setStudents(list);
          setEmptyStateMessage(
            response.message ||
              (list.length === 0
                ? 'No verified counselees are available yet. Students appear here after counselor verification.'
                : '')
          );
        }
      } catch (err) {
        setError(err?.message || 'Failed to load assigned students');
        toast.error('Failed to load assigned students');
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  const branchOptions = useMemo(() => {
    const set = new Set(
      students
        .map((s) => String(s.programCode || s.branch || '').trim())
        .filter(Boolean)
    );
    return ['all', ...Array.from(set).sort()];
  }, [students]);

  const sectionOptions = useMemo(() => {
    const set = new Set(
      students.map((s) => String(s.section || '').trim().toUpperCase()).filter(Boolean)
    );
    return ['all', ...Array.from(set).sort()];
  }, [students]);

  const yearCounts = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    students.forEach((s) => {
      const n = Number(s.yearNumber);
      if (counts[n] !== undefined) counts[n] += 1;
    });
    return counts;
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = students.filter((s) => {
      const branch = String(s.programCode || s.branch || '').trim();
      const section = String(s.section || '').trim().toUpperCase();
      const yearNum = String(s.yearNumber || '');
      if (branchFilter !== 'all' && branch !== branchFilter) return false;
      if (sectionFilter !== 'all' && section !== sectionFilter) return false;
      if (yearFilter !== 'all' && yearNum !== yearFilter) return false;
      if (!q) return true;
      const hay = [
        studentName(s),
        s.email,
        s.rollNumber,
        branchLabel(s),
        s.section,
        s.year,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    list = [...list].sort((a, b) => {
      const pick = (row) => {
        switch (sortBy) {
          case 'name':
            return studentName(row).toLowerCase();
          case 'branch':
            return branchLabel(row).toLowerCase();
          case 'year':
            return Number(row.yearNumber) || 0;
          case 'section':
            return String(row.section || '').toLowerCase();
          case 'cgpa':
            return Number(row.cgpa) || 0;
          case 'appliedDrives':
            return Number(row.appliedDrives) || 0;
          case 'rollNumber':
          default:
            return String(row.rollNumber || '').toLowerCase();
        }
      };
      const av = pick(a);
      const bv = pick(b);
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });

    return list;
  }, [students, searchQuery, yearFilter, branchFilter, sectionFilter, sortBy, sortDir]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortBy(column);
    setSortDir('asc');
  };

  if (loading) {
    return (
      <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, pb: 5 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box sx={{ ...heroSectionStyle(theme) }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(255,255,255,0.16)',
              }}
            >
              <GroupsIcon sx={{ fontSize: 36, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 220 }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff' }}>
                My Counselees
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.92)' }}>
                Browse all verified students assigned to you. Filter by year, branch, or section, then open a profile.
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.25 }}>
                <Chip label={`Total: ${students.length}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
                <Chip label={`I: ${yearCounts[1]}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff' }} />
                <Chip label={`II: ${yearCounts[2]}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff' }} />
                <Chip label={`III: ${yearCounts[3]}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff' }} />
                <Chip label={`IV: ${yearCounts[4]}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff' }} />
              </Stack>
            </Box>
          </Stack>
        </Box>

        <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 2, borderRadius: 3, mb: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              size="small"
              label="Search"
              placeholder="Name, roll, email…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              fullWidth
            />
            <TextField
              select
              size="small"
              label="Year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              sx={{ minWidth: { md: 140 } }}
            >
              {YEAR_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              sx={{ minWidth: { md: 160 } }}
            >
              {branchOptions.map((opt) => (
                <MenuItem key={opt} value={opt}>
                  {opt === 'all' ? 'All branches' : opt}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Section"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              sx={{ minWidth: { md: 130 } }}
            >
              {sectionOptions.map((opt) => (
                <MenuItem key={opt} value={opt}>
                  {opt === 'all' ? 'All sections' : opt}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Paper>

        {students.length === 0 ? (
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, borderRadius: 3 }}>
            <Alert severity="info">
              {emptyStateMessage ||
                'No verified counselees are available yet. Students appear here after counselor verification.'}
            </Alert>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ ...elevatedSurfaceStyle(theme), borderRadius: 3 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  {[
                    { id: 'rollNumber', label: 'Roll No' },
                    { id: 'name', label: 'Name' },
                    { id: 'branch', label: 'Branch' },
                    { id: 'year', label: 'Year' },
                    { id: 'section', label: 'Section' },
                    { id: 'cgpa', label: 'CGPA' },
                    { id: 'appliedDrives', label: 'Applied Drives' },
                  ].map((col) => (
                    <TableCell key={col.id} sortDirection={sortBy === col.id ? sortDir : false}>
                      <TableSortLabel
                        active={sortBy === col.id}
                        direction={sortBy === col.id ? sortDir : 'asc'}
                        onClick={() => handleSort(col.id)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8}>
                      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                        No students match the current filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((student) => (
                    <TableRow key={student.id || student.rollNumber} hover>
                      <TableCell sx={{ fontWeight: 700 }}>{student.rollNumber || '—'}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {studentName(student)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {student.email || ''}
                        </Typography>
                      </TableCell>
                      <TableCell>{branchLabel(student)}</TableCell>
                      <TableCell>
                        {student.year || (student.yearNumber ? `Year ${student.yearNumber}` : '—')}
                      </TableCell>
                      <TableCell>{student.section || '—'}</TableCell>
                      <TableCell>{student.cgpa ?? '—'}</TableCell>
                      <TableCell>{student.appliedDrives ?? 0}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityIcon />}
                          onClick={() => navigate(detailPathFor(student))}
                          disabled={!student.rollNumber && !student.id}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
    </Box>
  );
}
