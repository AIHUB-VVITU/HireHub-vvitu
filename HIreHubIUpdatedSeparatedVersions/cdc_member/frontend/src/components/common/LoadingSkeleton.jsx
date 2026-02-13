import { Skeleton, Box, Paper, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';

export const CardSkeleton = () => (
  <Paper elevation={2} sx={{ p: 3 }}>
    <Skeleton variant="circular" width={40} height={40} sx={{ mb: 2 }} />
    <Skeleton variant="text" width="60%" height={40} />
    <Skeleton variant="text" width="40%" />
  </Paper>
);

export const TableSkeleton = ({ rows = 5, columns = 7 }) => (
  <TableContainer component={Paper} elevation={2}>
    <Table>
      <TableHead>
        <TableRow sx={{ bgcolor: 'primary.main' }}>
          {[...Array(columns)].map((_, i) => (
            <TableCell key={i}>
              <Skeleton variant="text" sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {[...Array(rows)].map((_, rowIndex) => (
          <TableRow key={rowIndex}>
            {[...Array(columns)].map((_, colIndex) => (
              <TableCell key={colIndex}>
                <Skeleton variant="text" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

export const AccordionSkeleton = () => (
  <Box sx={{ mb: 2 }}>
    {[...Array(3)].map((_, i) => (
      <Paper key={i} elevation={1} sx={{ p: 2, mb: 1 }}>
        <Skeleton variant="text" width="30%" height={30} />
      </Paper>
    ))}
  </Box>
);
