import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Alert,
  Snackbar,
  Tooltip,
  Button,
  IconButton,
  CssBaseline,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from '@mui/icons-material';

// Components
import Dashboard from './components/Dashboard';
import AttackPanel from './components/AttackPanel';
import Monitoring from './components/Monitoring';
import AttackMonitoringDashboard from './components/AttackMonitoringDashboard';
import Settings from './components/Settings';
import Navigation from './components/Navigation';
import Documentation from './components/Documentation';
import AdvancedAttacks from './components/AdvancedAttacks';
import AttackScheduler from './components/AttackScheduler';
import ComplianceReports from './components/ComplianceReports';
import MobileSecurityTesting from './components/MobileSecurityTesting';
import APISecurityTesting from './components/APISecurityTesting';
import PasswordAnalyzer from './components/PasswordAnalyzer';
import WAFBypassTesting from './components/WAFBypassTesting';
import VulnerabilityScanner from './components/VulnerabilityScanner';
import AISecurityAssistant from './components/AISecurityAssistant';
import AIChatAssistant from './components/AIChatAssistant';
import EnhancedAIAnalyzer from './components/EnhancedAIAnalyzer';
import DashboardTest from './components/DashboardTest';

// Services
import { socketService } from './services/socketService';
import { apiService } from './services/apiService';

// Types
import { AttackStatus, SystemInfo } from './types';

function App() {
  const [connected, setConnected] = useState(false);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [activeAttacks, setActiveAttacks] = useState<AttackStatus[]>([]);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Create theme based on dark mode
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: darkMode ? '#ff4444' : '#1976d2',
      },
      secondary: {
        main: darkMode ? '#00ff44' : '#dc004e',
      },
      background: {
        default: darkMode ? '#0a0a0a' : '#fafafa',
        paper: darkMode ? '#1a1a1a' : '#ffffff',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarColor: darkMode ? '#6b6b6b #2b2b2b' : '#c1c1c1 #f1f1f1',
            '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
              backgroundColor: darkMode ? '#2b2b2b' : '#f1f1f1',
              width: 8,
            },
            '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
              borderRadius: 8,
              backgroundColor: darkMode ? '#6b6b6b' : '#c1c1c1',
              minHeight: 24,
            },
          },
        },
      },
    },
  });

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setNotification({ message, type });
  };

  const handleCloseNotification = () => {
    setNotification(null);
  };

  const updateAttackStatus = (data: any) => {
    setActiveAttacks(prev => {
      const updated = [...prev];
      const index = updated.findIndex(attack => attack && attack.id === data.attack_id);
      
      if (index >= 0) {
        updated[index] = { ...updated[index], ...data.data };
      } else if (data.data && data.data.id) {
        updated.push(data.data);
      }
      
      return updated.filter(attack => attack && attack.id); // Remove undefined/null entries
    });
  };

  const loadInitialData = async () => {
    try {
      // Load system info
      const sysInfo = await apiService.getSystemInfo();
      if (sysInfo.success && sysInfo.data) {
        setSystemInfo(sysInfo.data);
      }
    } catch (error) {
      console.log('System info not available yet:', error);
    }

    try {
      // Load active attacks
      const attacks = await apiService.listAttacks();
      if (attacks.success && attacks.data) {
        setActiveAttacks(attacks.data);
      }
    } catch (error) {
      console.log('Attack status not available yet:', error);
    }
  };

  useEffect(() => {
    try {
      // Initialize socket connection with a small delay to ensure backend is ready
      setTimeout(() => {
        socketService.connect();
      }, 1000);
      
      // Socket event listeners
      socketService.on('connected', () => {
        setConnected(true);
        showNotification('Connected to server', 'success');
      });

      socketService.on('disconnect', () => {
        setConnected(false);
        showNotification('Disconnected from server', 'warning');
      });

      socketService.on('attack_update', updateAttackStatus);
      socketService.on('system_update', (data: SystemInfo) => {
        setSystemInfo(data);
      });

      // Load initial data
      loadInitialData();

      return () => {
        socketService.disconnect();
      };
    } catch (error) {
      console.error('Error initializing app:', error);
      setError('Failed to initialize application');
    }
  }, []);

  if (error) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Alert severity="error" sx={{ maxWidth: 600 }}>
            <Typography variant="h6" gutterBottom>
              Application Error
            </Typography>
            <Typography>{error}</Typography>
            <Button 
              variant="contained" 
              onClick={() => window.location.reload()} 
              sx={{ mt: 2 }}
            >
              Reload Application
            </Button>
          </Alert>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Box sx={{ display: 'flex', height: '100vh' }}>
          <Navigation />
          
          <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <AppBar position="static" color="primary" elevation={0}>
              <Toolbar>
                <SecurityIcon sx={{ mr: 2 }} />
                <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                  Advanced Security Testing Platform
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Tooltip title="Connection Status">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: connected ? 'success.main' : 'error.main',
                        mr: 1
                      }}
                    />
                  </Tooltip>
                  
                  <Typography variant="body2" color="inherit">
                    {connected ? 'Connected' : 'Disconnected'}
                  </Typography>

                  <Tooltip title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                    <IconButton onClick={toggleDarkMode} color="inherit">
                      {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Toolbar>
            </AppBar>

            <Container maxWidth="xl" sx={{ flexGrow: 1, py: 3 }}>
              <Routes>
                <Route path="/" element={
                  <Dashboard 
                    systemInfo={systemInfo}
                    activeAttacks={activeAttacks}
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/attacks" element={
                  <AttackPanel 
                    onShowNotification={showNotification}
                    onAttackUpdate={updateAttackStatus}
                  />
                } />
                <Route path="/advanced-attacks" element={
                  <AdvancedAttacks 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/monitoring" element={
                  <Monitoring 
                    activeAttacks={activeAttacks}
                    systemInfo={systemInfo}
                  />
                } />
                <Route path="/attack-monitoring" element={
                  <AttackMonitoringDashboard 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/scheduler" element={
                  <AttackScheduler />
                } />
                <Route path="/compliance" element={
                  <ComplianceReports />
                } />
                <Route path="/mobile-security" element={
                  <MobileSecurityTesting 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/api-security" element={
                  <APISecurityTesting 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/password-analyzer" element={
                  <PasswordAnalyzer 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/waf-bypass" element={
                  <WAFBypassTesting 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/vulnerability-scanner" element={
                  <VulnerabilityScanner 
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/documentation" element={
                  <Documentation />
                } />
                <Route path="/ai-assistant" element={
                  <AISecurityAssistant />
                } />
                <Route path="/ai-chat" element={
                  <AIChatAssistant />
                } />
                <Route path="/enhanced-ai-analyzer" element={
                  <EnhancedAIAnalyzer />
                } />
                <Route path="/dashboard-test" element={
                  <DashboardTest />
                } />
                <Route path="/settings" element={
                  <Settings 
                    onShowNotification={showNotification}
                  />
                } />
                {/* Fallback route for any unknown paths */}
                <Route path="*" element={
                  <Dashboard 
                    systemInfo={systemInfo}
                    activeAttacks={activeAttacks}
                    onShowNotification={showNotification}
                  />
                } />
              </Routes>
            </Container>
          </Box>

          <Snackbar
            open={!!notification}
            autoHideDuration={6000}
            onClose={handleCloseNotification}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Alert 
              onClose={handleCloseNotification} 
              severity={notification?.type || 'info'}
              sx={{ width: '100%' }}
            >
              {notification?.message}
            </Alert>
          </Snackbar>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
