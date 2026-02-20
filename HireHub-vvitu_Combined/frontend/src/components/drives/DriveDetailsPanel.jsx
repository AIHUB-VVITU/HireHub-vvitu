import { useState } from 'react';
import { Box, Tabs, Tab, Collapse } from '@mui/material';
import { Description, People, Announcement } from '@mui/icons-material';

// Import tab components directly
import OverviewTab from './tabs/OverviewTab';
import EligibleStudentsStatisticsTab from './tabs/EligibleStudentsStatisticsTab';
import UpdatesTab from './tabs/UpdatesTab';

const DriveDetailsPanel = ({ drive, isExpanded }) => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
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
          {activeTab === 0 && <OverviewTab drive={drive} />}
          {activeTab === 1 && <EligibleStudentsStatisticsTab drive={drive} />}
          {activeTab === 2 && <UpdatesTab drive={drive} />}
        </Box>
      </Box>
    </Collapse>
  );
};

export default DriveDetailsPanel;
