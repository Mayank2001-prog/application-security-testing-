import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  Divider,
  FormControlLabel,
  Switch,
  LinearProgress,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Stepper,
  Step,
  StepLabel,
  Avatar,
  IconButton,
  Tooltip,
  Badge,
  Fade,
  Skeleton,
  AlertTitle,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Security as SecurityIcon,
  ExpandMore as ExpandMoreIcon,
  BugReport as BugIcon,
  Lock as AuthIcon,
  Monitor as MonitorIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  Assessment as AssessmentIcon,
  AutoAwesome as AutoAwesomeIcon,
  Speed as SpeedIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Timeline as TimelineIcon,
  Psychology as PsychologyIcon,
  Shield as ShieldIcon,
  Code as CodeIcon,
  Web as WebIcon,
  DataObject as DataIcon,
  Visibility as VisibilityIcon,
  Settings as SettingsIcon,
  Launch as LaunchIcon,
} from '@mui/icons-material';
import AttackMonitor from './AttackMonitor';
import AttackReportGenerator from './AttackReportGenerator';
import AttackAnalysis from './AttackAnalysis';
import { AttackType, AttackFormData, AttackTarget, AttackResults } from '../types';
import { apiService } from '../services/apiService';
import { socketService } from '../services/socketService';

interface AttackPanelProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onAttackUpdate: (data: any) => void;
}

const attackSteps = [
  'Select Attack Type',
  'Configure Target',
  'Set Parameters',
  'Launch Attack',
  'Monitor Results'
];

const OptimizedAttackPanel: React.FC<AttackPanelProps> = ({ onShowNotification, onAttackUpdate }) => {
  const [attackTypes, setAttackTypes] = useState<AttackType[]>([]);
  const [selectedAttackType, setSelectedAttackType] = useState<string>('');
  const [target, setTarget] = useState<AttackTarget>({
    host: '',
    port: 80,
    path: '/',
    use_ssl: false,
  });
  const [params, setParams] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [activeAttacks, setActiveAttacks] = useState<any[]>([]);
  const [manualMode, setManualMode] = useState(false);
  const [attackStatus, setAttackStatus] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [socketConnected, setSocketConnected] = useState(false);
  const [attackResults, setAttackResults] = useState<AttackResults | null>(null);
  const [showReportGenerator, setShowReportGenerator] = useState(false);
  const [selectedReportAttack, setSelectedReportAttack] = useState<string | null>(null);
  const [showAttackAnalysis, setShowAttackAnalysis] = useState(false);
  const [selectedAnalysisAttack, setSelectedAnalysisAttack] = useState<any>(null);

  // Socket event handlers
  useEffect(() => {
    const handleAttackUpdate = (data: any) => {
      setActiveAttacks(prev => {
        if (!data || !data.id) return prev;
        
        const updated = [...prev];
        const index = updated.findIndex(attack => attack && attack.id === data.id);
        
        if (index >= 0) {
          if (data.stats) {
            updated[index] = { 
              ...updated[index], 
              ...data,
              stats: { ...updated[index].stats, ...data.stats }
            };
          } else {
            updated[index] = { ...data };
          }
        } else {
          updated.push(data);
        }
        
        return updated.filter(attack => attack && attack.id);
      });
      
      if (data.id === attackStatus?.id) {
        setAttackStatus((prev: any) => {
          if (prev) {
            return { 
              ...prev, 
              ...data,
              stats: data.stats ? { ...prev.stats, ...data.stats } : prev.stats
            };
          }
          return data;
        });
      }
    };

    socketService.on('attack_update', handleAttackUpdate);
    
    return () => {
      socketService.off('attack_update', handleAttackUpdate);
    };
  }, [attackStatus?.id]);

  const loadAttackTypes = useCallback(async () => {
    try {
      const response = await apiService.getAttackTypes();
      if (response.success && response.data) {
        const normalizedAttackTypes = response.data.map(type => ({
          ...type,
          parameters: Array.isArray(type.parameters) ? type.parameters : [],
          id: type.id || '',
          name: type.name || 'Unknown Attack',
          description: type.description || 'No description available',
        }));
        
        setAttackTypes(normalizedAttackTypes);
      } else {
        onShowNotification('Failed to load attack types', 'error');
      }
    } catch (error) {
      console.error('Error loading attack types:', error);
      onShowNotification('Error connecting to server', 'error');
      
      setAttackTypes([
        {
          id: 'http_flood',
          name: 'HTTP Flood Attack',
          description: 'High-volume HTTP request flood',
          parameters: [
            { name: 'threads', type: 'int', default: 10, min: 1, max: 100, description: 'Number of threads' },
            { name: 'duration', type: 'int', default: 60, min: 1, max: 3600, description: 'Duration in seconds' },
          ]
        }
      ]);
    }
  }, [onShowNotification]);

  useEffect(() => {
    loadAttackTypes();

    // Socket connection managed by App.tsx - just set up listeners

    socketService.on('attack_update', (data) => {
      setAttackStatus(data);
      onAttackUpdate(data);
      
      if (data && data.id) {
        setActiveAttacks(prev => {
          const existingIndex = prev.findIndex(a => a && a.id === data.id);
          
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = { ...updated[existingIndex], ...data };
            return updated.filter(Boolean);
          } else {
            return [...prev, data].filter(Boolean);
          }
        });
      }
      
      if (data.results) {
        setAttackResults(data.results);
      }
    });

    socketService.on('connect', () => {
      setSocketConnected(true);
    });

    socketService.on('disconnected', () => {
      setSocketConnected(false);
    });

    socketService.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setSocketConnected(false);
    });

    return () => {
      // Socket connection managed by App.tsx - just remove listeners
      socketService.off('attack_update');
      socketService.off('connect');
      socketService.off('disconnected');
      socketService.off('connect_error');
    };
  }, [loadAttackTypes, onAttackUpdate]);

  const handleParamChange = (name: string, value: any) => {
    setParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStartAttack = async () => {
    if (!selectedAttackType || !target.host) {
      onShowNotification('Please select attack type and target', 'warning');
      return;
    }

    setLoading(true);
    setCurrentStep(4);
    
    try {
      const formData: AttackFormData = {
        attack_type: selectedAttackType,
        target,
        params
      };

      const result = await apiService.startAttack(formData);
      if (result.success) {
        onShowNotification('Attack started successfully', 'success');
      } else {
        onShowNotification(`Failed to start attack: ${result.error}`, 'error');
      }
    } catch (error) {
      onShowNotification('Failed to start attack', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStopAttack = async (attackId: string) => {
    try {
      const result = await apiService.stopAttack(attackId);
      if (result.success) {
        onShowNotification(`Attack ${attackId} stopped successfully`, 'info');
        
        setActiveAttacks(prev => 
          prev.map(attack => 
            attack.id === attackId 
              ? { ...attack, status: 'stopped' }
              : attack
          )
        );
      } else {
        onShowNotification(`Failed to stop attack: ${result.error}`, 'error');
      }
    } catch (error) {
      onShowNotification('Failed to stop attack', 'error');
    }
  };

  const handleGenerateReport = (attackId: string) => {
    setSelectedReportAttack(attackId);
    setShowReportGenerator(true);
  };

  const handleAnalyzeAttack = (attackData: any) => {
    setSelectedAnalysisAttack(attackData);
    setShowAttackAnalysis(true);
  };

  const renderParameterInput = (param: any) => {
    switch (param.type) {
      case 'int':
        return (
          <TextField
            fullWidth
            type="number"
            label={param.description}
            value={params[param.name] || param.default}
            onChange={(e) => handleParamChange(param.name, parseInt(e.target.value))}
            inputProps={{
              min: param.min,
              max: param.max,
            }}
            helperText={param.min && param.max ? `Range: ${param.min} - ${param.max}` : ''}
          />
        );
      
      case 'float':
        return (
          <TextField
            fullWidth
            type="number"
            label={param.description}
            value={params[param.name] || param.default}
            onChange={(e) => handleParamChange(param.name, parseFloat(e.target.value))}
            inputProps={{
              min: param.min,
              max: param.max,
              step: 0.1,
            }}
            helperText={param.min && param.max ? `Range: ${param.min} - ${param.max}` : ''}
          />
        );
      
      case 'bool':
      case 'boolean':
        return (
          <FormControlLabel
            control={
              <Switch
                checked={params[param.name] ?? param.default}
                onChange={(e) => handleParamChange(param.name, e.target.checked)}
              />
            }
            label={param.description}
          />
        );
      
      case 'select':
        return (
          <FormControl fullWidth>
            <InputLabel>{param.description}</InputLabel>
            <Select
              value={params[param.name] || param.default}
              label={param.description}
              onChange={(e) => handleParamChange(param.name, e.target.value)}
            >
              {param.options?.map((option: string | {value: string, label: string}) => {
                const optionValue = typeof option === 'string' ? option : option.value;
                const optionLabel = typeof option === 'string' ? option : option.label;
                return (
                  <MenuItem key={optionValue} value={optionValue}>
                    {optionLabel}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        );
      
      case 'text':
      case 'string':
        return (
          <TextField
            fullWidth
            multiline={param.name.includes('payload') || param.name.includes('list') || param.name.includes('custom')}
            rows={param.name.includes('payload') || param.name.includes('list') || param.name.includes('custom') ? 4 : 1}
            label={param.description}
            value={params[param.name] || param.default}
            onChange={(e) => handleParamChange(param.name, e.target.value)}
            placeholder={param.default === '' ? 'Enter value...' : param.default}
            helperText={
              param.name.includes('payload') 
                ? 'Custom payloads (one per line, base64 encoded for complex payloads)'
                : param.name.includes('list')
                ? 'Comma-separated values'
                : ''
            }
          />
        );

      default:
        return (
          <TextField
            fullWidth
            label={param.name}
            value={params[param.name] || param.default || ''}
            onChange={(e) => setParams(prev => ({ ...prev, [param.name]: e.target.value }))}
            helperText={param.description}
            variant="outlined"
          />
        );
    }
  };

  const getAttackCategoryIcon = (type: string) => {
    if (type.includes('xss') || type.includes('sqli') || type.includes('sql')) {
      return <BugIcon />;
    } else if (type.includes('brute') || type.includes('auth') || type.includes('credential')) {
      return <AuthIcon />;
    } else if (type.includes('flood') || type.includes('syn') || type.includes('udp')) {
      return <SecurityIcon />;
    }
    return <SecurityIcon />;
  };

  const getAttackCategoryColor = (type: string) => {
    if (type.includes('xss') || type.includes('sqli') || type.includes('sql')) {
      return 'error';
    } else if (type.includes('brute') || type.includes('auth') || type.includes('credential')) {
      return 'warning';
    } else if (type.includes('flood') || type.includes('syn') || type.includes('udp')) {
      return 'info';
    }
    return 'default';
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const renderVulnerabilityResults = () => {
    if (!attackResults) return null;

    const { xss_vulnerabilities, sql_injections } = attackResults;
    
    if (!xss_vulnerabilities?.length && !sql_injections?.length) return null;

    return (
      <Fade in timeout={600}>
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="error" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <WarningIcon />
              Security Vulnerabilities Discovered
            </Typography>
            
            {xss_vulnerabilities && xss_vulnerabilities.length > 0 && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1">
                    Cross-Site Scripting (XSS) - {xss_vulnerabilities.length} vulnerabilities
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <TableContainer component={Paper}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Type</TableCell>
                          <TableCell>Parameter</TableCell>
                          <TableCell>Method</TableCell>
                          <TableCell>Severity</TableCell>
                          <TableCell>Context</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {xss_vulnerabilities.map((vuln, index) => (
                          <TableRow key={index}>
                            <TableCell>{vuln.type}</TableCell>
                            <TableCell>{vuln.parameter}</TableCell>
                            <TableCell>{vuln.method}</TableCell>
                            <TableCell>
                              <Chip 
                                label={vuln.severity} 
                                color={vuln.severity === 'High' ? 'error' : vuln.severity === 'Medium' ? 'warning' : 'info'}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>{vuln.context || 'Unknown'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </AccordionDetails>
              </Accordion>
            )}

            {sql_injections && sql_injections.length > 0 && (
              <Accordion sx={{ mt: 2 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1">
                    SQL Injection - {sql_injections.length} vulnerabilities
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <TableContainer component={Paper}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Type</TableCell>
                          <TableCell>Parameter</TableCell>
                          <TableCell>Method</TableCell>
                          <TableCell>Severity</TableCell>
                          <TableCell>Database</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {sql_injections.map((vuln, index) => (
                          <TableRow key={index}>
                            <TableCell>{vuln.type}</TableCell>
                            <TableCell>{vuln.parameter}</TableCell>
                            <TableCell>{vuln.method}</TableCell>
                            <TableCell>
                              <Chip 
                                label={vuln.severity} 
                                color={vuln.severity === 'Critical' ? 'error' : vuln.severity === 'High' ? 'warning' : 'info'}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>{attackResults.database_type || 'Unknown'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </AccordionDetails>
              </Accordion>
            )}
          </CardContent>
        </Card>
      </Fade>
    );
  };

  return (
    <Box>
      {/* Header */}
      <Fade in timeout={600}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2, fontWeight: 700 }}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
              <SecurityIcon />
            </Avatar>
            Security Testing Panel
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Comprehensive security testing suite for DoS/DDoS, Web Application, and Authentication testing
          </Typography>
        </Box>
      </Fade>

      {/* Progress Stepper */}
      <Fade in timeout={800}>
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TimelineIcon color="primary" />
              Attack Configuration Progress
            </Typography>
            <Stepper activeStep={currentStep} alternativeLabel>
              {attackSteps.map((label, index) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      </Fade>

      {/* Warning */}
      <Fade in timeout={1000}>
        <Alert severity="warning" sx={{ mb: 3 }} icon={<WarningIcon />}>
          <AlertTitle>Authorization Required</AlertTitle>
          <Typography variant="body2">
            This tool is for AUTHORIZED security testing only. 
            Ensure you have permission to test the target system. Misuse may be illegal.
          </Typography>
        </Alert>
      </Fade>

      {/* Connection Status */}
      <Fade in timeout={1200}>
        <Box sx={{ mb: 3 }}>
          {socketConnected ? (
            <Alert severity="success" icon={<CheckCircleIcon />}>
              ✅ Real-time monitoring connected
            </Alert>
          ) : (
            <Alert severity="warning" icon={<WarningIcon />}>
              ⚠️ Real-time monitoring disconnected
            </Alert>
          )}
        </Box>
      </Fade>

      {/* Main Tabs */}
      <Fade in timeout={1400}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab 
              label="Attack Configuration" 
              icon={<SecurityIcon />} 
              iconPosition="start"
            />
            <Tab 
              label="Live Monitoring" 
              icon={<MonitorIcon />} 
              iconPosition="start"
            />
          </Tabs>
        </Box>
      </Fade>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Fade in timeout={1600}>
          <Grid container spacing={3}>
            {/* Attack Configuration */}
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SettingsIcon color="primary" />
                    Attack Configuration
                  </Typography>

                  {/* Manual Mode Toggle */}
                  <Card variant="outlined" sx={{ mb: 3, p: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={manualMode}
                          onChange={(e) => {
                            setManualMode(e.target.checked);
                            setCurrentStep(2);
                          }}
                          color="primary"
                        />
                      }
                      label="Advanced Parameter Control"
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {manualMode 
                        ? '⚙️ Advanced mode: Full control over attack intensity, duration, and timing'
                        : '🚀 Simple mode: Uses optimized default parameters'
                      }
                    </Typography>
                  </Card>

                  {/* Attack Type Selection */}
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Attack Type</InputLabel>
                    <Select
                      value={selectedAttackType}
                      label="Attack Type"
                      onChange={(e) => {
                        setSelectedAttackType(e.target.value);
                        setCurrentStep(1);
                      }}
                    >
                      {attackTypes.map((attack) => (
                        <MenuItem key={attack.id} value={attack.id}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                            <Avatar sx={{ bgcolor: `${getAttackCategoryColor(attack.id)}.main`, width: 32, height: 32 }}>
                              {getAttackCategoryIcon(attack.id)}
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body1">{attack.name}</Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                {attack.description}
                              </Typography>
                            </Box>
                            <Chip 
                              label={attack.category || 'DoS/DDoS'} 
                              size="small" 
                              color={getAttackCategoryColor(attack.id)}
                            />
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Target Configuration */}
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <WebIcon color="primary" />
                    Target Configuration
                  </Typography>
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Target Host"
                        value={target.host}
                        onChange={(e) => {
                          setTarget(prev => ({ ...prev, host: e.target.value }));
                          setCurrentStep(2);
                        }}
                        placeholder="example.com or 192.168.1.1"
                      />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Port"
                        value={target.port}
                        onChange={(e) => setTarget(prev => ({ ...prev, port: parseInt(e.target.value) }))}
                      />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={target.use_ssl}
                            onChange={(e) => setTarget(prev => ({ ...prev, use_ssl: e.target.checked }))}
                          />
                        }
                        label="HTTPS/SSL"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Path (for web attacks)"
                        value={target.path}
                        onChange={(e) => setTarget(prev => ({ ...prev, path: e.target.value }))}
                        placeholder="/login or /search"
                      />
                    </Grid>
                  </Grid>

                  {/* Attack Parameters */}
                  {selectedAttackType && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CodeIcon color="primary" />
                        Attack Parameters
                      </Typography>
                      <Grid container spacing={2}>
                        {(() => {
                          const selectedType = attackTypes.find(t => t.id === selectedAttackType);
                          
                          if (manualMode) {
                            const manualParams = [
                              {
                                name: 'attack_intensity',
                                type: 'select',
                                options: ['low', 'medium', 'high', 'extreme'],
                                default: 'medium',
                                description: 'Overall attack intensity level'
                              },
                              {
                                name: 'duration',
                                type: 'int',
                                default: 60,
                                min: 10,
                                max: 3600,
                                description: 'Attack duration in seconds'
                              },
                              {
                                name: 'request_count',
                                type: 'int',
                                default: 1000,
                                min: 100,
                                max: 50000,
                                description: 'Total number of requests/packets to send'
                              },
                              {
                                name: 'concurrent_requests',
                                type: 'int',
                                default: 50,
                                min: 10,
                                max: 500,
                                description: 'Number of concurrent connections'
                              },
                              {
                                name: 'request_delay',
                                type: 'float',
                                default: 0.01,
                                min: 0.001,
                                max: 5.0,
                                description: 'Delay between requests in seconds'
                              },
                              {
                                name: 'http_method',
                                type: 'select',
                                options: ['GET', 'POST', 'HEAD', 'PUT', 'DELETE'],
                                default: 'GET',
                                description: 'HTTP method to use for requests'
                              },
                              {
                                name: 'payload_size',
                                type: 'int',
                                default: 1024,
                                min: 100,
                                max: 10000,
                                description: 'Size of POST payload in bytes'
                              },
                              {
                                name: 'user_agent_rotation',
                                type: 'boolean',
                                default: true,
                                description: 'Rotate user agents for stealth'
                              },
                              {
                                name: 'follow_redirects',
                                type: 'boolean',
                                default: false,
                                description: 'Follow HTTP redirects'
                              },
                              {
                                name: 'custom_headers',
                                type: 'text',
                                default: '',
                                description: 'Custom HTTP headers (JSON format)'
                              }
                            ];

                            return manualParams.map((param) => (
                              <Grid item xs={12} sm={6} key={param.name}>
                                {renderParameterInput(param)}
                              </Grid>
                            ));
                          }

                          if (!selectedType || !selectedType.parameters) {
                            return (
                              <Grid item xs={12}>
                                <Alert severity="info">
                                  <Typography variant="body2">
                                    <strong>Using Default Parameters</strong><br />
                                    Enable "Advanced Parameter Control" above to customize all attack settings.
                                  </Typography>
                                </Alert>
                              </Grid>
                            );
                          }

                          const parameters = Array.isArray(selectedType.parameters) 
                            ? selectedType.parameters 
                            : [];

                          return parameters
                            .filter(param => param && !param.name?.includes('advanced') && !param.name?.includes('debug'))
                            .map((param) => {
                              if (!param.name) return null;
                              
                              return (
                                <Grid item xs={12} sm={6} key={param.name}>
                                  {renderParameterInput(param)}
                                </Grid>
                              );
                            })
                            .filter(Boolean);
                        })()}
                      </Grid>
                    </>
                  )}

                  {/* Launch Button */}
                  <Box sx={{ mt: 4, textAlign: 'center' }}>
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      startIcon={loading ? <CircularProgress size={20} /> : <LaunchIcon />}
                      onClick={handleStartAttack}
                      disabled={loading || !selectedAttackType || !target.host}
                      sx={{ minWidth: 200, height: 48 }}
                    >
                      {loading ? 'Starting Test...' : 'Launch Security Test'}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Attack Information & Status */}
            <Grid item xs={12} lg={4}>
              {/* Attack Information */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InfoIcon color="primary" />
                    Test Information
                  </Typography>
                  
                  {selectedAttackType ? (
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        <strong>Type:</strong> {attackTypes.find(t => t.id === selectedAttackType)?.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        <strong>Description:</strong> {attackTypes.find(t => t.id === selectedAttackType)?.description}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        <strong>Target:</strong> {target.host}:{target.port}
                      </Typography>
                      {target.path && (
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          <strong>Path:</strong> {target.path}
                        </Typography>
                      )}
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        <strong>Protocol:</strong> {target.use_ssl ? 'HTTPS' : 'HTTP'}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Select an attack type to view information
                    </Typography>
                  )}
                </CardContent>
              </Card>

              {/* Attack Status */}
              {(attackStatus || activeAttacks.length > 0) && (
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AssessmentIcon color="primary" />
                        Attack Status
                      </Typography>
                      {attackStatus && attackStatus.status === 'running' && (
                        <Button
                          variant="contained"
                          color="error"
                          size="small"
                          onClick={() => handleStopAttack(attackStatus.id)}
                          startIcon={<StopIcon />}
                        >
                          Stop
                        </Button>
                      )}
                    </Box>
                    
                    {attackStatus ? (
                      <Box>
                        <Chip 
                          label={attackStatus.status.toUpperCase()}
                          color={attackStatus.status === 'running' ? 'success' : 
                                 attackStatus.status === 'completed' ? 'info' : 
                                 attackStatus.status === 'failed' ? 'error' : 'default'}
                          sx={{ mb: 2 }}
                        />
                        
                        {attackStatus.stats && (
                          <Grid container spacing={2}>
                            <Grid item xs={6}>
                              <Box sx={{ textAlign: 'center', p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                <Typography variant="h6" color="primary">
                                  {(attackStatus.stats?.requests_sent || attackStatus.stats?.packets_sent || 0).toLocaleString()}
                                </Typography>
                                <Typography variant="caption">
                                  {attackStatus.stats?.requests_sent !== undefined ? 'Requests' : 'Packets'} Sent
                                </Typography>
                              </Box>
                            </Grid>
                            
                            <Grid item xs={6}>
                              <Box sx={{ textAlign: 'center', p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                <Typography variant="h6" color="success.main">
                                  {attackStatus.stats.success_rate !== undefined 
                                    ? (attackStatus.stats.success_rate * 100).toFixed(1) 
                                    : '0.0'}%
                                </Typography>
                                <Typography variant="caption">Success Rate</Typography>
                              </Box>
                            </Grid>
                            
                            <Grid item xs={6}>
                              <Box sx={{ textAlign: 'center', p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                <Typography variant="h6" color="warning.main">
                                  {(attackStatus.stats.requests_per_second || 0).toFixed(1)}
                                </Typography>
                                <Typography variant="caption">Req/sec</Typography>
                              </Box>
                            </Grid>
                            
                            <Grid item xs={6}>
                              <Box sx={{ textAlign: 'center', p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                <Typography variant="h6" color="info.main">
                                  {attackStatus.stats.bytes_sent ? formatBytes(attackStatus.stats.bytes_sent) : '0 B'}
                                </Typography>
                                <Typography variant="caption">Data Sent</Typography>
                              </Box>
                            </Grid>
                            
                            <Grid item xs={12}>
                              <Typography variant="body2" color="text.secondary">
                                <strong>⏱️ Duration:</strong> {Math.round(attackStatus.stats.duration || 0)}s
                              </Typography>
                            </Grid>
                            
                            <Grid item xs={12}>
                              <Typography variant="body2" color="text.secondary">
                                <strong>⚙️ Configuration:</strong> {manualMode ? '🔧 Advanced Parameters' : '⚡ Default Parameters'}
                              </Typography>
                            </Grid>
                          </Grid>
                        )}
                        
                        {attackStatus.status === 'running' && (
                          <LinearProgress sx={{ mt: 2 }} />
                        )}
                        
                        {attackStatus && (attackStatus.status === 'completed' || attackStatus.status === 'stopped') && (
                          <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Button
                              variant="outlined"
                              startIcon={<DownloadIcon />}
                              onClick={() => handleGenerateReport(attackStatus.id)}
                              size="small"
                            >
                              Generate Report
                            </Button>
                            <Button
                              variant="outlined"
                              startIcon={<PdfIcon />}
                              onClick={() => handleGenerateReport(attackStatus.id)}
                              size="small"
                            >
                              Download PDF
                            </Button>
                            <Button
                              variant="contained"
                              startIcon={<AssessmentIcon />}
                              onClick={() => handleAnalyzeAttack(attackStatus)}
                              size="small"
                              color="primary"
                            >
                              Analyze Attack
                            </Button>
                          </Box>
                        )}
                      </Box>
                    ) : (
                      <Alert severity="info">
                        <Typography variant="body2">
                          <strong>Multiple Attacks Running</strong><br/>
                          Check "Live Monitoring" tab for detailed statistics
                        </Typography>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )}
            </Grid>

            {/* Vulnerability Results */}
            {renderVulnerabilityResults()}
          </Grid>
        </Fade>
      )}

      {/* Attack Execution Dashboard - Shows during active attacks */}
      {(activeAttacks.length > 0 || (attackStatus && attackStatus.status === 'running')) && (
        <Fade in timeout={300}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <PlayIcon color="success" />
              Attack Execution Dashboard
            </Typography>

            <Grid container spacing={3}>
              {/* Real-time Metrics Cards */}
              <Grid item xs={12} md={3}>
                <Card sx={{ background: 'linear-gradient(135deg, #4caf50, #2e7d32)' }}>
                  <CardContent sx={{ textAlign: 'center', color: 'white' }}>
                    <Typography variant="h3" component="div">
                      {activeAttacks.length > 0
                        ? activeAttacks.reduce((sum, attack) => sum + (attack.metrics?.requests_sent || 0), 0)
                        : (attackStatus?.stats?.requests_sent || attackStatus?.stats?.packets_sent || 0)
                      }
                    </Typography>
                    <Typography variant="body2">
                      {activeAttacks.length > 0 ? 'Total Requests Sent' : 'Requests/Packets Sent'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card sx={{ background: 'linear-gradient(135deg, #2196f3, #1976d2)' }}>
                  <CardContent sx={{ textAlign: 'center', color: 'white' }}>
                    <Typography variant="h3" component="div">
                      {activeAttacks.length > 0
                        ? (activeAttacks.length > 0
                            ? Math.round((activeAttacks.reduce((sum, attack) => sum + (attack.metrics?.success_rate || 0), 0) / activeAttacks.length) * 100) / 100
                            : 0)
                        : (attackStatus?.stats?.success_rate !== undefined
                            ? (attackStatus.stats.success_rate * 100).toFixed(1)
                            : '0.0')
                      }%
                    </Typography>
                    <Typography variant="body2">
                      Success Rate
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card sx={{ background: 'linear-gradient(135deg, #ff9800, #f57c00)' }}>
                  <CardContent sx={{ textAlign: 'center', color: 'white' }}>
                    <Typography variant="h3" component="div">
                      {activeAttacks.length > 0
                        ? activeAttacks.reduce((sum, attack) => sum + (attack.metrics?.packets_sent || 0), 0)
                        : (attackStatus?.stats?.packets_sent || attackStatus?.stats?.requests_sent || 0)
                      }
                    </Typography>
                    <Typography variant="body2">
                      Packets Sent
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card sx={{ background: 'linear-gradient(135deg, #9c27b0, #7b1fa2)' }}>
                  <CardContent sx={{ textAlign: 'center', color: 'white' }}>
                    <Typography variant="h3" component="div">
                      {activeAttacks.length > 0
                        ? `${activeAttacks.reduce((sum, attack) => sum + (attack.metrics?.avg_response_time || 0), 0) / Math.max(activeAttacks.length, 1)}ms`
                        : `${attackStatus?.stats?.avg_response_time || 0}ms`
                      }
                    </Typography>
                    <Typography variant="body2">
                      Avg Response Time
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Attack Progress Visualization */}
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Attack Progress & Status
                </Typography>

                {/* Show attackStatus if no activeAttacks */}
                {activeAttacks.length === 0 && attackStatus && (
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle1">
                        {attackStatus.name || attackStatus.attack_type || 'Current Attack'} - {attackStatus.target || 'Unknown Target'}
                      </Typography>
                      <Chip
                        label={attackStatus.status === 'running' ? 'RUNNING' : attackStatus.status?.toUpperCase() || 'UNKNOWN'}
                        color={attackStatus.status === 'running' ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>

                    <LinearProgress
                      variant="determinate"
                      value={attackStatus.progress || 0}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        mb: 2,
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: attackStatus.status === 'running' ? '#4caf50' : '#ff9800',
                          borderRadius: 4,
                        }
                      }}
                    />

                    {attackStatus.stats && (
                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="body2" color="text.secondary">Requests</Typography>
                          <Typography variant="h6">{attackStatus.stats.requests_sent || attackStatus.stats.packets_sent || 0}</Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="body2" color="text.secondary">Success Rate</Typography>
                          <Typography variant="h6" color="success.main">
                            {attackStatus.stats.success_rate !== undefined
                              ? `${(attackStatus.stats.success_rate * 100).toFixed(1)}%`
                              : '0%'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="body2" color="text.secondary">Errors</Typography>
                          <Typography variant="h6" color="error.main">{attackStatus.stats.errors || 0}</Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="body2" color="text.secondary">Duration</Typography>
                          <Typography variant="h6">{Math.round(attackStatus.stats.duration || 0)}s</Typography>
                        </Grid>
                      </Grid>
                    )}

                    {attackStatus.status === 'running' && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Live Status: Executing attack...
                        </Typography>
                        <LinearProgress
                          variant="indeterminate"
                          sx={{
                            height: 4,
                            borderRadius: 2,
                            backgroundColor: 'rgba(76, 175, 80, 0.2)',
                          }}
                        />
                      </Box>
                    )}
                  </Box>
                )}

                {/* Show activeAttacks if they exist */}
                {activeAttacks.map((attack, index) => (
                  <Box key={attack.id} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle1">
                        {attack.name} - {attack.target}
                      </Typography>
                      <Chip
                        label={attack.status === 'running' ? 'RUNNING' : attack.status.toUpperCase()}
                        color={attack.status === 'running' ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>

                    <LinearProgress
                      variant="determinate"
                      value={attack.progress || 0}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        mb: 2,
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: attack.status === 'running' ? '#4caf50' : '#ff9800',
                          borderRadius: 4,
                        }
                      }}
                    />

                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">Requests</Typography>
                        <Typography variant="h6">{attack.metrics?.requests_sent || 0}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">Success Rate</Typography>
                        <Typography variant="h6" color="success.main">
                          {attack.metrics?.success_rate ? `${(attack.metrics.success_rate * 100).toFixed(1)}%` : '0%'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">Errors</Typography>
                        <Typography variant="h6" color="error.main">{attack.metrics?.errors || 0}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">Duration</Typography>
                        <Typography variant="h6">{attack.execution_time || '0s'}</Typography>
                      </Grid>
                    </Grid>

                    {attack.status === 'running' && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Live Status: {attack.current_action || 'Initializing...'}
                        </Typography>
                        <LinearProgress
                          variant="indeterminate"
                          sx={{
                            height: 4,
                            borderRadius: 2,
                            backgroundColor: 'rgba(76, 175, 80, 0.2)',
                          }}
                        />
                      </Box>
                    )}

                    {index < activeAttacks.length - 1 && <Divider sx={{ mt: 3 }} />}
                  </Box>
                ))}

                {/* Action Buttons */}
                <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<StopIcon />}
                    onClick={() => activeAttacks.forEach(attack => handleStopAttack(attack.id))}
                    disabled={activeAttacks.length === 0}
                  >
                    Stop All Attacks
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<AssessmentIcon />}
                    onClick={() => {
                      // Generate report for current attacks
                      if (activeAttacks.length > 0) {
                        setSelectedReportAttack(activeAttacks[0].id);
                        setShowReportGenerator(true);
                      } else if (attackStatus && attackStatus.id) {
                        setSelectedReportAttack(attackStatus.id);
                        setShowReportGenerator(true);
                      }
                    }}
                  >
                    Generate Report
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Fade>
      )}

      {/* Live Monitoring Tab - Shows when no attacks are running */}
      {activeTab === 1 && activeAttacks.length === 0 && (
        <Fade in timeout={1600}>
          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <MonitorIcon color="primary" />
              Real-time Attack Monitoring
            </Typography>
            
              <Alert severity="info" sx={{ mt: 2 }}>
                <AlertTitle>No Active Attacks Running</AlertTitle>
                <Typography variant="body2">
                  • Start an attack from the "Attack Configuration" tab<br/>
                  • Real-time monitoring data will appear here<br/>
                  • You'll see detailed stats: requests sent, success rate, response times, etc.
                </Typography>
              </Alert>
          </Box>
        </Fade>
      )}

      {/* Report Generator */}
      {showReportGenerator && selectedReportAttack && (
        <AttackReportGenerator 
          attackId={selectedReportAttack}
          onClose={() => {
            setShowReportGenerator(false);
            setSelectedReportAttack(null);
          }}
        />
      )}

      {/* Attack Analysis */}
      {showAttackAnalysis && selectedAnalysisAttack && (
        <AttackAnalysis 
          attackId={selectedAnalysisAttack.id}
          attackData={selectedAnalysisAttack}
          onClose={() => {
            setShowAttackAnalysis(false);
            setSelectedAnalysisAttack(null);
          }}
        />
      )}
    </Box>
  );
};

export default OptimizedAttackPanel;
