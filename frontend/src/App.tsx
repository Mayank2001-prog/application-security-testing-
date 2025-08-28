import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Alert,
  Snackbar,
  IconButton,
  Tooltip,
  Button,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';

// Components
import Dashboard from './components/Dashboard';
import AttackPanel from './components/AttackPanel';
import Monitoring from './components/Monitoring';
import Settings from './components/Settings';
import Navigation from './components/Navigation';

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

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setNotification({ message, type });
  };

  const handleCloseNotification = () => {
    setNotification(null);
  };

  const updateAttackStatus = (data: any) => {
    setActiveAttacks(prev => {
      const updated = [...prev];
      const index = updated.findIndex(attack => attack.id === data.attack_id);
      
      if (index >= 0) {
        updated[index] = { ...updated[index], ...data.data };
      } else {
        updated.push(data.data);
      }
      
      return updated;
    });
  };

  const loadInitialData = async () => {
    try {
      // Load system info
      const sysInfo = await apiService.getSystemInfo();
      setSystemInfo(sysInfo);
    } catch (error) {
      console.log('System info not available yet:', error);
      // Don't show error notification for initial load
    }

    try {
      // Load active attacks
      const attacks = await apiService.getAttackStatus();
      setActiveAttacks(Object.values(attacks));
    } catch (error) {
      console.log('Attack status not available yet:', error);
      // Don't show error notification for initial load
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
      socketService.on('system_update', setSystemInfo);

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
    );
  }

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Box sx={{ display: 'flex', height: '100vh' }}>
        <Navigation />
        
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <AppBar position="static" color="primary" elevation={0}>
            <Toolbar>
              <SecurityIcon sx={{ mr: 2 }} />
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                DoS/DDoS Testing Application
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
              <Route path="/monitoring" element={
                <Monitoring 
                  activeAttacks={activeAttacks}
                  systemInfo={systemInfo}
                />
              } />
              <Route path="/settings" element={
                <Settings 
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
  );
}

export default App;
