import { Breadcrumbs as MuiBreadcrumbs, Link, Typography, Box } from '@mui/material';
import { NavigateNext as NavigateNextIcon, Home as HomeIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Breadcrumbs = ({ items }) => {
  const navigate = useNavigate();

  return (
    <Box sx={{ mb: 3 }}>
      <MuiBreadcrumbs 
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
      >
        <Link
          component="button"
          underline="hover"
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            cursor: 'pointer',
            color: 'text.secondary',
            '&:hover': { color: 'primary.main' }
          }}
          onClick={() => navigate('/cdc/job-notifications')}
        >
          <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
          Dashboard
        </Link>
        
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          
          if (isLast) {
            return (
              <Typography key={index} color="text.primary" sx={{ fontWeight: 600 }}>
                {item.label}
              </Typography>
            );
          }
          
          return (
            <Link
              key={index}
              component="button"
              underline="hover"
              sx={{ 
                cursor: 'pointer',
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' }
              }}
              onClick={() => item.path && navigate(item.path)}
            >
              {item.label}
            </Link>
          );
        })}
      </MuiBreadcrumbs>
    </Box>
  );
};

export default Breadcrumbs;
