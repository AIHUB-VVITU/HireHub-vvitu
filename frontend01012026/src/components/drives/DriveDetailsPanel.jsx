import { useState, lazy, Suspense } from 'react';
import { Box, Tabs, Tab, Collapse, Divider, CircularProgress } from '@mui/material';
import { Description, CheckCircle, InsertDriveFile, Timeline, Announcement, Group, People, Assessment } from '@mui/icons-material';

// Lazy load tab components for better performance
const DetailsTab = lazy(() => import('./tabs/DetailsTab'));
const EligibilityTab = lazy(() => import('./tabs/EligibilityTab'));
const EligibleStudentsTab = lazy(() => import('./tabs/EligibleStudentsTab'));
const StatisticsTab = lazy(() => import('./tabs/StatisticsTab'));
const DocumentsTab = lazy(() => import('./tabs/DocumentsTab'));
const ProcessTab = lazy(() => import('./tabs/ProcessTab'));
const UpdatesTab = lazy(() => import('./tabs/UpdatesTab'));
const TeamTab = lazy(() => import('./tabs/TeamTab'));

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
    { label: 'Details', icon: <Description />, component: DetailsTab },
    { label: 'Eligibility', icon: <CheckCircle />, component: EligibilityTab },
    { label: 'Eligible Students', icon: <People />, component: EligibleStudentsTab },
    { label: 'Statistics', icon: <Assessment />, component: StatisticsTab },
    { label: 'Documents', icon: <InsertDriveFile />, component: DocumentsTab },
    { label: 'Process', icon: <Timeline />, component: ProcessTab },
    { label: 'Updates', icon: <Announcement />, component: UpdatesTab },
    { label: 'Team', icon: <Group />, component: TeamTab },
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
        <Box sx={{ p: 2, maxHeight: 400, overflowY: 'auto' }}>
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
