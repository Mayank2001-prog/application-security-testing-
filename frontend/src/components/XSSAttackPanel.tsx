import React, { useState } from 'react';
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
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  BugReport as XSSIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Visibility as ViewIcon,
  Code as CodeIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { 
  XSSVulnerability, 
  AttackTarget, 
  ChipColor,
  AttackStatus
} from '../types';
import { apiService } from '../services/apiService';

interface XSSAttackPanelProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const XSSAttackPanel: React.FC<XSSAttackPanelProps> = ({ onShowNotification }) => {
  const [target, setTarget] = useState<AttackTarget>({
    host: '',
    port: 80,
    path: '/',
    use_ssl: false,
  });
  
  const [attackConfig, setAttackConfig] = useState({
    attack_mode: 'comprehensive',
    payload_intensity: 'all',
    target_parameters: 'auto',
    injection_points: 'GET,POST,COOKIE,HEADER',
    context_detection: true,
    blind_xss_callback: '',
    custom_payloads: '',
    concurrent_requests: 10,
    delay_between_requests: 0.5,
    deep_crawl: true,
    polyglot_testing: true,
    response_analysis: true
  });

  const [attackStatus, setAttackStatus] = useState<AttackStatus | null>(null);
  const [vulnerabilities, setVulnerabilities] = useState<XSSVulnerability[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentAttackId, setCurrentAttackId] = useState<string | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [debugData, setDebugData] = useState<any[]>([]);
  const [selectedVuln, setSelectedVuln] = useState<XSSVulnerability | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const startXSSAttack = async () => {
    if (!target.host) {
      onShowNotification('Please enter target host', 'warning');
      return;
    }

    setIsRunning(true);
    setVulnerabilities([]);
    setDebugData([]);
    
    try {
      const attackData = {
        attack_type: 'xss_attack',
        target,
        params: attackConfig
      };

      const result = await apiService.startAttack(attackData);
      if (result.success) {
        setCurrentAttackId(result.attack_id || '');
        onShowNotification('XSS Attack started successfully', 'success');
        
        // Start monitoring attack progress
        monitorAttackProgress(result.attack_id || '');
      } else {
        onShowNotification(`Failed to start XSS attack: ${result.error}`, 'error');
        setIsRunning(false);
      }
    } catch (error) {
      onShowNotification('Failed to start XSS attack', 'error');
      setIsRunning(false);
    }
  };

  const stopXSSAttack = async () => {
    if (!currentAttackId) return;

    try {
      await apiService.stopAttack(currentAttackId);
      setIsRunning(false);
      onShowNotification('XSS Attack stopped', 'info');
    } catch (error) {
      onShowNotification('Failed to stop attack', 'error');
    }
  };

  const monitorAttackProgress = async (attackId: string) => {
    const interval = setInterval(async () => {
      try {
        const result = await apiService.getAttackStatus(attackId);
        if (result.success && result.data) {
          const attackData = result.data;
          setAttackStatus(attackData);
          
          // Update vulnerabilities if found
          if (attackData.results?.successful_injections) {
            setVulnerabilities(attackData.results.successful_injections.filter(
              (vuln): vuln is XSSVulnerability => 'context' in vuln
            ));
          }
          
          // Debug data
          if (debugMode && attackData.stats) {
            setDebugData(prev => [...prev, {
              timestamp: new Date().toISOString(),
              payloads_tested: attackData.stats.payloads_tested || 0,
              vulnerabilities: attackData.results?.successful_injections?.length || 0,
              status: attackData.status,
              errors: attackData.stats.errors || []
            }]);
          }
          
          // Stop monitoring if attack completed
          if (attackData.status === 'completed' || attackData.status === 'stopped') {
            setIsRunning(false);
            clearInterval(interval);
          }
        }
      } catch (error) {
        clearInterval(interval);
        setIsRunning(false);
      }
    }, 2000);
  };

  const getSeverityColor = (severity: string): ChipColor => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'error';
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const getContextIcon = (context: string) => {
    switch (context?.toLowerCase()) {
      case 'script': return <CodeIcon color="error" />;
      case 'html': return <SecurityIcon color="warning" />;
      case 'attribute': return <WarningIcon color="warning" />;
      default: return <XSSIcon />;
    }
  };

  const renderVulnerabilityDetails = () => {
    if (!selectedVuln) return null;

    return (
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <XSSIcon color="error" />
            XSS Vulnerability Details
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Basic Information</Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Type:</strong> {selectedVuln.type}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Method:</strong> {selectedVuln.method}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Parameter:</strong> {selectedVuln.parameter}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Context:</strong> {selectedVuln.context}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Severity:</strong> 
                    <Chip 
                      label={selectedVuln.severity} 
                      color={getSeverityColor(selectedVuln.severity)}
                      size="small"
                      sx={{ ml: 1 }}
                    />
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>URL Information</Typography>
                  <Typography variant="body2" gutterBottom sx={{ wordBreak: 'break-all' }}>
                    <strong>URL:</strong> {selectedVuln.url}
                  </Typography>
                  {selectedVuln.execution_url && (
                    <Typography variant="body2" gutterBottom sx={{ wordBreak: 'break-all' }}>
                      <strong>Execution URL:</strong> {selectedVuln.execution_url}
                    </Typography>
                  )}
                  <Typography variant="body2" gutterBottom>
                    <strong>Discovered:</strong> {new Date(selectedVuln.timestamp * 1000).toLocaleString()}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Payload</Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    value={selectedVuln.payload}
                    variant="outlined"
                    InputProps={{
                      readOnly: true,
                      style: { fontFamily: 'monospace', fontSize: '0.9rem' }
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12}>
              <Alert severity="warning">
                <Typography variant="body2">
                  <strong>Remediation:</strong> Implement proper input validation, output encoding, 
                  and Content Security Policy (CSP) headers to prevent XSS attacks.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        <XSSIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        Cross-Site Scripting (XSS) Attack Panel
      </Typography>
      
      <Alert severity="error" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>⚠️ XSS TESTING WARNING:</strong> This tool performs active XSS injection testing. 
          Only use on applications you own or have explicit permission to test.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        {/* Configuration Panel */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>XSS Attack Configuration</Typography>
              
              {/* Target Configuration */}
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1">Target Configuration</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Target Host"
                        value={target.host}
                        onChange={(e) => setTarget(prev => ({ ...prev, host: e.target.value }))}
                        placeholder="vulnerable-site.com"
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
                        label="HTTPS"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Path"
                        value={target.path}
                        onChange={(e) => setTarget(prev => ({ ...prev, path: e.target.value }))}
                        placeholder="/search or /login"
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Attack Parameters */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1">Attack Parameters</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Attack Mode</InputLabel>
                        <Select
                          value={attackConfig.attack_mode}
                          label="Attack Mode"
                          onChange={(e) => setAttackConfig(prev => ({ ...prev, attack_mode: e.target.value }))}
                        >
                          <MenuItem value="reflected">Reflected XSS</MenuItem>
                          <MenuItem value="stored">Stored XSS</MenuItem>
                          <MenuItem value="dom_based">DOM-based XSS</MenuItem>
                          <MenuItem value="blind">Blind XSS</MenuItem>
                          <MenuItem value="comprehensive">Comprehensive</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Payload Intensity</InputLabel>
                        <Select
                          value={attackConfig.payload_intensity}
                          label="Payload Intensity"
                          onChange={(e) => setAttackConfig(prev => ({ ...prev, payload_intensity: e.target.value }))}
                        >
                          <MenuItem value="basic">Basic (50+ payloads)</MenuItem>
                          <MenuItem value="advanced">Advanced (200+ payloads)</MenuItem>
                          <MenuItem value="evasion">Evasion (300+ payloads)</MenuItem>
                          <MenuItem value="waf_bypass">WAF Bypass (100+ payloads)</MenuItem>
                          <MenuItem value="all">All (1000+ payloads)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Target Parameters"
                        value={attackConfig.target_parameters}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, target_parameters: e.target.value }))}
                        placeholder="auto or param1,param2,param3"
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Injection Points"
                        value={attackConfig.injection_points}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, injection_points: e.target.value }))}
                        placeholder="GET,POST,COOKIE,HEADER"
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Concurrent Requests"
                        value={attackConfig.concurrent_requests}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, concurrent_requests: parseInt(e.target.value) }))}
                        inputProps={{ min: 1, max: 50 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Delay Between Requests (s)"
                        value={attackConfig.delay_between_requests}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, delay_between_requests: parseFloat(e.target.value) }))}
                        inputProps={{ min: 0.1, max: 5.0, step: 0.1 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Custom Payloads (one per line)"
                        value={attackConfig.custom_payloads}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, custom_payloads: e.target.value }))}
                        placeholder="<script>alert('custom')</script>"
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Box display="flex" gap={2} flexWrap="wrap">
                        <FormControlLabel
                          control={
                            <Switch
                              checked={attackConfig.context_detection}
                              onChange={(e) => setAttackConfig(prev => ({ ...prev, context_detection: e.target.checked }))}
                            />
                          }
                          label="Context Detection"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={attackConfig.deep_crawl}
                              onChange={(e) => setAttackConfig(prev => ({ ...prev, deep_crawl: e.target.checked }))}
                            />
                          }
                          label="Deep Crawl"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={attackConfig.polyglot_testing}
                              onChange={(e) => setAttackConfig(prev => ({ ...prev, polyglot_testing: e.target.checked }))}
                            />
                          }
                          label="Polyglot Testing"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={debugMode}
                              onChange={(e) => setDebugMode(e.target.checked)}
                            />
                          }
                          label="Debug Mode"
                        />
                      </Box>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Control Buttons */}
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                {!isRunning ? (
                  <Button
                    variant="contained"
                    color="error"
                    size="large"
                    startIcon={<PlayIcon />}
                    onClick={startXSSAttack}
                    disabled={!target.host}
                    sx={{ minWidth: 200 }}
                  >
                    Start XSS Attack
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="warning"
                    size="large"
                    startIcon={<StopIcon />}
                    onClick={stopXSSAttack}
                    sx={{ minWidth: 200 }}
                  >
                    Stop Attack
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Status Panel */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Attack Status</Typography>
              
              {attackStatus ? (
                <Box>
                  <Typography variant="body2" gutterBottom>
                    <strong>Status:</strong> 
                    <Chip 
                      label={attackStatus.status} 
                      color={attackStatus.status === 'running' ? 'primary' : 'default'}
                      size="small"
                      sx={{ ml: 1 }}
                    />
                  </Typography>
                  
                  {attackStatus.stats && (
                    <>
                      <Typography variant="body2" gutterBottom>
                        <strong>Payloads Tested:</strong> {attackStatus.stats.payloads_tested || 0}
                      </Typography>
                      
                      <Typography variant="body2" gutterBottom>
                        <strong>Vulnerabilities Found:</strong> 
                        <Badge badgeContent={vulnerabilities.length} color="error" sx={{ ml: 1 }}>
                          <ErrorIcon color="error" />
                        </Badge>
                      </Typography>
                      
                      {attackStatus.stats.duration && (
                        <Typography variant="body2" gutterBottom>
                          <strong>Duration:</strong> {Math.round(attackStatus.stats.duration)}s
                        </Typography>
                      )}
                    </>
                  )}
                  
                  {isRunning && <LinearProgress sx={{ mt: 2 }} />}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No active attack
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Debug Panel */}
          {debugMode && debugData.length > 0 && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <TimelineIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Debug Information
                </Typography>
                
                <List dense>
                  {debugData.slice(-5).map((debug, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CodeIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${debug.payloads_tested} payloads | ${debug.vulnerabilities} vulns`}
                        secondary={new Date(debug.timestamp).toLocaleTimeString()}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Vulnerabilities Results */}
      {vulnerabilities.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="error">
              🚨 XSS Vulnerabilities Discovered ({vulnerabilities.length})
            </Typography>
            
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Parameter</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Context</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vulnerabilities.map((vuln, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {getContextIcon(vuln.context || '')}
                          {vuln.type}
                        </Box>
                      </TableCell>
                      <TableCell>{vuln.parameter}</TableCell>
                      <TableCell>{vuln.method}</TableCell>
                      <TableCell>{vuln.context || 'Unknown'}</TableCell>
                      <TableCell>
                        <Chip 
                          label={vuln.severity} 
                          color={getSeverityColor(vuln.severity)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedVuln(vuln);
                              setDetailsOpen(true);
                            }}
                          >
                            <ViewIcon />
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

      {/* Vulnerability Details Dialog */}
      {renderVulnerabilityDetails()}
    </Box>
  );
};

export default XSSAttackPanel;
