import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Speed as SpeedIcon,
  Timer as TimerIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Visibility as ViewIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { AttackStatus } from '../types';

interface AttackMonitorProps {
  attacks: AttackStatus[];
  onStopAttack: (attackId: string) => void;
}

interface AttackStatsDialogProps {
  attack: AttackStatus | null;
  open: boolean;
  onClose: () => void;
}

function AttackStatsDialog({ attack, open, onClose }: AttackStatsDialogProps) {
  if (!attack) return null;

  const stats = attack.stats || {};
  const responses = stats.target_responses || [];
  const statusCodes = stats.status_codes || {};
  const responseTimes = stats.response_times || [];

  const avgResponseTime = responseTimes.length > 0 
    ? responseTimes.reduce((a: number, b: number) => a + b, 0) / responseTimes.length 
    : 0;

  const minResponseTime = responseTimes.length > 0 ? Math.min(...responseTimes) : 0;
  const maxResponseTime = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            Attack Details: {attack.type.toUpperCase()} - {attack.id}
          </Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          {/* Basic Stats */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <SpeedIcon sx={{ mr: 1 }} />
                  Performance Metrics
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Requests Sent"
                      secondary={stats.requests_sent?.toLocaleString() || '0'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Successful Requests"
                      secondary={`${stats.successful_requests || 0} (${stats.success_rate?.toFixed(1) || 0}%)`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Failed Requests"
                      secondary={stats.failed_requests || '0'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Requests/Second"
                      secondary={stats.requests_per_second?.toFixed(2) || '0'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Data Sent"
                      secondary={`${((stats.bytes_sent || 0) / 1024 / 1024).toFixed(2)} MB`}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Response Time Stats */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <TimerIcon sx={{ mr: 1 }} />
                  Response Time Analysis
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Average Response Time"
                      secondary={`${avgResponseTime.toFixed(2)} ms`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Min Response Time"
                      secondary={`${minResponseTime.toFixed(2)} ms`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Max Response Time"
                      secondary={`${maxResponseTime.toFixed(2)} ms`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Total Responses"
                      secondary={responseTimes.length.toLocaleString()}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Status Codes */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  HTTP Status Codes Distribution
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
                  {Object.entries(statusCodes).map(([code, count]) => (
                    <Chip
                      key={code}
                      label={`${code}: ${count}`}
                      color={
                        code.startsWith('2') ? 'success' :
                        code.startsWith('3') ? 'info' :
                        code.startsWith('4') ? 'warning' : 'error'
                      }
                      variant="outlined"
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Responses */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Target Responses (Last {Math.min(responses.length, 10)})
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Status</TableCell>
                        <TableCell>Response Time</TableCell>
                        <TableCell>Content Length</TableCell>
                        <TableCell>Server</TableCell>
                        <TableCell>Timestamp</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {responses.slice(-10).reverse().map((response: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Chip
                              label={response.status}
                              color={
                                response.status < 300 ? 'success' :
                                response.status < 400 ? 'info' : 'error'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{response.response_time?.toFixed(2) || 'N/A'} ms</TableCell>
                          <TableCell>{response.content_length || 'N/A'}</TableCell>
                          <TableCell>{response.server || 'N/A'}</TableCell>
                          <TableCell>
                            {new Date(response.timestamp * 1000).toLocaleTimeString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Errors */}
          {stats.errors && stats.errors.length > 0 && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="error">
                    <ErrorIcon sx={{ mr: 1 }} />
                    Recent Errors (Last 10)
                  </Typography>
                  <List dense>
                    {stats.errors.slice(-10).reverse().map((error, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <ErrorIcon color="error" />
                        </ListItemIcon>
                        <ListItemText
                          primary={error}
                          secondary={`Error ${stats.errors.length - index}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function AttackMonitor({ attacks, onStopAttack }: AttackMonitorProps) {
  const [selectedAttack, setSelectedAttack] = useState<AttackStatus | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Filter out undefined/null attacks
  const validAttacks = attacks.filter(attack => attack && attack.id);

  const handleViewDetails = (attack: AttackStatus) => {
    setSelectedAttack(attack);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedAttack(null);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'primary';
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'stopped': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <TrendingUpIcon />;
      case 'completed': return <SuccessIcon />;
      case 'failed': return <ErrorIcon />;
      case 'stopped': return <TrendingDownIcon />;
      default: return <InfoIcon />;
    }
  };

  if (validAttacks.length === 0) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        No active attacks to monitor. Start an attack to see real-time statistics.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        🔴 Live Attack Monitoring
      </Typography>
      
      <Grid container spacing={3}>
        {validAttacks.map((attack) => {
          const stats = attack.stats || {};
          const duration = stats.duration || 0;
          const successRate = stats.success_rate || 0;
          
          return (
            <Grid item xs={12} md={6} lg={4} key={attack.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="div">
                      {attack.type.toUpperCase()}
                    </Typography>
                    <Box display="flex" gap={1}>
                      <Tooltip title="View Details">
                        <IconButton 
                          size="small" 
                          onClick={() => handleViewDetails(attack)}
                          color="primary"
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      {attack.status === 'running' && (
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => onStopAttack(attack.id)}
                        >
                          Stop
                        </Button>
                      )}
                    </Box>
                  </Box>

                  <Box display="flex" alignItems="center" mb={2}>
                    {getStatusIcon(attack.status)}
                    <Chip
                      label={attack.status.toUpperCase()}
                      color={getStatusColor(attack.status) as any}
                      size="small"
                      sx={{ ml: 1 }}
                    />
                  </Box>

                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Target: {attack.target.host}:{attack.target.port}
                  </Typography>

                  <Box mt={2}>
                    <Typography variant="body2" gutterBottom>
                      Duration: {formatDuration(duration)}
                    </Typography>
                    
                    {attack.status === 'running' && (
                      <LinearProgress 
                        variant={stats.attack_progress ? "determinate" : "indeterminate"}
                        value={stats.attack_progress || 0}
                        sx={{ mb: 1 }}
                      />
                    )}

                    <Grid container spacing={1} mt={1}>
                      <Grid item xs={6}>
                        <Typography variant="caption" display="block">
                          Requests: {stats.requests_sent?.toLocaleString() || '0'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" display="block">
                          Success: {successRate.toFixed(1)}%
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" display="block">
                          RPS: {stats.requests_per_second?.toFixed(1) || '0'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" display="block">
                          Errors: {stats.failed_requests || '0'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <AttackStatsDialog
        attack={selectedAttack}
        open={dialogOpen}
        onClose={handleCloseDialog}
      />
    </Box>
  );
}
