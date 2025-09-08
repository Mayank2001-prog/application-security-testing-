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
  Tabs,
  Tab,
} from '@mui/material';
import {
  Storage as SQLIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Visibility as ViewIcon,
  Code as CodeIcon,
  Dataset as DatabaseIcon, // Changed from Database to Dataset
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
  Timeline as TimelineIcon,
  BugReport as BugIcon,
} from '@mui/icons-material';
import { 
  SQLInjection, 
  AttackTarget, 
  ExtractedData,
  ChipColor,
  AttackStatus
} from '../types';
import { apiService } from '../services/apiService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface SQLIAttackPanelProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const SQLIAttackPanel: React.FC<SQLIAttackPanelProps> = ({ onShowNotification }) => {
  const [target, setTarget] = useState<AttackTarget>({
    host: '',
    port: 80,
    path: '/',
    use_ssl: false,
  });
  
  const [attackConfig, setAttackConfig] = useState({
    injection_type: 'comprehensive',
    database_type: 'auto',
    target_parameters: 'auto',
    injection_points: 'GET,POST,COOKIE,HEADER',
    payload_intensity: 'advanced',
    data_extraction: true,
    blind_injection_timeout: 5,
    concurrent_requests: 5,
    delay_between_requests: 1.0,
    waf_bypass: true,
    second_order_testing: true,
    custom_payloads: ''
  });

  const [attackStatus, setAttackStatus] = useState<AttackStatus | null>(null);
  const [vulnerabilities, setVulnerabilities] = useState<SQLInjection[]>([]);
  const [extractedData, setExtractedData] = useState<ExtractedData[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentAttackId, setCurrentAttackId] = useState<string | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [debugData, setDebugData] = useState<any[]>([]);
  const [selectedVuln, setSelectedVuln] = useState<SQLInjection | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const startSQLiAttack = async () => {
    if (!target.host) {
      onShowNotification('Please enter target host', 'warning');
      return;
    }

    setIsRunning(true);
    setVulnerabilities([]);
    setExtractedData([]);
    setDebugData([]);
    
    try {
      const attackData = {
        attack_type: 'sqli_attack',
        target,
        params: attackConfig
      };

      const result = await apiService.startAttack(attackData);
      if (result.success) {
        setCurrentAttackId(result.attack_id || '');
        onShowNotification('SQL Injection Attack started successfully', 'success');
        
        // Start monitoring attack progress
        monitorAttackProgress(result.attack_id || '');
      } else {
        onShowNotification(`Failed to start SQLi attack: ${result.error}`, 'error');
        setIsRunning(false);
      }
    } catch (error) {
      onShowNotification('Failed to start SQLi attack', 'error');
      setIsRunning(false);
    }
  };

  const stopSQLiAttack = async () => {
    if (!currentAttackId) return;

    try {
      await apiService.stopAttack(currentAttackId);
      setIsRunning(false);
      onShowNotification('SQL Injection Attack stopped', 'info');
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
              (vuln): vuln is SQLInjection => 'database_info' in vuln || !('context' in vuln)
            ));
          }
          
          // Update extracted data
          if (attackData.results?.extracted_data) {
            setExtractedData(attackData.results.extracted_data);
          }
          
          // Debug data
          if (debugMode && attackData.stats) {
            setDebugData(prev => [...prev, {
              timestamp: new Date().toISOString(),
              injections_tested: attackData.stats.injections_tested || 0,
              vulnerabilities: attackData.results?.successful_injections?.length || 0,
              database_type: attackData.results?.database_type || 'Unknown',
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

  const getInjectionTypeIcon = (type: string) => {
    if (type.includes('UNION')) return <DatabaseIcon color="error" />;
    if (type.includes('Error')) return <ErrorIcon color="error" />;
    if (type.includes('Time')) return <TimelineIcon color="warning" />;
    if (type.includes('Boolean')) return <BugIcon color="warning" />;
    return <SQLIcon />;
  };

  const renderVulnerabilityDetails = () => {
    if (!selectedVuln) return null;

    return (
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <SQLIcon color="error" />
            SQL Injection Vulnerability Details
          </Box>
        </DialogTitle>
        <DialogContent>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="Basic Info" />
            <Tab label="Payload" />
            <Tab label="Response" />
            <Tab label="Remediation" />
          </Tabs>
          
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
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
                  <strong>Severity:</strong> 
                  <Chip 
                    label={selectedVuln.severity} 
                    color={getSeverityColor(selectedVuln.severity)}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="body2" gutterBottom sx={{ wordBreak: 'break-all' }}>
                  <strong>URL:</strong> {selectedVuln.url}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Database:</strong> {attackStatus?.results?.database_type || 'Unknown'}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Discovered:</strong> {new Date(selectedVuln.timestamp * 1000).toLocaleString()}
                </Typography>
              </Grid>
            </Grid>
          </TabPanel>
          
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" gutterBottom>SQL Injection Payload</Typography>
            <TextField
              fullWidth
              multiline
              rows={6}
              value={selectedVuln.payload}
              variant="outlined"
              InputProps={{
                readOnly: true,
                style: { fontFamily: 'monospace', fontSize: '0.9rem' }
              }}
            />
          </TabPanel>
          
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" gutterBottom>Server Response</Typography>
            <TextField
              fullWidth
              multiline
              rows={8}
              value={selectedVuln.response_snippet || 'No response data available'}
              variant="outlined"
              InputProps={{
                readOnly: true,
                style: { fontFamily: 'monospace', fontSize: '0.8rem' }
              }}
            />
          </TabPanel>
          
          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" gutterBottom>Remediation Guidelines</Typography>
            <Alert severity="error" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Critical:</strong> This SQL injection vulnerability allows attackers to 
                manipulate database queries and potentially access sensitive data.
              </Typography>
            </Alert>
            
            <Typography variant="subtitle2" gutterBottom>Recommended Fixes:</Typography>
            <List>
              <ListItem>
                <ListItemText primary="Use parameterized queries/prepared statements" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Implement input validation and sanitization" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Apply principle of least privilege to database accounts" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Use stored procedures with proper input validation" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Implement Web Application Firewall (WAF)" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Regular security testing and code reviews" />
              </ListItem>
            </List>
          </TabPanel>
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
        <SQLIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        SQL Injection Attack Panel
      </Typography>
      
      <Alert severity="error" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>⚠️ SQL INJECTION WARNING:</strong> This tool performs active SQL injection testing. 
          Only use on databases and applications you own or have explicit permission to test.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        {/* Configuration Panel */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>SQL Injection Configuration</Typography>
              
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
                        placeholder="vulnerable-app.com"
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
                        placeholder="/products or /search"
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
                        <InputLabel>Injection Type</InputLabel>
                        <Select
                          value={attackConfig.injection_type}
                          label="Injection Type"
                          onChange={(e) => setAttackConfig(prev => ({ ...prev, injection_type: e.target.value }))}
                        >
                          <MenuItem value="union">UNION-based</MenuItem>
                          <MenuItem value="error_based">Error-based</MenuItem>
                          <MenuItem value="time_based">Time-based Blind</MenuItem>
                          <MenuItem value="boolean_based">Boolean-based Blind</MenuItem>
                          <MenuItem value="comprehensive">Comprehensive</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Database Type</InputLabel>
                        <Select
                          value={attackConfig.database_type}
                          label="Database Type"
                          onChange={(e) => setAttackConfig(prev => ({ ...prev, database_type: e.target.value }))}
                        >
                          <MenuItem value="auto">Auto-detect</MenuItem>
                          <MenuItem value="mysql">MySQL</MenuItem>
                          <MenuItem value="postgresql">PostgreSQL</MenuItem>
                          <MenuItem value="mssql">Microsoft SQL Server</MenuItem>
                          <MenuItem value="oracle">Oracle</MenuItem>
                          <MenuItem value="sqlite">SQLite</MenuItem>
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
                          <MenuItem value="basic">Basic (100+ payloads)</MenuItem>
                          <MenuItem value="advanced">Advanced (500+ payloads)</MenuItem>
                          <MenuItem value="aggressive">Aggressive (1000+ payloads)</MenuItem>
                          <MenuItem value="stealth">Stealth (Slow & careful)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Target Parameters"
                        value={attackConfig.target_parameters}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, target_parameters: e.target.value }))}
                        placeholder="auto or id,search,category"
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Blind Injection Timeout (s)"
                        value={attackConfig.blind_injection_timeout}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, blind_injection_timeout: parseInt(e.target.value) }))}
                        inputProps={{ min: 1, max: 30 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Concurrent Requests"
                        value={attackConfig.concurrent_requests}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, concurrent_requests: parseInt(e.target.value) }))}
                        inputProps={{ min: 1, max: 20 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Custom SQL Payloads (one per line)"
                        value={attackConfig.custom_payloads}
                        onChange={(e) => setAttackConfig(prev => ({ ...prev, custom_payloads: e.target.value }))}
                        placeholder="' OR 1=1-- \n' UNION SELECT version()-- "
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Box display="flex" gap={2} flexWrap="wrap">
                        <FormControlLabel
                          control={
                            <Switch
                              checked={attackConfig.data_extraction}
                              onChange={(e) => setAttackConfig(prev => ({ ...prev, data_extraction: e.target.checked }))}
                            />
                          }
                          label="Data Extraction"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={attackConfig.waf_bypass}
                              onChange={(e) => setAttackConfig(prev => ({ ...prev, waf_bypass: e.target.checked }))}
                            />
                          }
                          label="WAF Bypass"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={attackConfig.second_order_testing}
                              onChange={(e) => setAttackConfig(prev => ({ ...prev, second_order_testing: e.target.checked }))}
                            />
                          }
                          label="Second-order Testing"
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
                    onClick={startSQLiAttack}
                    disabled={!target.host}
                    sx={{ minWidth: 200 }}
                  >
                    Start SQL Injection
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="warning"
                    size="large"
                    startIcon={<StopIcon />}
                    onClick={stopSQLiAttack}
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
                        <strong>Injections Tested:</strong> {attackStatus.stats.injections_tested || 0}
                      </Typography>
                      
                      <Typography variant="body2" gutterBottom>
                        <strong>Vulnerabilities Found:</strong> 
                        <Badge badgeContent={vulnerabilities.length} color="error" sx={{ ml: 1 }}>
                          <ErrorIcon color="error" />
                        </Badge>
                      </Typography>

                      {attackStatus.results?.database_type && (
                        <Typography variant="body2" gutterBottom>
                          <strong>Database Type:</strong> {attackStatus.results.database_type}
                        </Typography>
                      )}
                      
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

          {/* Database Info */}
          {extractedData.length > 0 && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <DatabaseIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Extracted Database Info
                </Typography>
                
                <List dense>
                  {extractedData.map((data, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <SuccessIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={data.type}
                        secondary={Array.isArray(data.value) ? data.value.join(', ') : data.value}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}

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
                        primary={`${debug.injections_tested} injections | ${debug.vulnerabilities} vulns`}
                        secondary={`${debug.database_type} | ${new Date(debug.timestamp).toLocaleTimeString()}`}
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
              🚨 SQL Injection Vulnerabilities Discovered ({vulnerabilities.length})
            </Typography>
            
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Parameter</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Database</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vulnerabilities.map((vuln, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {getInjectionTypeIcon(vuln.type)}
                          {vuln.type}
                        </Box>
                      </TableCell>
                      <TableCell>{vuln.parameter}</TableCell>
                      <TableCell>{vuln.method}</TableCell>
                      <TableCell>{attackStatus?.results?.database_type || 'Unknown'}</TableCell>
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

export default SQLIAttackPanel;
