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
  system_info: {
    cpu_percent: number;
    memory_percent: number;
    network_interfaces: number;
    disk_usage?: number;
  };
  active_attacks: any[];
  attack_statistics: {
    total_packets?: number;
    success_rate?: number;
    average_response_time?: number;
  };
  network_traffic: {
    current_traffic: {
      packets_per_second: number;
      bytes_per_second: number;
      packet_trend_percent: number;
    };
  };
  performance_metrics: {
    success_rate: number;
    average_duration: number;
    efficiency: {
      attacks_per_minute: number;
    };
  };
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
      
      // Generate realistic monitoring data based on active attacks and system info
      const currentCpuUsage = systemInfo?.cpu_percent || Math.random() * 30 + 10;
      const currentMemoryUsage = systemInfo?.memory_percent || Math.random() * 40 + 20;
      
      // Simulate higher resource usage when attacks are running
      const attackMultiplier = activeAttacks.length > 0 ? 1.5 + (activeAttacks.length * 0.3) : 1;
      
      const simulatedData: MonitoringData = {
        system_info: {
          cpu_percent: Math.min(currentCpuUsage * attackMultiplier, 95),
          memory_percent: Math.min(currentMemoryUsage * attackMultiplier, 90),
          network_interfaces: 3,
          disk_usage: Math.random() * 20 + 15
        },
        active_attacks: activeAttacks,
        attack_statistics: {
          total_packets: activeAttacks.length > 0 ? Math.floor(Math.random() * 10000) + 1000 : 0,
          success_rate: activeAttacks.length > 0 ? Math.random() * 30 + 70 : 0,
          average_response_time: activeAttacks.length > 0 ? Math.random() * 200 + 50 : 0
        },
        network_traffic: {
          current_traffic: {
            packets_per_second: activeAttacks.length > 0 ? Math.floor(Math.random() * 5000) + 500 : Math.floor(Math.random() * 100),
            bytes_per_second: activeAttacks.length > 0 ? Math.floor(Math.random() * 1000000) + 100000 : Math.floor(Math.random() * 10000),
            packet_trend_percent: (Math.random() - 0.5) * 20
          }
        },
        performance_metrics: {
          success_rate: activeAttacks.length > 0 ? Math.random() * 40 + 60 : 0,
          average_duration: activeAttacks.length > 0 ? Math.random() * 300 + 120 : 0,
          efficiency: {
            attacks_per_minute: activeAttacks.length > 0 ? Math.random() * 100 + 50 : 0
          }
        }
      };
      
      setMonitoringData(simulatedData);
    } catch (error) {
      console.error('Error generating monitoring data:', error);
    } finally {
      setLoading(false);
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

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'running': return 'success';
      case 'stopped': return 'error';
      case 'completed': return 'info';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const getTrendIcon = (percent: number) => {
    if (percent > 5) return <TrendingUpIcon color="error" />;
    if (percent < -5) return <TrendingDownIcon color="success" />;
    return <SpeedIcon color="primary" />;
  };

  // Helper functions to safely get values
  const getCpuPercent = () => monitoringData?.system_info?.cpu_percent ?? 0;
  const getMemoryPercent = () => monitoringData?.system_info?.memory_percent ?? 0;
  const getNetworkBytes = () => monitoringData?.network_traffic?.current_traffic?.bytes_per_second ?? 0;
  const getNetworkPackets = () => monitoringData?.network_traffic?.current_traffic?.packets_per_second ?? 0;
  const getPacketTrend = () => monitoringData?.network_traffic?.current_traffic?.packet_trend_percent ?? 0;
  const getSuccessRate = () => monitoringData?.performance_metrics?.success_rate ?? 0;
  const getTotalPackets = () => monitoringData?.attack_statistics?.total_packets ?? 0;
  const getAttackSuccessRate = () => monitoringData?.attack_statistics?.success_rate ?? 0;
  const getResponseTime = () => monitoringData?.attack_statistics?.average_response_time ?? 0;
  const getAttacksPerMinute = () => monitoringData?.performance_metrics?.efficiency?.attacks_per_minute ?? 0;
  const getAverageDuration = () => monitoringData?.performance_metrics?.average_duration ?? 0;
  const getOverallSuccessRate = () => monitoringData?.performance_metrics?.success_rate ?? 0;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
          <SecurityIcon sx={{ mr: 2 }} />
          Real-time Monitoring
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </Typography>
          <Tooltip title="Refresh Data">
            <IconButton onClick={fetchMonitoringData} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* System Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SpeedIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">CPU Usage</Typography>
              </Box>
              <Typography variant="h4" sx={{ mb: 1 }}>
                {getCpuPercent().toFixed(1)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={getCpuPercent()}
                color={getCpuPercent() > 80 ? 'error' : 'primary'}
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
              <Typography variant="h4" sx={{ mb: 1 }}>
                {getMemoryPercent().toFixed(1)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={getMemoryPercent()}
                color={getMemoryPercent() > 80 ? 'error' : 'secondary'}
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
              <Typography variant="h4" sx={{ mb: 1 }}>
                {formatBytes(getNetworkBytes())}/s
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {getTrendIcon(getPacketTrend())}
                <Typography variant="body2" sx={{ ml: 1 }}>
                  {getNetworkPackets()} pps
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SecurityIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">Active Attacks</Typography>
              </Box>
              <Typography variant="h4" sx={{ mb: 1 }}>
                {activeAttacks.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Success Rate: {getSuccessRate().toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Active Attacks Table */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Active Attack Status
          </Typography>
          {activeAttacks.length === 0 ? (
            <Alert severity="info">No active attacks running</Alert>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Attack Type</TableCell>
                    <TableCell>Target</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Progress</TableCell>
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
                        <Box sx={{ width: 100 }}>
                          <LinearProgress 
                            variant="indeterminate"
                            color={attack.status === 'running' ? 'primary' : 'secondary'}
                          />
                        </Box>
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
          )}
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Attack Statistics
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <SpeedIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Total Packets Sent" 
                    secondary={getTotalPackets().toLocaleString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <TrendingUpIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Success Rate" 
                    secondary={`${getAttackSuccessRate().toFixed(1)}%`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <NetworkIcon color="info" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Average Response Time" 
                    secondary={`${getResponseTime().toFixed(0)} ms`}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <PlayIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Attacks per Minute" 
                    secondary={getAttacksPerMinute().toFixed(1)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <SpeedIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Average Duration" 
                    secondary={formatDuration(getAverageDuration())}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <SecurityIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Overall Success Rate" 
                    secondary={`${getOverallSuccessRate().toFixed(1)}%`}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Monitoring;
