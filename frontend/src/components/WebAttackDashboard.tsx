import React, { useState } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Paper,
  Typography,
  Alert,
} from '@mui/material';
import {
  BugReport as XSSIcon,
  Storage as SQLIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import XSSAttackPanel from './XSSAttackPanel';
import SQLIAttackPanel from './SQLIAttackPanel';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`web-attack-tabpanel-${index}`}
      aria-labelledby={`web-attack-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

interface WebAttackDashboardProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const WebAttackDashboard: React.FC<WebAttackDashboardProps> = ({ onShowNotification }) => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        <SecurityIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        Web Application Security Testing
      </Typography>
      
      <Alert severity="warning" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>⚠️ AUTHORIZATION WARNING:</strong> These are powerful penetration testing tools. 
          Only use on applications you own or have explicit written permission to test. 
          Unauthorized testing may violate laws and terms of service.
        </Typography>
      </Alert>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="web attack tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            icon={<XSSIcon />} 
            label="Cross-Site Scripting (XSS)" 
            id="web-attack-tab-0"
            aria-controls="web-attack-tabpanel-0"
          />
          <Tab 
            icon={<SQLIcon />} 
            label="SQL Injection" 
            id="web-attack-tab-1"
            aria-controls="web-attack-tabpanel-1"
          />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          <XSSAttackPanel onShowNotification={onShowNotification} />
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <SQLIAttackPanel onShowNotification={onShowNotification} />
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default WebAttackDashboard;
