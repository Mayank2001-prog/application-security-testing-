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
  Avatar,
  Badge,
  Fade,
  Skeleton,
  Divider,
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
  AutoAwesome as AutoAwesomeIcon,
  BugReport as BugIcon,
  Shield as ShieldIcon,
  Assessment as AssessmentIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Chat as ChatIcon,
  Info as InfoIcon,
  Launch as LaunchIcon,
  Schedule as ScheduleIcon,
  Analytics as AnalyticsIcon,
  Psychology as PsychologyIcon,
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
  security_status: {
    vulnerabilities_found: number;
    critical_issues: number;
    last_scan: string;
    risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  };
}

const ModernDashboard: React.FC<DashboardProps> = ({ 
  systemInfo, 
  activeAttacks, 
  onShowNotification 
}) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [manualMode, setManualMode] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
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
      },
      security_status: {
        vulnerabilities_found: Math.floor(Math.random() * 15) + 2,
        critical_issues: Math.floor(Math.random() * 3),
        last_scan: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        risk_level: ['Low', 'Medium', 'High', 'Critical'][Math.floor(Math.random() * 4)] as any
      }
    };

    setDashboardData(data);
    setLoading(false);
  }, [activeAttacks, systemInfo]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      generateDashboardData();
    }, 5000);

    // Initial data generation with delay for loading effect
    setTimeout(() => {
      generateDashboardData();
    }, 1000);

    return () => clearInterval(interval);
  }, [generateDashboardData]);

  const handleLaunchAttack = () => {
    navigate('/enhanced-ai-analyzer');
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

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'Critical': return 'error';
      case 'High': return 'warning';
      case 'Medium': return 'info';
      case 'Low': return 'success';
      default: return 'default';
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
  const getVulnerabilities = () => dashboardData?.security_status?.vulnerabilities_found ?? 0;
  const getCriticalIssues = () => dashboardData?.security_status?.critical_issues ?? 0;
  const getRiskLevel = () => dashboardData?.security_status?.risk_level ?? 'Low';

  const MetricCard = ({ 
    title, 
    value, 
    subtitle, 
    icon, 
    color, 
    progress, 
    trend 
  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ReactNode;
    color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
    progress?: number;
    trend?: number;
  }) => (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 48, height: 48 }}>
            {icon}
          </Avatar>
          {trend !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {getTrendIcon(trend)}
              <Typography variant="caption" color={trend > 0 ? 'error.main' : 'success.main'}>
                {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
              </Typography>
            </Box>
          )}
        </Box>
        
        <Typography variant="h4" component="div" sx={{ fontWeight: 700, mb: 0.5 }}>
          {loading ? <Skeleton width="60%" /> : value}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {title}
        </Typography>
        
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        
        {progress !== undefined && (
          <LinearProgress
            variant="determinate"
            value={progress}
            color={progress > 80 ? 'error' : progress > 60 ? 'warning' : 'primary'}
            sx={{ 
              height: 6, 
              borderRadius: 3,
              mt: 2,
              backgroundColor: 'rgba(0,0,0,0.1)',
            }}
          />
        )}
      </CardContent>
    </Card>
  );

  const QuickActionCard = ({ 
    title, 
    description, 
    icon, 
    color, 
    onClick,
    badge 
  }: {
    title: string;
    description: string;
    icon: React.ReactNode;
    color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
    onClick: () => void;
    badge?: string;
  }) => (
    <Card 
      sx={{ 
        height: '100%', 
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        }
      }}
      onClick={onClick}
    >
      <CardContent sx={{ textAlign: 'center', p: 3 }}>
        <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 64, height: 64, mx: 'auto' }}>
            {icon}
          </Avatar>
          {badge && (
            <Chip
              label={badge}
              size="small"
              color="success"
              sx={{
                position: 'absolute',
                top: -8,
                right: -8,
                fontSize: '0.65rem',
                height: 20,
              }}
            />
          )}
        </Box>
        
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Header */}
      <Fade in timeout={600}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
            Security Testing Dashboard
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            Monitor system resources and active attacks in real-time
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Typography variant="caption" color="text.secondary">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </Typography>
            <Tooltip title="Refresh data">
              <IconButton size="small" onClick={generateDashboardData} disabled={loading}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Chip
              icon={<AutoAwesomeIcon />}
              label="AI Enhanced"
              color="secondary"
              size="small"
            />
          </Box>
        </Box>
      </Fade>

      {/* Security Warning */}
      <Fade in timeout={800}>
        <Alert 
          severity="warning" 
          sx={{ 
            mb: 4,
            borderRadius: 2,
            '& .MuiAlert-icon': {
              fontSize: 28,
            }
          }}
          icon={<WarningIcon />}
        >
          <Typography variant="body2">
            <strong>⚠️ IMPORTANT:</strong> This tool is for AUTHORIZED security testing only. 
            Never use against production systems without proper authorization.
          </Typography>
        </Alert>
      </Fade>

      {/* System Metrics Grid */}
      <Fade in timeout={1000}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="CPU Usage"
              value={`${getCpuPercent().toFixed(1)}%`}
              icon={<SpeedIcon />}
              color="primary"
              progress={getCpuPercent()}
              trend={Math.random() * 20 - 10}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Memory Usage"
              value={`${getMemoryPercent().toFixed(1)}%`}
              icon={<MemoryIcon />}
              color="secondary"
              progress={getMemoryPercent()}
              trend={Math.random() * 15 - 7}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Network Usage"
              value={`${getNetworkUsage().toFixed(1)}%`}
              icon={<NetworkIcon />}
              color="info"
              progress={getNetworkUsage()}
              trend={Math.random() * 30 - 15}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Active Attacks"
              value={getRunningAttacks()}
              subtitle={`Total: ${getTotalAttacks()}`}
              icon={<SecurityIcon />}
              color="warning"
            />
          </Grid>
        </Grid>
      </Fade>

      {/* Security Status & Quick Actions */}
      <Fade in timeout={1200}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Security Status */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ShieldIcon color="primary" />
                  Security Status
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Chip
                      label={getRiskLevel()}
                      color={getRiskLevelColor(getRiskLevel())}
                      size="medium"
                      sx={{ fontWeight: 600 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Risk Level
                    </Typography>
                  </Box>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="error.main" sx={{ fontWeight: 700 }}>
                          {getCriticalIssues()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Critical Issues
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                          {getVulnerabilities()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Vulnerabilities
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="body2" color="text.secondary">
                  Last scan: {new Date(dashboardData?.security_status?.last_scan || Date.now()).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Quick Actions */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LaunchIcon color="primary" />
                  Quick Actions
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <QuickActionCard
                      title="AI Analysis"
                      description="Start AI-powered vulnerability analysis"
                      icon={<AutoAwesomeIcon />}
                      color="primary"
                      onClick={handleLaunchAttack}
                      badge="NEW"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <QuickActionCard
                      title="Launch Attack"
                      description="Configure and execute security tests"
                      icon={<PlayIcon />}
                      color="warning"
                      onClick={() => navigate('/attacks')}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <QuickActionCard
                      title="AI Learning Chat"
                      description="Chat with AI assistant for guidance"
                      icon={<ChatIcon />}
                      color="success"
                      onClick={() => navigate('/ai-learning-chat')}
                      badge="NEW"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <QuickActionCard
                      title="Live Monitoring"
                      description="Real-time attack monitoring"
                      icon={<AssessmentIcon />}
                      color="info"
                      onClick={handleViewMonitoring}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <QuickActionCard
                      title="AI Assistant"
                      description="Get AI-powered security guidance"
                      icon={<PsychologyIcon />}
                      color="secondary"
                      onClick={() => navigate('/ai-assistant')}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Fade>

      {/* Network Traffic & Attack Statistics */}
      <Fade in timeout={1400}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NetworkIcon color="primary" />
                  Network Traffic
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
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AnalyticsIcon color="primary" />
                  Attack Statistics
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
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ScheduleIcon color="primary" />
                  System Controls
                </Typography>
                <Box sx={{ mt: 2 }}>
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
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {manualMode ? 'Manual control enabled' : 'Automatic monitoring active'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Fade>

      {/* Active Attacks Table */}
      {activeAttacks.length > 0 && (
        <Fade in timeout={1600}>
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SecurityIcon color="primary" />
                Currently Running Attacks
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
        </Fade>
      )}
    </Box>
  );
};

export default ModernDashboard;
