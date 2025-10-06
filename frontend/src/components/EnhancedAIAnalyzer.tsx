import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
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
  Divider,
  IconButton,
  Tooltip,
  Badge,
  LinearProgress
} from '@mui/material';
import {
  Security as SecurityIcon,
  BugReport as BugIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Launch as LaunchIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Shield as ShieldIcon,
  Code as CodeIcon,
  Web as WebIcon,
  DataObject as DataIcon
} from '@mui/icons-material';

interface Vulnerability {
  type: string;
  severity: string;
  description: string;
  location?: string;
  payloads?: string[];
}

interface AttackSuggestion {
  attack_type: string;
  priority: string;
  description: string;
  targets: string[];
  method: string;
  success_probability: number;
  estimated_time: string;
}

interface PayloadData {
  [key: string]: string[];
}

interface WebsiteAnalysis {
  target_url: string;
  timestamp: string;
  basic_info: {
    status_code: number;
    server: string;
    title: string;
    content_length: number;
    response_time: number;
  };
  vulnerabilities: Vulnerability[];
  attack_suggestions: AttackSuggestion[];
  payloads: PayloadData;
  risk_assessment: {
    risk_score: number;
    risk_level: string;
    risk_factors: string[];
    total_vulnerabilities: number;
    missing_security_headers: number;
  };
  technology_stack: {
    web_server: string;
    programming_language: string;
    framework: string;
    cms: string;
    javascript_libraries: string[];
  };
  security_headers: {
    present: Array<{header: string; value: string; is_secure: boolean}>;
    missing: string[];
    recommendations: string[];
  };
  recommendations: string[];
}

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
      id={`analysis-tabpanel-${index}`}
      aria-labelledby={`analysis-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const EnhancedAIAnalyzer: React.FC = () => {
  const [targetUrl, setTargetUrl] = useState('');
  const [analysis, setAnalysis] = useState<WebsiteAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!targetUrl.trim()) {
      setError('Please enter a target URL');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/analyze-website', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target_url: targetUrl }),
      });

      const data = await response.json();

      if (data.success) {
        setAnalysis(data.analysis);
        setError(null);
      } else {
        setError(data.error || 'Analysis failed');
      }
    } catch (err) {
      setError('Failed to analyze website');
      console.error('Analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    if (!targetUrl.trim()) {
      setError('Please enter a target URL');
      return;
    }

    try {
      const response = await fetch('/api/ai/create-attack-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target_url: targetUrl }),
      });

      const data = await response.json();

      if (data.success) {
        setSessionId(data.session.session_id);
        setSessionStatus(data.session);
        setError(null);
      } else {
        setError(data.error || 'Failed to create session');
      }
    } catch (err) {
      setError('Failed to create attack session');
      console.error('Session creation error:', err);
    }
  };

  const handleExecuteAttack = async (attackType: string) => {
    if (!targetUrl.trim()) {
      setError('Please enter a target URL first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let response;
      
      if (attackType === 'SQL Injection') {
        // Use enhanced attack system for SQL injection
        response = await fetch('/api/enhanced-attack/full-attack-analysis', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            target_url: targetUrl,
            max_pages: 50
          }),
        });
      } else {
        // Use regular attack system for other types
        if (!sessionId) {
          setError('No active session. Please create a session first.');
          return;
        }

        response = await fetch('/api/ai/execute-attack', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: sessionId,
            attack_type: attackType,
            attack_config: {
              target_url: targetUrl,
              attack_intensity: 'medium',
              timeout: 30
            }
          }),
        });
      }

      const data = await response.json();

      if (data.success) {
        // Show success message
        setError(null);
        
        if (attackType === 'SQL Injection' && data.comprehensive_report) {
          // Show detailed SQL injection results
          const report = data.comprehensive_report;
          const vulnerabilities = report.total_vulnerabilities;
          const pages = report.crawl_summary.pages_crawled;
          
          setError(`✅ SQL Injection Analysis Complete! Found ${vulnerabilities} vulnerabilities across ${pages} pages. Check console for detailed results.`);
          setTimeout(() => setError(null), 10000);
          
          // Log detailed results to console
          console.log('=== SQL INJECTION ANALYSIS RESULTS ===');
          console.log('Target URL:', report.target_url);
          console.log('Pages Crawled:', report.crawl_summary.pages_crawled);
          console.log('Forms Found:', report.crawl_summary.forms_discovered);
          console.log('Injection Points:', report.crawl_summary.injection_points_found);
          console.log('Vulnerabilities Found:', vulnerabilities);
          console.log('Risk Level:', report.risk_assessment.level);
          console.log('Full Report:', report);
        } else {
          // Show regular success message
          const successMessage = `${attackType} attack executed successfully!`;
          setError(`✅ ${successMessage}`);
          setTimeout(() => setError(null), 5000);
        }
        
        // Refresh analysis if it's a comprehensive attack
        if (attackType === 'SQL Injection' && data.comprehensive_report) {
          // Update the analysis with new data
          const newAnalysis: WebsiteAnalysis = {
            target_url: data.comprehensive_report.target_url || targetUrl,
            timestamp: new Date().toISOString(),
            basic_info: analysis?.basic_info || {
              status_code: 200,
              response_time: 0,
              content_length: 0,
              server: 'Unknown',
              title: 'Unknown'
            },
            technology_stack: analysis?.technology_stack || {
              web_server: 'Unknown',
              programming_language: 'Unknown',
              framework: 'Unknown',
              cms: 'Unknown',
              javascript_libraries: []
            },
            vulnerabilities: data.comprehensive_report.attack_results?.results || analysis?.vulnerabilities || [],
            attack_suggestions: data.comprehensive_report.attack_results?.results || analysis?.attack_suggestions || [],
            payloads: analysis?.payloads || {},
            risk_assessment: {
              risk_level: data.comprehensive_report.risk_assessment.level || 'Low',
              risk_score: data.comprehensive_report.total_vulnerabilities || 0,
              risk_factors: analysis?.risk_assessment?.risk_factors || [],
              missing_security_headers: analysis?.risk_assessment?.missing_security_headers || 0,
              total_vulnerabilities: data.comprehensive_report.total_vulnerabilities || 0
            },
            security_headers: analysis?.security_headers || {
              present: [],
              missing: [],
              recommendations: []
            },
            recommendations: data.comprehensive_report.recommendations || analysis?.recommendations || []
          };
          setAnalysis(newAnalysis);
        }
        
        // Refresh session status for non-SQL attacks
        if (attackType !== 'SQL Injection' && sessionId) {
          const statusResponse = await fetch(`/api/ai/get-session-status?session_id=${sessionId}`);
          const statusData = await statusResponse.json();
          if (statusData.success) {
            setSessionStatus(statusData.status);
          }
        }
        
      } else {
        setError(`❌ Attack execution failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      setError('Failed to execute attack: ' + (err as Error).message);
      console.error('Attack execution error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    if (!severity) return 'default';
    switch (severity.toLowerCase()) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getSeverityIcon = (severity: string) => {
    if (!severity) return <InfoIcon />;
    switch (severity.toLowerCase()) {
      case 'critical': return <ErrorIcon />;
      case 'high': return <WarningIcon />;
      case 'medium': return <InfoIcon />;
      case 'low': return <CheckIcon />;
      default: return <InfoIcon />;
    }
  };

  const getRiskLevelColor = (level: string) => {
    if (!level) return '#9e9e9e';
    switch (level.toLowerCase()) {
      case 'critical': return '#f44336';
      case 'high': return '#ff9800';
      case 'medium': return '#ffc107';
      case 'low': return '#4caf50';
      case 'very low': return '#8bc34a';
      default: return '#9e9e9e';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <SecurityIcon color="primary" />
        Enhanced AI Website Analyzer
      </Typography>

      <Typography variant="body1" color="text.secondary" paragraph>
        Comprehensive AI-powered website vulnerability analysis with intelligent attack suggestions and payload generation.
      </Typography>

      {/* Input Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Target URL"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example.com"
                variant="outlined"
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleAnalyze}
                  disabled={loading || !targetUrl.trim()}
                  startIcon={loading ? <CircularProgress size={20} /> : <AssessmentIcon />}
                  sx={{ flex: 1 }}
                >
                  {loading ? 'Analyzing...' : 'Analyze Website'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleCreateSession}
                  disabled={loading || !targetUrl.trim()}
                  startIcon={<LaunchIcon />}
                >
                  Create Session
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error/Success Display */}
      {error && (
        <Alert 
          severity={error.startsWith('✅') ? 'success' : 'error'} 
          sx={{ mb: 3 }} 
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* Analysis Results */}
      {analysis && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">Analysis Results</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="Download Report">
                  <IconButton>
                    <DownloadIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Share Results">
                  <IconButton>
                    <ShareIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Risk Assessment */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>Risk Assessment</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Chip
                  label={analysis.risk_assessment.risk_level}
                  color={getSeverityColor(analysis.risk_assessment.risk_level)}
                  icon={getSeverityIcon(analysis.risk_assessment.risk_level)}
                  size="medium"
                  sx={{ fontSize: '1rem', height: '32px' }}
                />
                <Typography variant="body2" color="text.secondary">
                  Risk Score: {(analysis.risk_assessment.risk_score * 100).toFixed(1)}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={analysis.risk_assessment.risk_score * 100}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: '#e0e0e0',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: getRiskLevelColor(analysis.risk_assessment.risk_level)
                  }
                }}
              />
            </Box>

            {/* Quick Stats */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <BugIcon color="error" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4">{analysis.risk_assessment.total_vulnerabilities}</Typography>
                    <Typography variant="body2" color="text.secondary">Vulnerabilities</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <ShieldIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4">{analysis.risk_assessment.missing_security_headers}</Typography>
                    <Typography variant="body2" color="text.secondary">Missing Headers</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <WebIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4">{analysis.basic_info.status_code}</Typography>
                    <Typography variant="body2" color="text.secondary">Status Code</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center' }}>
                    <SpeedIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4">{analysis.basic_info.response_time.toFixed(2)}s</Typography>
                    <Typography variant="body2" color="text.secondary">Response Time</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                <Tab label="Vulnerabilities" />
                <Tab label="Attack Suggestions" />
                <Tab label="Payloads" />
                <Tab label="Technology Stack" />
                <Tab label="Security Headers" />
                <Tab label="Recommendations" />
              </Tabs>
            </Box>

            {/* Vulnerabilities Tab */}
            <TabPanel value={tabValue} index={0}>
              <Typography variant="h6" gutterBottom>Detected Vulnerabilities</Typography>
              {analysis.vulnerabilities.length > 0 ? (
                <List>
                  {analysis.vulnerabilities.map((vuln, index) => (
                    <Accordion key={index}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          {getSeverityIcon(vuln.severity)}
                          <Typography variant="h6">{vuln.type}</Typography>
                          <Chip
                            label={vuln.severity}
                            color={getSeverityColor(vuln.severity)}
                            size="small"
                          />
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Typography variant="body2" paragraph>{vuln.description}</Typography>
                        {vuln.location && (
                          <Typography variant="body2" color="text.secondary">
                            Location: {vuln.location}
                          </Typography>
                        )}
                        {vuln.payloads && vuln.payloads.length > 0 && (
                          <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle2" gutterBottom>Suggested Payloads:</Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                              {vuln.payloads.map((payload, idx) => (
                                <Chip
                                  key={idx}
                                  label={payload}
                                  size="small"
                                  variant="outlined"
                                  icon={<CodeIcon />}
                                />
                              ))}
                            </Box>
                          </Box>
                        )}
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </List>
              ) : (
                <Alert severity="success">No vulnerabilities detected</Alert>
              )}
            </TabPanel>

            {/* Attack Suggestions Tab */}
            <TabPanel value={tabValue} index={1}>
              <Typography variant="h6" gutterBottom>AI Attack Suggestions</Typography>
              {analysis.attack_suggestions.length > 0 ? (
                <Grid container spacing={2}>
                  {analysis.attack_suggestions.map((suggestion, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Typography variant="h6">{suggestion.attack_type}</Typography>
                            <Chip
                              label={suggestion.priority}
                              color={getSeverityColor(suggestion.priority)}
                              size="small"
                            />
                          </Box>
                          <Typography variant="body2" paragraph>{suggestion.description}</Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                              Success Probability: {(suggestion.success_probability * 100).toFixed(0)}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Est. Time: {suggestion.estimated_time}
                            </Typography>
                          </Box>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleExecuteAttack(suggestion.attack_type)}
                            disabled={!sessionId}
                            startIcon={<LaunchIcon />}
                          >
                            Execute Attack
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Alert severity="info">No attack suggestions available</Alert>
              )}
            </TabPanel>

            {/* Payloads Tab */}
            <TabPanel value={tabValue} index={2}>
              <Typography variant="h6" gutterBottom>Generated Payloads</Typography>
              {Object.keys(analysis.payloads).length > 0 ? (
                <Box>
                  {Object.entries(analysis.payloads).map(([attackType, payloads]) => (
                    <Accordion key={attackType}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6">{attackType} Payloads ({payloads.length})</Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {payloads.map((payload, index) => (
                            <Chip
                              key={index}
                              label={payload}
                              size="small"
                              variant="outlined"
                              icon={<CodeIcon />}
                              sx={{ fontFamily: 'monospace' }}
                            />
                          ))}
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              ) : (
                <Alert severity="info">No payloads generated</Alert>
              )}
            </TabPanel>

            {/* Technology Stack Tab */}
            <TabPanel value={tabValue} index={3}>
              <Typography variant="h6" gutterBottom>Technology Stack</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>Server Information</Typography>
                      <List dense>
                        <ListItem>
                          <ListItemIcon><WebIcon /></ListItemIcon>
                          <ListItemText primary="Web Server" secondary={analysis.technology_stack.web_server} />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon><CodeIcon /></ListItemIcon>
                          <ListItemText primary="Programming Language" secondary={analysis.technology_stack.programming_language} />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon><DataIcon /></ListItemIcon>
                          <ListItemText primary="Framework" secondary={analysis.technology_stack.framework} />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon><WebIcon /></ListItemIcon>
                          <ListItemText primary="CMS" secondary={analysis.technology_stack.cms} />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>JavaScript Libraries</Typography>
                      {analysis.technology_stack.javascript_libraries.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {analysis.technology_stack.javascript_libraries.map((lib, index) => (
                            <Chip key={index} label={lib} size="small" />
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">No JavaScript libraries detected</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Security Headers Tab */}
            <TabPanel value={tabValue} index={4}>
              <Typography variant="h6" gutterBottom>Security Headers Analysis</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="success.main">
                        Present Headers ({analysis.security_headers.present.length})
                      </Typography>
                      {analysis.security_headers.present.length > 0 ? (
                        <List dense>
                          {analysis.security_headers.present.map((header, index) => (
                            <ListItem key={index}>
                              <ListItemIcon>
                                {header.is_secure ? <CheckIcon color="success" /> : <WarningIcon color="warning" />}
                              </ListItemIcon>
                              <ListItemText
                                primary={header.header}
                                secondary={header.value}
                              />
                            </ListItem>
                          ))}
                        </List>
                      ) : (
                        <Typography variant="body2" color="text.secondary">No security headers present</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="error.main">
                        Missing Headers ({analysis.security_headers.missing.length})
                      </Typography>
                      {analysis.security_headers.missing.length > 0 ? (
                        <List dense>
                          {analysis.security_headers.missing.map((header, index) => (
                            <ListItem key={index}>
                              <ListItemIcon><ErrorIcon color="error" /></ListItemIcon>
                              <ListItemText primary={header} />
                            </ListItem>
                          ))}
                        </List>
                      ) : (
                        <Typography variant="body2" color="text.secondary">All security headers present</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Recommendations Tab */}
            <TabPanel value={tabValue} index={5}>
              <Typography variant="h6" gutterBottom>Security Recommendations</Typography>
              {analysis.recommendations.length > 0 ? (
                <List>
                  {analysis.recommendations.map((recommendation, index) => (
                    <ListItem key={index}>
                      <ListItemIcon><InfoIcon color="info" /></ListItemIcon>
                      <ListItemText primary={recommendation} />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Alert severity="info">No specific recommendations available</Alert>
              )}
            </TabPanel>
          </CardContent>
        </Card>
      )}

      {/* Session Status */}
      {sessionStatus && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Attack Session Status</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary">Session ID</Typography>
                <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>{sessionId}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary">Status</Typography>
                <Chip label={sessionStatus.status} color="success" size="small" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default EnhancedAIAnalyzer;
