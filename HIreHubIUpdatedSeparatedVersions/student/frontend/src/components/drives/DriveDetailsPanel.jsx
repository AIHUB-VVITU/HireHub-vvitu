import { useState, lazy, Suspense } from 'react';
import { Box, Tabs, Tab, Collapse, Divider, CircularProgress } from '@mui/material';
import { Description, People, Announcement } from '@mui/icons-material';

// Lazy load tab components for better performance
const OverviewTab = lazy(() => import('./tabs/OverviewTab'));
const EligibleStudentsStatisticsTab = lazy(() => import('./tabs/EligibleStudentsStatisticsTab'));
const UpdatesTab = lazy(() => import('./tabs/UpdatesTab'));

const DriveDetailsPanel = ({ drive, isExpanded }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [loadedTabs, setLoadedTabs] = useState([0]); // Load Details tab by default

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
    // Mark tab as loaded for lazy loading
    if (!loadedTabs.includes(newValue)) {
      setLoadedTabs([...loadedTabs, newValue]);
    }
  };

  const tabs = [
    { label: 'Overview', icon: <Description />, component: OverviewTab },
    { label: 'Students & Process', icon: <People />, component: EligibleStudentsStatisticsTab },
    { label: 'Updates', icon: <Announcement />, component: UpdatesTab },
  ];

  return (
    <Collapse in={isExpanded} timeout={300}>
      <Box sx={{ 
        borderTop: 1, 
        borderColor: 'divider',
        mt: 2 
      }}>
        {/* Tab Navigation */}
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              minHeight: 48,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem'
            }
          }}
        >
          {tabs.map((tab, index) => (
            <Tab key={index} label={tab.label} icon={tab.icon} iconPosition="start" />
          ))}
        </Tabs>

        {/* Tab Content - Compact Mode */}
        <Box sx={{ p: 2, minHeight: 400, maxHeight: 600, height: 'auto', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {tabs.map((tab, index) => {
            const TabComponent = tab.component;
            
            // Lazy load: only render if tab has been clicked
            if (activeTab === index && loadedTabs.includes(index)) {
              return (
                <Suspense key={index} fallback={<Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}><CircularProgress size={24} /></Box>}>
                  <TabComponent drive={drive} />
                </Suspense>
              );
            }
            return null;
          })}
        </Box>
      </Box>
    </Collapse>
  );
};

export default DriveDetailsPanel;
