import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  Button,
  IconButton,
  CircularProgress,
  LinearProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent
} from '@mui/material';
import {
  Stop as StopIcon,
  Refresh as RefreshIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  BugReport as BugIcon,
  Visibility as ViewIcon,
  Speed as SpeedIcon,
  TrendingUp as TrendingUpIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { socketService } from '../services/socketService';
import { apiService } from '../services/apiService';

interface AttackMonitoringDashboardProps {
  onShowNotification: (message: string, severity: 'success' | 'error' | 'warning' | 'info') => void;
}

interface AttackDetails {
  id: string;
  type: string;
  target: {
    host: string;
    port: number;
    path?: string;
  };
  status: 'running' | 'completed' | 'failed' | 'stopped';
  startTime: string;
  endTime?: string;
  stats: {
    requests_sent?: number;
    packets_sent?: number;
    success_rate?: number;
    avg_response_time?: number;
    errors?: number;
    duration?: number;
  };
  results?: {
    vulnerabilities?: string[];
    weak_points?: string[];
    affected_pages?: string[];
    impact_level?: string;
    recommendations?: string[];
  };
  logs?: Array<{
    timestamp: string;
    level: string;
    message: string;
    details?: any;
  }>;
}

const AttackMonitoringDashboard: React.FC<AttackMonitoringDashboardProps> = ({ onShowNotification }) => {
  const [activeAttacks, setActiveAttacks] = useState<AttackDetails[]>([]);
  const [selectedAttack, setSelectedAttack] = useState<AttackDetails | null>(null);
  const [attackLogs, setAttackLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  const loadActiveAttacks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getActiveAttacks();
      if (response.success && response.data) {
        console.log('📊 Loaded active attacks:', response.data);
        setActiveAttacks(response.data);
      }
    } catch (error) {
      console.error('Error loading active attacks:', error);
      onShowNotification('Failed to load active attacks', 'error');
    } finally {
      setLoading(false);
    }
  }, [onShowNotification]);

  const loadAttackLogs = useCallback(async () => {
    try {
      const response = await apiService.getAttackLogs();
      if (response.success && response.data) {
        setAttackLogs(response.data);
      }
    } catch (error) {
      console.error('Failed to load attack logs:', error);
    }
  }, []);

  useEffect(() => {
    loadActiveAttacks();
    loadAttackLogs();
    
    // Set up real-time updates
    const handleAttackUpdate = (data: any) => {
      console.log('📊 Monitoring dashboard received attack update:', data);
      setActiveAttacks(prev => {
        const updated = [...prev];
        const index = updated.findIndex(attack => attack.id === data.id);
        
        if (index >= 0) {
          updated[index] = { ...updated[index], ...data };
        } else {
          updated.push(data);
        }
        
        return updated.filter(attack => attack && attack.id);
      });
    };

    const handleAttackComplete = (data: any) => {
      setActiveAttacks(prev => 
        prev.map(attack => 
          attack.id === data.id 
            ? { ...attack, status: 'completed', endTime: new Date().toISOString() }
            : attack
        )
      );
    };

    socketService.on('attack_update', handleAttackUpdate);
    socketService.on('attack_complete', handleAttackComplete);

    return () => {
      socketService.off('attack_update', handleAttackUpdate);
      socketService.off('attack_complete', handleAttackComplete);
    };
  }, [loadActiveAttacks, loadAttackLogs]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'primary';
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'stopped': return 'warning';
      default: return 'default';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact?.toLowerCase()) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const diff = end.getTime() - start.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const handleViewDetails = (attack: AttackDetails) => {
    setSelectedAttack(attack);
    setShowDetailsDialog(true);
  };

  const handleStopAttack = async (attackId: string) => {
    try {
      await apiService.stopAttack(attackId);
      onShowNotification('Attack stopped successfully', 'success');
      loadActiveAttacks();
    } catch (error) {
      onShowNotification('Failed to stop attack', 'error');
    }
  };

  const renderAttackSummary = (attack: AttackDetails) => (
    <Card key={attack.id} sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h6" component="div">
              {attack.type} Attack
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Target: {attack.target.host}:{attack.target.port}
              {attack.target.path && ` ${attack.target.path}`}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip
              label={attack.status.toUpperCase()}
              color={getStatusColor(attack.status)}
              size="small"
            />
            {attack.status === 'running' && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<StopIcon />}
                onClick={() => handleStopAttack(attack.id)}
              >
                Stop
              </Button>
            )}
            <Button
              size="small"
              variant="outlined"
              startIcon={<ViewIcon />}
              onClick={() => handleViewDetails(attack)}
            >
              Details
            </Button>
          </Box>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {attack.stats.requests_sent || attack.stats.packets_sent || 0}
              </Typography>
              <Typography variant="caption">
                {attack.stats.requests_sent !== undefined ? 'Requests' : 'Packets'} Sent
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {attack.stats.success_rate?.toFixed(1) || 0}%
              </Typography>
              <Typography variant="caption">Success Rate</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info.main">
                {attack.stats.avg_response_time?.toFixed(1) || 0}ms
              </Typography>
              <Typography variant="caption">Avg Response</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="secondary">
                {formatDuration(attack.startTime, attack.endTime)}
              </Typography>
              <Typography variant="caption">Duration</Typography>
            </Box>
          </Grid>
        </Grid>

        {attack.status === 'running' && (
          <LinearProgress sx={{ mt: 2 }} />
        )}

        {attack.results && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Attack Results:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {attack.results.vulnerabilities?.map((vuln, index) => (
                <Chip
                  key={index}
                  label={vuln}
                  color="error"
                  size="small"
                  icon={<BugIcon />}
                />
              ))}
              {attack.results.weak_points?.map((weak, index) => (
                <Chip
                  key={index}
                  label={weak}
                  color="warning"
                  size="small"
                  icon={<WarningIcon />}
                />
              ))}
              {attack.results.impact_level && (
                <Chip
                  label={`Impact: ${attack.results.impact_level}`}
                  color={getImpactColor(attack.results.impact_level)}
                  size="small"
                  icon={<SecurityIcon />}
                />
              )}
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderAttackDetails = (attack: AttackDetails) => (
    <Dialog
      open={showDetailsDialog}
      onClose={() => setShowDetailsDialog(false)}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Attack Details: {attack.type}
          </Typography>
          <IconButton onClick={() => setShowDetailsDialog(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Overview" />
          <Tab label="Results" />
          <Tab label="Logs" />
          <Tab label="Impact Analysis" />
        </Tabs>

        {tabValue === 0 && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Target Information</Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText primary="Host" secondary={attack.target.host} />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="Port" secondary={attack.target.port} />
                      </ListItem>
                      {attack.target.path && (
                        <ListItem>
                          <ListItemText primary="Path" secondary={attack.target.path} />
                        </ListItem>
                      )}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Attack Statistics</Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText 
                          primary="Requests/Packets Sent" 
                          secondary={attack.stats.requests_sent || attack.stats.packets_sent || 0} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Success Rate" 
                          secondary={`${attack.stats.success_rate?.toFixed(1) || 0}%`} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Average Response Time" 
                          secondary={`${attack.stats.avg_response_time?.toFixed(1) || 0}ms`} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Duration" 
                          secondary={formatDuration(attack.startTime, attack.endTime)} 
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {tabValue === 1 && attack.results && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Vulnerabilities Found</Typography>
                    <List dense>
                      {attack.results.vulnerabilities?.map((vuln, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <BugIcon color="error" />
                          </ListItemIcon>
                          <ListItemText primary={vuln} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Weak Points Identified</Typography>
                    <List dense>
                      {attack.results.weak_points?.map((weak, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <WarningIcon color="warning" />
                          </ListItemIcon>
                          <ListItemText primary={weak} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Affected Pages</Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {attack.results.affected_pages?.map((page, index) => (
                        <Chip key={index} label={page} color="info" size="small" />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {tabValue === 2 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Attack Logs</Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Level</TableCell>
                    <TableCell>Message</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {attackLogs
                    .filter(log => log.attack_id === attack.id)
                    .map((log, index) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip
                            label={log.level}
                            color={log.level === 'error' ? 'error' : log.level === 'warning' ? 'warning' : 'info'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{log.message}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {tabValue === 3 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Impact Analysis</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Security Impact</Typography>
                    <List dense>
                      <ListItem>
                        <ListItemIcon>
                          <SecurityIcon color="error" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Impact Level" 
                          secondary={attack.results?.impact_level || 'Not assessed'} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <BugIcon color="error" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Vulnerabilities" 
                          secondary={attack.results?.vulnerabilities?.length || 0} 
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Performance Impact</Typography>
                    <List dense>
                      <ListItem>
                        <ListItemIcon>
                          <SpeedIcon color="info" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Response Time" 
                          secondary={`${attack.stats.avg_response_time?.toFixed(1) || 0}ms`} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <TrendingUpIcon color="success" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Success Rate" 
                          secondary={`${attack.stats.success_rate?.toFixed(1) || 0}%`} 
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading attack monitoring...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Attack Monitoring Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadActiveAttacks}
        >
          Refresh
        </Button>
      </Box>

      {activeAttacks.length === 0 ? (
        <Alert severity="info">
          No active attacks found. Launch an attack to see monitoring data.
        </Alert>
      ) : (
        <Box>
          <Typography variant="h6" gutterBottom>
            Active Attacks ({activeAttacks.length})
          </Typography>
          {activeAttacks.map(renderAttackSummary)}
        </Box>
      )}

      {selectedAttack && renderAttackDetails(selectedAttack)}
    </Box>
  );
};

export default AttackMonitoringDashboard;
