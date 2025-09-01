import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Stop as StopIcon,
  PlayArrow as PlayIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Speed as SpeedIcon,
  NetworkCheck as NetworkIcon,
  Memory as MemoryIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { AttackStatus, SystemInfo } from '../types';

interface MonitoringProps {
  activeAttacks: AttackStatus[];
  systemInfo: SystemInfo | null;
}

interface MonitoringData {
  system_info: any;
  active_attacks: any[];
  attack_statistics: any;
  network_traffic: any;
  performance_metrics: any;
}

const Monitoring: React.FC<MonitoringProps> = ({ activeAttacks, systemInfo }) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [monitoringData, setMonitoringData] = useState<MonitoringData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      fetchMonitoringData();
    }, 5000);

    // Initial fetch
    fetchMonitoringData();

    return () => clearInterval(interval);
  }, []);

  const fetchMonitoringData = async () => {
    try {
      setLoading(true);
      console.log('Fetching monitoring data...');
      const response = await fetch('http://localhost:5000/monitoring');
      console.log('Response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Monitoring data received:', data);
        setMonitoringData(data);
      } else {
        console.error('Failed to fetch monitoring data:', response.status, response.statusText);
        // Fallback: create mock data for demonstration
        const mockData = {
          system_info: {
            cpu_percent: systemInfo?.cpu_percent || 0,
            memory_percent: systemInfo?.memory_percent || 0,
            network_interfaces: 3
          },
          active_attacks: [],
          attack_statistics: {},
          network_traffic: {
            current_traffic: {
              packets_per_second: 0,
              bytes_per_second: 0,
              packet_trend_percent: 0
            }
          },
          performance_metrics: {
            success_rate: 0,
            average_duration: 0,
            efficiency: {
              attacks_per_minute: 0
            }
          }
        };
        setMonitoringData(mockData);
      }
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
      // Fallback data
      const fallbackData = {
        system_info: {
          cpu_percent: systemInfo?.cpu_percent || 0,
          memory_percent: systemInfo?.memory_percent || 0,
          network_interfaces: 3
        },
        active_attacks: [],
        attack_statistics: {},
        network_traffic: {
          current_traffic: {
            packets_per_second: 0,
            bytes_per_second: 0,
            packet_trend_percent: 0
          }
        },
        performance_metrics: {
          success_rate: 0,
          average_duration: 0,
          efficiency: {
            attacks_per_minute: 0
          }
        }
      };
      setMonitoringData(fallbackData);
    } finally {
      setLoading(false);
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

  const runningAttacks = activeAttacks.filter(a => a.status === 'running');
  const totalPackets = runningAttacks.reduce((sum, a) => sum + (a.stats.packets_sent || 0), 0);
  const totalBytes = runningAttacks.reduce((sum, a) => sum + (a.stats.bytes_sent || 0), 0);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Real-Time Monitoring
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Monitor active attacks and system performance
        </Typography>
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </Typography>
          <Tooltip title="Refresh data">
            <IconButton size="small" onClick={fetchMonitoringData} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Debug Information */}
      <Card sx={{ mb: 3, backgroundColor: '#f5f5f5' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Debug Information
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Backend Status: {monitoringData ? 'Connected' : 'Not Connected'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            System Info: {systemInfo ? 'Available' : 'Not Available'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Active Attacks: {activeAttacks.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last Update: {lastUpdate.toLocaleTimeString()}
          </Typography>
        </CardContent>
      </Card>

      {/* System Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SpeedIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">CPU Usage</Typography>
              </Box>
              <Typography variant="h4" color="primary" gutterBottom>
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

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <MemoryIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Memory Usage</Typography>
              </Box>
              <Typography variant="h4" color="secondary" gutterBottom>
                {systemInfo?.memory_percent || 0}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={systemInfo?.memory_percent || 0} 
                color="secondary"
                sx={{ height: 8, borderRadius: 4 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <NetworkIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">Network Traffic</Typography>
              </Box>
              <Typography variant="h4" color="info" gutterBottom>
                {monitoringData?.network_traffic?.current_traffic?.packets_per_second?.toFixed(1) || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                packets/sec
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SecurityIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6">Active Attacks</Typography>
              </Box>
              <Typography variant="h4" color="error" gutterBottom>
                {runningAttacks.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Currently running
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Attack Performance Metrics */}
      {monitoringData?.performance_metrics && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" component="h2" gutterBottom>
              Attack Performance Metrics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {monitoringData.performance_metrics.success_rate?.toFixed(1) || 0}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Success Rate
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">
                    {formatDuration(monitoringData.performance_metrics.average_duration || 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Average Duration
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {monitoringData.performance_metrics.efficiency?.attacks_per_minute || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Attacks/Minute
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Network Traffic Analysis */}
      {monitoringData?.network_traffic && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" component="h2" gutterBottom>
              Network Traffic Analysis
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>Current Traffic</Typography>
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <NetworkIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={`${monitoringData.network_traffic.current_traffic.packets_per_second?.toFixed(2) || 0} packets/sec`}
                      secondary="Packet Rate"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <SpeedIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={`${formatBytes(monitoringData.network_traffic.current_traffic.bytes_per_second || 0)}/sec`}
                      secondary="Data Rate"
                    />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>Traffic Trends</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {monitoringData.network_traffic.current_traffic.packet_trend_percent > 0 ? (
                    <TrendingUpIcon color="success" />
                  ) : (
                    <TrendingDownIcon color="error" />
                  )}
                  <Typography variant="h6" color={monitoringData.network_traffic.current_traffic.packet_trend_percent > 0 ? 'success.main' : 'error.main'}>
                    {Math.abs(monitoringData.network_traffic.current_traffic.packet_trend_percent || 0).toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {monitoringData.network_traffic.current_traffic.packet_trend_percent > 0 ? 'increase' : 'decrease'} in last minute
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Active Attacks */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Active Attacks
          </Typography>
          
          {runningAttacks.length === 0 ? (
            <Alert severity="info">
              No active attacks. Start an attack from the Attack Panel to see real-time monitoring.
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {runningAttacks.map((attack, index) => {
                const uniqueKey = attack.id || `attack-${attack.type}-${attack.start_time}-${index}`;
                return (
                  <Grid item xs={12} md={6} key={uniqueKey}>
                    <Card variant="outlined">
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
        </CardContent>
      </Card>

      {/* Attack Type Performance Summary */}
      {monitoringData?.attack_statistics?.attacks && (
        <Card>
          <CardContent>
            <Typography variant="h5" component="h2" gutterBottom>
              Attack Type Performance Summary
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Attack Type</TableCell>
                    <TableCell align="right">Count</TableCell>
                    <TableCell align="right">Success Rate</TableCell>
                    <TableCell align="right">Avg Duration</TableCell>
                    <TableCell align="right">Total Packets</TableCell>
                    <TableCell align="right">Total Data</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(monitoringData.attack_statistics.attacks).map(([attackId, stats]: [string, any]) => {
                    const attackType = attackId.split('_')[0];
                    const successRate = stats.status === 'completed' ? 100 : 0;
                    
                    return (
                      <TableRow key={attackId}>
                        <TableCell>{attackType.replace('_', ' ').toUpperCase()}</TableCell>
                        <TableCell align="right">1</TableCell>
                        <TableCell align="right">{successRate}%</TableCell>
                        <TableCell align="right">{formatDuration(stats.duration || 0)}</TableCell>
                        <TableCell align="right">{stats.packets_sent?.toLocaleString() || 0}</TableCell>
                        <TableCell align="right">{formatBytes(stats.bytes_sent || 0)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Monitoring;
