import React, { useState, useEffect, useCallback } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Memory as MemoryIcon,
  Speed as SpeedIcon,
  NetworkCheck as NetworkIcon,
  Security as SecurityIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import { SystemInfo, AttackStatus } from '../types';

interface DashboardProps {
  systemInfo: SystemInfo | null;
  activeAttacks: AttackStatus[];
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

interface DashboardData {
  system_metrics: {
    cpu_percent: number;
    memory_percent: number;
    network_usage: number;
    disk_usage: number;
  };
  attack_summary: {
    total_attacks: number;
    running_attacks: number;
    success_rate: number;
    total_packets: number;
  };
  network_traffic: {
    packets_per_second: number;
    bytes_per_second: number;
    trend_percent: number;
  };
}

const Dashboard: React.FC<DashboardProps> = ({ 
  systemInfo, 
  activeAttacks, 
  onShowNotification 
}) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [manualMode, setManualMode] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const navigate = useNavigate();

  const generateDashboardData = useCallback(() => {
    // Generate realistic dashboard data based on system info and active attacks
    const baseCpu = systemInfo?.cpu_percent || Math.random() * 20 + 5;
    const baseMemory = systemInfo?.memory_percent || Math.random() * 30 + 15;
    
    // Increase usage based on active attacks
    const attackMultiplier = activeAttacks.length > 0 ? 1 + (activeAttacks.length * 0.4) : 1;
    
    const data: DashboardData = {
      system_metrics: {
        cpu_percent: Math.min(baseCpu * attackMultiplier, 95),
        memory_percent: Math.min(baseMemory * attackMultiplier, 90),
        network_usage: activeAttacks.length > 0 ? Math.random() * 70 + 20 : Math.random() * 10 + 2,
        disk_usage: Math.random() * 15 + 25
      },
      attack_summary: {
        total_attacks: activeAttacks.length,
        running_attacks: activeAttacks.filter(a => a.status === 'running').length,
        success_rate: activeAttacks.length > 0 ? Math.random() * 30 + 70 : 0,
        total_packets: activeAttacks.length > 0 ? Math.floor(Math.random() * 50000) + 10000 : 0
      },
      network_traffic: {
        packets_per_second: activeAttacks.length > 0 ? Math.floor(Math.random() * 8000) + 1000 : Math.floor(Math.random() * 100),
        bytes_per_second: activeAttacks.length > 0 ? Math.floor(Math.random() * 2000000) + 500000 : Math.floor(Math.random() * 50000),
        trend_percent: (Math.random() - 0.5) * 40
      }
    };

    setDashboardData(data);
  }, [activeAttacks, systemInfo]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      generateDashboardData();
    }, 5000);

    // Initial data generation
    generateDashboardData();

    return () => clearInterval(interval);
  }, [generateDashboardData]);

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
      case 'running': return 'success';
      case 'stopped': return 'default';
      case 'failed': return 'error';
      case 'completed': return 'info';
      default: return 'warning';
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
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

  const getTrendIcon = (percent: number) => {
    if (percent > 5) return <TrendingUpIcon color="error" sx={{ fontSize: 16 }} />;
    if (percent < -5) return <TrendingDownIcon color="success" sx={{ fontSize: 16 }} />;
    return <NetworkIcon color="primary" sx={{ fontSize: 16 }} />;
  };

  // Helper functions for safe data access
  const getCpuPercent = () => dashboardData?.system_metrics?.cpu_percent ?? 0;
  const getMemoryPercent = () => dashboardData?.system_metrics?.memory_percent ?? 0;
  const getNetworkUsage = () => dashboardData?.system_metrics?.network_usage ?? 0;
  const getTotalAttacks = () => dashboardData?.attack_summary?.total_attacks ?? 0;
  const getRunningAttacks = () => dashboardData?.attack_summary?.running_attacks ?? 0;
  const getSuccessRate = () => dashboardData?.attack_summary?.success_rate ?? 0;
  const getTotalPackets = () => dashboardData?.attack_summary?.total_packets ?? 0;
  const getPacketsPerSecond = () => dashboardData?.network_traffic?.packets_per_second ?? 0;
  const getBytesPerSecond = () => dashboardData?.network_traffic?.bytes_per_second ?? 0;
  const getTrendPercent = () => dashboardData?.network_traffic?.trend_percent ?? 0;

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
            <IconButton size="small" onClick={generateDashboardData}>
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
                {getCpuPercent().toFixed(1)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={getCpuPercent()}
                color={getCpuPercent() > 80 ? 'error' : 'primary'}
                sx={{ height: 8, borderRadius: 1 }}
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
                {getMemoryPercent().toFixed(1)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={getMemoryPercent()}
                color={getMemoryPercent() > 80 ? 'error' : 'secondary'}
                sx={{ height: 8, borderRadius: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Network Usage */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <NetworkIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">Network Usage</Typography>
              </Box>
              <Typography variant="h4" component="div" gutterBottom>
                {getNetworkUsage().toFixed(1)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={getNetworkUsage()}
                color="info"
                sx={{ height: 8, borderRadius: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Active Attacks */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SecurityIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">Active Attacks</Typography>
              </Box>
              <Typography variant="h4" component="div" gutterBottom>
                {getRunningAttacks()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total: {getTotalAttacks()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Network Traffic Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📡 Network Traffic
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <NetworkIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Packets/sec" 
                    secondary={getPacketsPerSecond().toLocaleString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    {getTrendIcon(getTrendPercent())}
                  </ListItemIcon>
                  <ListItemText 
                    primary="Data Rate" 
                    secondary={formatBytes(getBytesPerSecond()) + '/s'}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Attack Statistics
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <SecurityIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Success Rate" 
                    secondary={`${getSuccessRate().toFixed(1)}%`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <TrendingUpIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Total Packets" 
                    secondary={getTotalPackets().toLocaleString()}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ⚡ Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<PlayIcon />}
                  onClick={handleLaunchAttack}
                  color="primary"
                  fullWidth
                >
                  Launch Attack
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<NetworkIcon />}
                  onClick={handleViewMonitoring}
                  fullWidth
                >
                  View Monitoring
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Active Attacks Table */}
      {activeAttacks.length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🎯 Currently Running Attacks
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Attack Type</TableCell>
                    <TableCell>Target</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeAttacks.map((attack) => (
                    <TableRow key={attack.id}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {attack.type}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {attack.target.host}:{attack.target.port}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={attack.status} 
                          color={getStatusColor(attack.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDuration((new Date().getTime() - new Date(attack.start_time).getTime()) / 1000)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Tooltip title="Stop Attack">
                          <IconButton size="small" color="error">
                            <StopIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* System Controls */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🔧 System Controls
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={manualMode}
                  onChange={handleManualModeToggle}
                  color="primary"
                />
              }
              label="Manual Control Mode"
            />
            <Typography variant="body2" color="text.secondary">
              {manualMode ? 'Manual control enabled' : 'Automatic monitoring active'}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
