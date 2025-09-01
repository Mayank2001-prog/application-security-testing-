import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Chip,
  Alert,
  Button,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Memory as MemoryIcon,
  Speed as SpeedIcon,
  NetworkCheck as NetworkIcon,
  Security as SecurityIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { SystemInfo, AttackStatus } from '../types';
// import { apiService } from '../services/apiService';

interface DashboardProps {
  systemInfo: SystemInfo | null;
  activeAttacks: AttackStatus[];
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  systemInfo, 
  activeAttacks, 
  onShowNotification 
}) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [manualMode, setManualMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleLaunchAttack = () => {
    navigate('/attacks');
  };

  const handleViewMonitoring = () => {
    navigate('/monitoring');
  };

  const handleManualModeToggle = () => {
    setManualMode(!manualMode);
    onShowNotification(
      `Manual mode ${!manualMode ? 'enabled' : 'disabled'}`, 
      'info'
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'success';
      case 'stopped':
        return 'default';
      case 'failed':
        return 'error';
      case 'completed':
        return 'info';
      default:
        return 'warning';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Security Testing Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Monitor system resources and active attacks in real-time
        </Typography>
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </Typography>
          <Tooltip title="Refresh data">
            <IconButton size="small" onClick={() => setLastUpdate(new Date())}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Warning Alert */}
      <Alert severity="warning" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>⚠️ IMPORTANT:</strong> This tool is for AUTHORIZED security testing only. 
          Never use against production systems without proper authorization.
        </Typography>
      </Alert>

      {/* System Status Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* CPU Usage */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SpeedIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">CPU Usage</Typography>
              </Box>
              <Typography variant="h4" component="div" gutterBottom>
                {systemInfo?.cpu_percent || 0}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={systemInfo?.cpu_percent || 0}
                sx={{ height: 8, borderRadius: 4 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Memory Usage */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <MemoryIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Memory Usage</Typography>
              </Box>
              <Typography variant="h4" component="div" gutterBottom>
                {systemInfo?.memory_percent || 0}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={systemInfo?.memory_percent || 0}
                sx={{ height: 8, borderRadius: 4 }}
              />
              <Typography variant="caption" color="text.secondary">
                {formatBytes(systemInfo?.memory_available || 0)} available
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Network Interfaces */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <NetworkIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">Network</Typography>
              </Box>
              <Typography variant="h4" component="div" gutterBottom>
                {systemInfo?.network_interfaces ? Object.keys(systemInfo.network_interfaces).length : 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active interfaces
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Active Attacks */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SecurityIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6">Active Attacks</Typography>
              </Box>
              <Typography variant="h4" component="div" gutterBottom>
                {activeAttacks.filter(a => a.status === 'running').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Currently running
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Active Attacks Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Active Attacks
        </Typography>
        
        {activeAttacks.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <SecurityIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No Active Attacks
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Start an attack from the Attack Panel to see real-time monitoring
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={2}>
            {activeAttacks.map((attack, index) => {
              const uniqueKey = attack.id || `attack-${attack.type}-${attack.start_time}-${index}`;
              return (
                <Grid item xs={12} md={6} key={uniqueKey}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {attack.type.replace('_', ' ').toUpperCase()}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Target: {attack.target.host}:{attack.target.port}
                          </Typography>
                        </Box>
                        <Chip 
                          label={attack.status} 
                          color={getStatusColor(attack.status) as any}
                          size="small"
                        />
                      </Box>
                      
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" gutterBottom>
                          Started: {new Date(attack.start_time).toLocaleTimeString()}
                        </Typography>
                        {attack.stats.duration && (
                          <Typography variant="body2" gutterBottom>
                            Duration: {formatDuration(attack.stats.duration)}
                          </Typography>
                        )}
                      </Box>
                      
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" gutterBottom>
                          Packets: {attack.stats.packets_sent?.toLocaleString() || 0}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Data: {formatBytes(attack.stats.bytes_sent || 0)}
                        </Typography>
                        {attack.stats.packets_per_second && (
                          <Typography variant="body2" gutterBottom>
                            Rate: {attack.stats.packets_per_second.toFixed(1)} pkt/s
                          </Typography>
                        )}
                      </Box>
                      
                      {attack.error && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                          {attack.error}
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>

      {/* Manual Mode Toggle */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Attack Configuration
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={manualMode}
              onChange={handleManualModeToggle}
              color="primary"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SettingsIcon fontSize="small" />
              Manual Mode
            </Box>
          }
        />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {manualMode 
            ? 'Manual mode enabled - You have full control over attack parameters and timing'
            : 'Automatic mode - System manages attack parameters automatically'
          }
        </Typography>
      </Box>

      {/* Quick Actions */}
      <Box>
        <Typography variant="h5" component="h2" gutterBottom>
          Quick Actions
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<PlayIcon />}
            onClick={handleLaunchAttack}
          >
            Launch Attack
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<StopIcon />}
            disabled={activeAttacks.filter(a => a.status === 'running').length === 0}
          >
            Stop All Attacks
          </Button>
          <Button
            variant="outlined"
            onClick={handleViewMonitoring}
          >
            View Monitoring
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
