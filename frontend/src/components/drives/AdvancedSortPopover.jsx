// import { useState } from 'react';
// import { Box, Button, Popover, Typography, Paper } from '@mui/material';
// import { Schedule, TrendingUp, TrendingDown, FiberNew, History, KeyboardArrowDown } from '@mui/icons-material';

// const AdvancedSortPopover = ({ currentSort, onSortChange }) => {
//   const [anchorEl, setAnchorEl] = useState(null);

//   const handleClick = (event) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handleClose = () => {
//     setAnchorEl(null);
//   };

//   const handleSortSelect = (sortValue) => {
//     onSortChange(sortValue);
//     handleClose();
//   };

//   const open = Boolean(anchorEl);

//   const sortOptions = [
//     // Row 1 - Deadline
//     { 
//       value: 'deadline', 
//       label: 'Deadline', 
//       sublabel: 'Early First',
//       icon: <Schedule />,
//       color: '#1976d2'
//     },
//     { 
//       value: 'deadlineLate', 
//       label: 'Deadline', 
//       sublabel: 'Late First',
//       icon: <Schedule />,
//       color: '#1976d2'
//     },
//     // Row 2 - Salary
//     { 
//       value: 'ctcHigh', 
//       label: 'Salary', 
//       sublabel: 'High to Low',
//       icon: <TrendingUp />,
//       color: '#2e7d32'
//     },
//     { 
//       value: 'ctcLow', 
//       label: 'Salary', 
//       sublabel: 'Low to High',
//       icon: <TrendingDown />,
//       color: '#2e7d32'
//     },
//     // Row 3 - Posted Date
//     { 
//       value: 'recent', 
//       label: 'Newest', 
//       sublabel: 'First',
//       icon: <FiberNew />,
//       color: '#ed6c02'
//     },
//     { 
//       value: 'oldest', 
//       label: 'Oldest', 
//       sublabel: 'First',
//       icon: <History />,
//       color: '#ed6c02'
//     },
//   ];

//   // Get current label
//   const currentOption = sortOptions.find(opt => opt.value === currentSort) || sortOptions[0];

//   return (
//     <Box>
//       <Button
//         variant="outlined"
//         onClick={handleClick}
//         endIcon={<KeyboardArrowDown />}
//         sx={{
//           minWidth: 200,
//           justifyContent: 'space-between',
//           textTransform: 'none',
//           fontWeight: 600,
//           borderColor: 'primary.main',
//           color: 'primary.main',
//           '&:hover': {
//             borderColor: 'primary.dark',
//             bgcolor: 'primary.lighter'
//           }
//         }}
//       >
//         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//           {currentOption.icon}
//           <Typography variant="body2" sx={{ fontWeight: 600 }}>
//             Sort By | {currentOption.label}
//           </Typography>
//         </Box>
//       </Button>

//       <Popover
//         open={open}
//         anchorEl={anchorEl}
//         onClose={handleClose}
//         anchorOrigin={{
//           vertical: 'bottom',
//           horizontal: 'left',
//         }}
//         transformOrigin={{
//           vertical: 'top',
//           horizontal: 'left',
//         }}
//         sx={{ mt: 1 }}
//       >
//         <Paper sx={{ p: 2, minWidth: 380 }}>
//           <Box sx={{ 
//             display: 'grid', 
//             gridTemplateColumns: 'repeat(2, 1fr)', 
//             gap: 1.5 
//           }}>
//             {sortOptions.map((option) => {
//               const isActive = currentSort === option.value;
//               return (
//                 <Button
//                   key={option.value}
//                   onClick={() => handleSortSelect(option.value)}
//                   variant={isActive ? 'contained' : 'outlined'}
//                   sx={{
//                     height: 70,
//                     display: 'flex',
//                     flexDirection: 'column',
//                     justifyContent: 'center',
//                     alignItems: 'center',
//                     gap: 0.5,
//                     textTransform: 'none',
//                     bgcolor: isActive ? 'primary.main' : 'transparent',
//                     color: isActive ? 'white' : 'text.primary',
//                     borderColor: isActive ? 'primary.main' : 'divider',
//                     '&:hover': {
//                       bgcolor: isActive ? 'primary.dark' : 'action.hover',
//                       borderColor: isActive ? 'primary.dark' : 'primary.main',
//                     }
//                   }}
//                 >
//                   <Box sx={{ 
//                     color: isActive ? 'white' : option.color,
//                     display: 'flex',
//                     alignItems: 'center'
//                   }}>
//                     {option.icon}
//                   </Box>
//                   <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
//                     {option.label}
//                   </Typography>
//                   <Typography variant="caption" sx={{ fontSize: '0.7rem', opacity: 0.9 }}>
//                     {option.sublabel}
//                   </Typography>
//                 </Button>
//               );
//             })}
//           </Box>
//         </Paper>
//       </Popover>
//     </Box>
//   );
// };

// export default AdvancedSortPopover;

import { useState } from 'react';
import { Box, Button, Menu, MenuItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { Schedule, TrendingUp, TrendingDown, FiberNew, History, KeyboardArrowDown } from '@mui/icons-material';

const AdvancedSortPopover = ({ currentSort, onSortChange }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSortSelect = (sortValue) => {
    onSortChange(sortValue);
    handleClose();
  };

  const sortOptions = [
    { 
      value: 'deadline', 
      label: 'Deadline: Early First', 
      icon: <Schedule fontSize="small" />,
      color: '#1976d2'
    },
    { 
      value: 'deadlineLate', 
      label: 'Deadline: Late First', 
      icon: <Schedule fontSize="small" />,
      color: '#1976d2'
    },
    { 
      value: 'ctcHigh', 
      label: 'Salary: High to Low', 
      icon: <TrendingUp fontSize="small" />,
      color: '#2e7d32'
    },
    { 
      value: 'ctcLow', 
      label: 'Salary: Low to High', 
      icon: <TrendingDown fontSize="small" />,
      color: '#2e7d32'
    },
    { 
      value: 'recent', 
      label: 'Newest First', 
      icon: <FiberNew fontSize="small" />,
      color: '#ed6c02'
    },
    { 
      value: 'oldest', 
      label: 'Oldest First', 
      icon: <History fontSize="small" />,
      color: '#ed6c02'
    },
  ];

  // Safely grab the current option text to show inside the input bar trigger
  const currentOption = sortOptions.find(opt => opt.value === currentSort) || sortOptions[0];

  return (
    <Box>
      <Button
        variant="outlined"
        onClick={handleClick}
        endIcon={<KeyboardArrowDown />}
        sx={{
          minWidth: 180,
          height: '36px', // Matches the exact layout tracking benchmark height
          justifyContent: 'space-between',
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 2, // Symmetrical layout curvature
          borderColor: 'divider',
          color: 'text.primary',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'action.hover'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ color: currentOption.color, display: 'flex', alignItems: 'center' }}>
            {currentOption.icon}
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
            Sort: {currentOption.label.split(':')[0]}
          </Typography>
        </Box>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            elevation: 3,
            sx: {
              borderRadius: 2,
              mt: 0.5,
              minWidth: 220,
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.08)'
            }
          }
        }}
      >
        {sortOptions.map((option) => {
          const isActive = currentSort === option.value;
          return (
            <MenuItem 
              key={option.value}
              selected={isActive} 
              onClick={() => handleSortSelect(option.value)}
              sx={{
                py: 1,
                px: 2,
                borderRadius: 1,
                mx: 0.5,
                my: 0.2,
                '&.Mui-selected': {
                  bgcolor: 'primary.lighter',
                  color: 'primary.main',
                  fontWeight: 600,
                  '&:hover': {
                    bgcolor: 'primary.light',
                  }
                }
              }}
            >
              <ListItemIcon sx={{ color: isActive ? 'primary.main' : option.color, minWidth: '32px !important' }}>
                {option.icon}
              </ListItemIcon>
              <ListItemText 
                primary={option.label} 
                primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive ? 600 : 400 }}
              />
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
};

export default AdvancedSortPopover;