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
  Shield as ShieldIcon,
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

const AttackPanel: React.FC<AttackPanelProps> = ({ onShowNotification, onAttackUpdate }) => {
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
  
  // Socket event handlers
  useEffect(() => {
    const handleAttackUpdate = (data: any) => {
      console.log('🔄 Attack update received in AttackPanel:', data);
      
      if (!data || !data.id) return;
      
      setActiveAttacks(prev => {
        const updated = [...prev];
        const index = updated.findIndex(attack => attack && attack.id === data.id);
        
        if (index >= 0) {
          // Better handling for high concurrency - merge stats properly
          updated[index] = { 
            ...updated[index], 
            ...data,
            stats: data.stats ? { ...updated[index].stats, ...data.stats } : updated[index].stats
          };
        } else {
          updated.push(data);
        }
        
        return updated.filter(attack => attack && attack.id);
      });
      
      // Update single attack status for better monitoring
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

    const handleAttackComplete = (data: any) => {
      console.log('✅ Attack completed:', data);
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
  }, [attackStatus?.id]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [attackResults, setAttackResults] = useState<AttackResults | null>(null);
  const [showReportGenerator, setShowReportGenerator] = useState(false);
  const [selectedReportAttack, setSelectedReportAttack] = useState<string | null>(null);
  const [showAttackAnalysis, setShowAttackAnalysis] = useState(false);
  const [selectedAnalysisAttack, setSelectedAnalysisAttack] = useState<any>(null);

  const loadAttackTypes = useCallback(async () => {
    try {
      const response = await apiService.getAttackTypes();
      if (response.success && response.data) {
        // Ensure each attack type has valid parameters array
        const normalizedAttackTypes = response.data.map(type => ({
          ...type,
          parameters: Array.isArray(type.parameters) ? type.parameters : [],
          // Ensure all required fields exist
          id: type.id || '',
          name: type.name || 'Unknown Attack',
          description: type.description || 'No description available',
        }));
        
        setAttackTypes(normalizedAttackTypes);
        console.log('Attack types loaded:', normalizedAttackTypes);
      } else {
        console.error('Failed to load attack types:', response);
        onShowNotification('Failed to load attack types', 'error');
      }
    } catch (error) {
      console.error('Error loading attack types:', error);
      onShowNotification('Error connecting to server', 'error');
      
      // Fallback: provide some default attack types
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
    loadActiveAttacks(); // Load active attacks on component mount

    // Set up socket event listeners (connection managed by App.tsx)
    socketService.on('attack_update', (data) => {
      console.log('Real-time attack update:', data);
      setAttackStatus(data);
      onAttackUpdate(data);

      // Update active attacks for monitoring
      if (data && data.id) {
        setActiveAttacks(prev => {
          const existingIndex = prev.findIndex(a => a && a.id === data.id);

          if (existingIndex >= 0) {
            // Update existing attack
            const updated = [...prev];
            updated[existingIndex] = { ...updated[existingIndex], ...data };
            return updated.filter(Boolean);
          } else {
            // Add new attack
            return [...prev, data].filter(Boolean);
          }
        });
      }

      // Update results if available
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
      // Don't disconnect here - managed by App.tsx
      socketService.off('attack_update');
      socketService.off('connect');
      socketService.off('disconnected');
      socketService.off('connect_error');
    };
  }, [loadAttackTypes, onAttackUpdate]);

  const loadActiveAttacks = async () => {
    try {
      console.log('🔄 Loading active attacks...');
      const response = await apiService.getActiveAttacks();
      console.log('📊 Active attacks response:', response);
      if (response.success) {
        setActiveAttacks(response.data || []);
        console.log('✅ Active attacks loaded:', response.data?.length || 0, 'attacks');
      }
    } catch (error) {
      console.error('❌ Error loading active attacks:', error);
    }
  };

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
    try {
      const formData: AttackFormData = {
        attack_type: selectedAttackType,
        target,
        params
      };

      console.log('🚀 Starting attack with data:', formData);
      const result = await apiService.startAttack(formData);
      console.log('📊 Attack start result:', result);
      
      if (result.success) {
        onShowNotification(`Attack started successfully! ID: ${result.attack_id}`, 'success');
        // Load active attacks immediately
        setTimeout(() => {
          loadActiveAttacks();
        }, 1000);
      } else {
        onShowNotification(`Failed to start attack: ${result.error}`, 'error');
      }
    } catch (error) {
      console.error('❌ Attack start error:', error);
      onShowNotification('Failed to start attack', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStopAttack = async (attackId: string) => {
    try {
      console.log('🛑 Stopping attack:', attackId);
      const result = await apiService.stopAttack(attackId);
      console.log('📊 Stop attack result:', result);
      
      if (result.success) {
        onShowNotification(`Attack ${attackId} stopped successfully`, 'info');
        
        // Update active attacks state
        setActiveAttacks(prev => 
          prev.map(attack => 
            attack.id === attackId 
              ? { ...attack, status: 'stopped' }
              : attack
          )
        );
        
        // Reload active attacks to get updated status
        setTimeout(() => {
          loadActiveAttacks();
        }, 1000);
      } else {
        onShowNotification(`Failed to stop attack: ${result.error}`, 'error');
      }
    } catch (error) {
      console.error('❌ Stop attack error:', error);
      onShowNotification('Failed to stop attack', 'error');
    }
  };

  const handleGenerateReport = (attackId: string) => {
    console.log('📊 Generating report for attack:', attackId);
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
    if (type.includes('xss') || type.includes('sqli') || type.includes('sql') || type.includes('enhanced')) {
      return <BugIcon />;
    } else if (type.includes('brute') || type.includes('auth') || type.includes('credential')) {
      return <AuthIcon />;
    } else if (type.includes('flood') || type.includes('syn') || type.includes('udp') || type.includes('crawler') || type.includes('analysis')) {
      return <SecurityIcon />;
    } else if (type.includes('mobile') || type.includes('api') || type.includes('waf') || type.includes('vulnerability')) {
      return <ShieldIcon />;
    }
    return <SecurityIcon />;
  };

  const getAttackCategoryColor = (type: string) => {
    if (type.includes('xss') || type.includes('sqli') || type.includes('sql') || type.includes('enhanced')) {
      return 'error';
    } else if (type.includes('brute') || type.includes('auth') || type.includes('credential')) {
      return 'warning';
    } else if (type.includes('flood') || type.includes('syn') || type.includes('udp') || type.includes('crawler') || type.includes('analysis')) {
      return 'info';
    } else if (type.includes('mobile') || type.includes('api') || type.includes('waf') || type.includes('vulnerability')) {
      return 'secondary';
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
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom color="error">
            🚨 Security Vulnerabilities Discovered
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
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Security Testing Panel
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Comprehensive security testing suite for DoS/DDoS, Web Application, and Authentication testing
        </Typography>
      </Box>

      {/* Warning */}
      <Alert severity="warning" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>⚠️ WARNING:</strong> This tool is for AUTHORIZED security testing only. 
          Ensure you have permission to test the target system. Misuse may be illegal.
        </Typography>
      </Alert>

              {/* Manual Mode Toggle */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Parameter Control Mode
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={manualMode}
                        onChange={(e) => setManualMode(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Manual Parameter Control - Customize all attack settings"
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {manualMode 
                      ? '⚙️ Manual mode: Full control over attack intensity, duration, request count, and timing'
                      : '🚀 Auto mode: Uses optimized default parameters (Enable manual mode to customize)'
                    }
                  </Typography>
                  
                  {!manualMode && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      <Typography variant="body2">
                        <strong>Want to manually configure parameters?</strong><br />
                        Enable "Manual Parameter Control" above to access all customization options.
                      </Typography>
                    </Alert>
                  )}
                </CardContent>
              </Card>

      {/* Socket status indicator */}
      {socketConnected ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          ✅ Real-time monitoring connected
        </Alert>
      ) : (
        <Alert severity="warning" sx={{ mb: 2 }}>
          ⚠️ Real-time monitoring disconnected
        </Alert>
      )}

      {/* Main Tabs */}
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

      {/* Tab Content */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
        {/* Attack Configuration */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Attack Configuration
              </Typography>

              {/* Attack Type Selection */}
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Attack Type</InputLabel>
                <Select
                  value={selectedAttackType}
                  label="Attack Type"
                  onChange={(e) => setSelectedAttackType(e.target.value)}
                >
                  {attackTypes.map((attack) => (
                    <MenuItem key={attack.id} value={attack.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getAttackCategoryIcon(attack.id)}
                        <Box>
                          <Typography variant="body1">{attack.name}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                            {attack.description}
                          </Typography>
                        </Box>
                        <Chip 
                          label={attack.category || 'DoS/DDoS'} 
                          size="small" 
                          color={getAttackCategoryColor(attack.id)}
                          sx={{ ml: 'auto' }}
                        />
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Target Configuration */}
              <Typography variant="h6" gutterBottom>
                Target Configuration
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Target Host"
                    value={target.host}
                    onChange={(e) => setTarget(prev => ({ ...prev, host: e.target.value }))}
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
                  <Typography variant="h6" gutterBottom>
                    Attack Parameters
                  </Typography>
                  <Grid container spacing={2}>
                    {(() => {
                      const selectedType = attackTypes.find(t => t.id === selectedAttackType);
                      
                      // Always show manual parameters when manual mode is enabled
                      if (manualMode) {
                        // Define comprehensive manual parameters for all attack types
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
                            type: 'number',
                            default: 60,
                            min: 10,
                            max: 3600,
                            description: 'Attack duration in seconds'
                          },
                          {
                            name: 'request_count',
                            type: 'number',
                            default: 1000,
                            min: 100,
                            max: 50000,
                            description: 'Total number of requests/packets to send'
                          },
                          {
                            name: 'concurrent_requests',
                            type: 'number',
                            default: 50,
                            min: 10,
                            max: 500,
                            description: 'Number of concurrent connections'
                          },
                          {
                            name: 'request_delay',
                            type: 'number',
                            default: 0.01,
                            min: 0.001,
                            max: 5.0,
                            step: 0.001,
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
                            type: 'number',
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

                      // Auto mode - check for existing parameters
                      if (!selectedType || !selectedType.parameters) {
                        return (
                          <Grid item xs={12}>
                            <Alert severity="info">
                              <Typography variant="body2">
                                <strong>Using Default Parameters</strong><br />
                                Enable "Manual Parameter Control" above to customize all attack settings.
                              </Typography>
                            </Alert>
                          </Grid>
                        );
                      }

                      // Ensure parameters is an array
                      const parameters = Array.isArray(selectedType.parameters) 
                        ? selectedType.parameters 
                        : [];

                      // Auto mode with existing parameters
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
                  startIcon={<PlayIcon />}
                  onClick={handleStartAttack}
                  disabled={loading || !selectedAttackType || !target.host}
                  sx={{ minWidth: 200 }}
                >
                  {loading ? 'Starting Test...' : 'Launch Security Test'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Attack Information */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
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

          {/* Enhanced Attack Status with Stop Button */}
          {(attackStatus || activeAttacks.length > 0) && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    🎯 Attack Status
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
                    
                    {/* Enhanced Stats Display */}
                    {attackStatus.stats && (
                      <Grid container spacing={2}>
                        {/* Always show Requests/Packets - even if 0 */}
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
                        
                        {/* Always show Success Rate */}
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
                        
                        {/* Always show Requests per Second */}
                        <Grid item xs={6}>
                          <Box sx={{ textAlign: 'center', p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Typography variant="h6" color="warning.main">
                              {(attackStatus.stats.requests_per_second || 0).toFixed(1)}
                            </Typography>
                            <Typography variant="caption">Req/sec</Typography>
                          </Box>
                        </Grid>
                        
                        {/* Always show Data Traffic */}
                        <Grid item xs={6}>
                          <Box sx={{ textAlign: 'center', p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Typography variant="h6" color="info.main">
                              {attackStatus.stats.bytes_sent ? formatBytes(attackStatus.stats.bytes_sent) : '0 B'}
                            </Typography>
                            <Typography variant="caption">Data Sent</Typography>
                          </Box>
                        </Grid>
                        
                        {/* Duration */}
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary">
                            <strong>⏱️ Duration:</strong> {Math.round(attackStatus.stats.duration || 0)}s
                          </Typography>
                        </Grid>
                        
                        {/* Parameter Mode */}
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary">
                            <strong>⚙️ Configuration:</strong> {manualMode ? '🔧 Manual Parameters' : '⚡ Default Parameters'}
                          </Typography>
                        </Grid>
                        
                        {/* Legacy stats for web attacks */}
                        {attackStatus.stats.payloads_tested > 0 && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary">
                              <strong>🧪 Payloads Tested:</strong> {attackStatus.stats.payloads_tested}
                            </Typography>
                          </Grid>
                        )}
                        
                        {attackStatus.stats.successful_injections > 0 && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="error">
                              <strong>🚨 Vulnerabilities Found:</strong> {attackStatus.stats.successful_injections}
                            </Typography>
                          </Grid>
                        )}
                      </Grid>
                    )}
                    
                    {attackStatus.status === 'running' && (
                      <LinearProgress sx={{ mt: 2 }} />
                    )}
                    
                    {/* Report Generation Button */}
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
      )}

      {/* Live Monitoring Tab */}
      {activeTab === 1 && (
        <Box>
          <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
            🔍 Real-time Attack Monitoring
          </Typography>
          
          {activeAttacks.length > 0 ? (
            <AttackMonitor 
              attacks={activeAttacks}
              onStopAttack={handleStopAttack}
            />
          ) : (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                📊 No Active Attacks Running
              </Typography>
              <Typography variant="body2">
                • Start an attack from the "Attack Configuration" tab<br/>
                • Real-time monitoring data will appear here<br/>
                • You'll see detailed stats: requests sent, success rate, response times, etc.
              </Typography>
            </Alert>
          )}
        </Box>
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

export default AttackPanel;
