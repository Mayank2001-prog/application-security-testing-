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
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Stop as StopIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material';
import { AttackStatus, SystemInfo } from '../types';

interface MonitoringProps {
  activeAttacks: AttackStatus[];
  systemInfo: SystemInfo | null;
}

const Monitoring: React.FC<MonitoringProps> = ({ activeAttacks, systemInfo }) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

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
            <IconButton size="small" onClick={() => setLastUpdate(new Date())}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* System Status */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                CPU Usage
              </Typography>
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

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Memory Usage
              </Typography>
              <Typography variant="h4" component="div" gutterBottom>
                {systemInfo?.memory_percent || 0}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={systemInfo?.memory_percent || 0}
                sx={{ height: 8, borderRadius: 4 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Active Attacks
              </Typography>
              <Typography variant="h4" component="div" gutterBottom>
                {runningAttacks.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Currently running
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Total Traffic
              </Typography>
              <Typography variant="h4" component="div" gutterBottom>
                {formatBytes(totalBytes)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {totalPackets.toLocaleString()} packets
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Active Attacks Table */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Active Attacks ({runningAttacks.length})
          </Typography>
          
          {runningAttacks.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No active attacks to monitor
              </Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Attack Type</TableCell>
                    <TableCell>Target</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Packets Sent</TableCell>
                    <TableCell>Data Sent</TableCell>
                    <TableCell>Rate</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {runningAttacks.map((attack) => (
                    <TableRow key={attack.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {attack.type.replace('_', ' ').toUpperCase()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {attack.target.host}:{attack.target.port}
                        </Typography>
                        {attack.target.path && (
                          <Typography variant="caption" color="text.secondary">
                            {attack.target.path}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={attack.status} 
                          color={getStatusColor(attack.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {attack.stats.duration ? formatDuration(attack.stats.duration) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {attack.stats.packets_sent?.toLocaleString() || 0}
                      </TableCell>
                      <TableCell>
                        {formatBytes(attack.stats.bytes_sent || 0)}
                      </TableCell>
                      <TableCell>
                        {attack.stats.packets_per_second 
                          ? `${attack.stats.packets_per_second.toFixed(1)} pkt/s`
                          : 'N/A'
                        }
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

      {/* Network Interfaces */}
      {systemInfo?.network_interfaces && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Network Interfaces
            </Typography>
            <Grid container spacing={2}>
              {Object.entries(systemInfo.network_interfaces).map(([interface_name, ip]) => (
                <Grid item xs={12} sm={6} md={4} key={interface_name}>
                  <Box sx={{ p: 2, border: '1px solid #333', borderRadius: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {interface_name}
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {ip}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Monitoring;
