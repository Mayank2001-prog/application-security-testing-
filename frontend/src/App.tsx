import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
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
  Chip,
  Avatar,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  AutoAwesome as AutoAwesomeIcon,
  Circle as CircleIcon,
  Chat as ChatIcon,
} from '@mui/icons-material';
import { createSecurityTheme } from './theme/theme';

// Components
import Dashboard from './components/Dashboard';
import ModernDashboard from './components/ModernDashboard';
import AttackPanel from './components/AttackPanel';
import OptimizedAttackPanel from './components/OptimizedAttackPanel';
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
import AILearningChat from './components/AILearningChat';
import EnhancedAIAnalyzer from './components/EnhancedAIAnalyzer';
import EnhancedAIAnalyzerV2 from './components/EnhancedAIAnalyzerV2';
import DashboardTest from './components/DashboardTest';
import AttackHistory from './components/AttackHistory';
import AJAXSpider from './components/AJAXSpider';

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
  const [showAIChat, setShowAIChat] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Create theme based on dark mode
  const theme = createSecurityTheme(darkMode);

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
    console.log('Received attack update:', data);
    setActiveAttacks(prev => {
      const updated = [...prev];
      const index = updated.findIndex(attack => attack && attack.id === data.id);
      
      if (index >= 0) {
        // Update existing attack
        updated[index] = { ...updated[index], ...data };
      } else if (data.id) {
        // Add new attack
        updated.push(data);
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
            <AppBar 
              position="static" 
              color="primary" 
              elevation={0}
              sx={{
                background: darkMode 
                  ? 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)'
                  : 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                borderBottom: `1px solid ${darkMode ? '#333' : 'rgba(255,255,255,0.1)'}`,
              }}
            >
              <Toolbar sx={{ py: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: 'secondary.main',
                      width: 40,
                      height: 40,
                    }}
                  >
                    <SecurityIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                      Security Testing Platform
                    </Typography>
                    <Typography variant="caption" color="inherit" sx={{ opacity: 0.8 }}>
                      AI-Powered Vulnerability Analysis
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ flexGrow: 1 }} />
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* Connection Status */}
                  <Tooltip title={`Server ${connected ? 'Connected' : 'Disconnected'}`}>
                    <Chip
                      icon={
                        <CircleIcon 
                          sx={{ 
                            fontSize: 8,
                            color: connected ? 'success.main' : 'error.main'
                          }} 
                        />
                      }
                      label={connected ? 'Online' : 'Offline'}
                      size="small"
                      color={connected ? 'success' : 'error'}
                      variant="outlined"
                      sx={{ 
                        color: 'inherit',
                        borderColor: 'rgba(255,255,255,0.3)',
                        '&:hover': {
                          backgroundColor: 'rgba(255,255,255,0.1)',
                        }
                      }}
                    />
                  </Tooltip>

                  {/* AI Status Badge */}
                  <Chip
                    icon={<AutoAwesomeIcon sx={{ fontSize: 16 }} />}
                    label="AI Enhanced"
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{ 
                      color: 'inherit',
                      borderColor: 'rgba(255,255,255,0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.1)',
                      }
                    }}
                  />

                  {/* Theme Toggle */}
                  <Tooltip title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                    <IconButton 
                      onClick={toggleDarkMode} 
                      color="inherit"
                      sx={{
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        '&:hover': {
                          backgroundColor: 'rgba(255,255,255,0.2)',
                        }
                      }}
                    >
                      {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Toolbar>
            </AppBar>

            <Container maxWidth="xl" sx={{ flexGrow: 1, py: 3 }}>
              <Routes>
                <Route path="/" element={
                  <ModernDashboard 
                    systemInfo={systemInfo}
                    activeAttacks={activeAttacks}
                    onShowNotification={showNotification}
                  />
                } />
                <Route path="/attacks" element={
                  <OptimizedAttackPanel 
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
                <Route path="/ajax-spider" element={
                  <AJAXSpider />
                } />
                <Route path="/attack-history" element={
                  <AttackHistory />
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
                <Route path="/ai-learning-chat" element={
                  <AILearningChat />
                } />
                <Route path="/enhanced-ai-analyzer" element={
                  <EnhancedAIAnalyzerV2 />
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

          {/* Floating AI Chat Button */}
          <Box
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1000,
            }}
          >
            <Tooltip title="AI Learning Chat - Get instant help">
              <IconButton
                onClick={() => setShowAIChat(true)}
                sx={{
                  width: 64,
                  height: 64,
                  backgroundColor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                    transform: 'scale(1.1)',
                  },
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <ChatIcon sx={{ fontSize: 32 }} />
              </IconButton>
            </Tooltip>
          </Box>

          {/* AI Learning Chat Modal */}
          {showAIChat && (
            <Box
              sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                zIndex: 2000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onClick={() => setShowAIChat(false)}
            >
              <Box
                sx={{
                  width: '90%',
                  maxWidth: 800,
                  height: '80%',
                  backgroundColor: 'background.paper',
                  borderRadius: 2,
                  overflow: 'hidden',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <AILearningChat onClose={() => setShowAIChat(false)} />
              </Box>
            </Box>
          )}
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
