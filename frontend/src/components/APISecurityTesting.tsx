import React, { useState } from 'react';
import AttackReportGenerator from './AttackReportGenerator';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Security as SecurityIcon,
  Api as ApiIcon,
  BugReport as BugIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Http as HttpIcon,
  Lock as LockIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';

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
      id={`api-security-tabpanel-${index}`}
      aria-labelledby={`api-security-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface APISecurityTestingProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const APISecurityTesting: React.FC<APISecurityTestingProps> = ({ onShowNotification }) => {
  const [tabValue, setTabValue] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);

  // Form state
  const [apiBaseUrl, setApiBaseUrl] = useState('');
  const [apiType, setApiType] = useState('rest');
  const [authType, setAuthType] = useState('none');
  const [testCategories, setTestCategories] = useState(['auth', 'authorization', 'injection']);
  const [testIntensity, setTestIntensity] = useState('medium');
  const [customHeaders, setCustomHeaders] = useState('{}');
  const [userAgent, setUserAgent] = useState('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
  const [showReportGenerator, setShowReportGenerator] = useState(false);
  const [currentAttackId, setCurrentAttackId] = useState<string | null>(null);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleTestCategoriesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const checked = event.target.checked;
    
    if (checked) {
      setTestCategories(prev => [...prev, value]);
    } else {
      setTestCategories(prev => prev.filter(item => item !== value));
    }
  };

  const handleGenerateReport = () => {
    if (results) {
      setCurrentAttackId(`api_security_${Date.now()}`);
      setShowReportGenerator(true);
    }
  };

  const handleStartTest = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Mock results
      const mockResults = {
        success: true,
        waf_type_detected: 'Cloudflare',
        bypass_results: {
          successful_bypasses: [
            { technique: 'encoding', attack_type: 'sql_injection', payload: "' OR '1'='1' --" },
            { technique: 'case_variation', attack_type: 'xss', payload: "<ScRiPt>alert('XSS')</ScRiPt>" }
          ],
          waf_signatures_detected: ['Cloudflare Ray ID', 'CF-Cache-Status'],
          bypass_techniques_used: ['encoding', 'case_variation', 'comment_injection'],
          vulnerabilities_exposed: ['SQL Injection', 'XSS', 'Authentication Bypass']
        },
        test_results: {
          encoding: {
            technique: 'encoding',
            tests_performed: 20,
            successful_bypasses: 3,
            failed_bypasses: 17,
            bypass_details: []
          },
          case_variation: {
            technique: 'case_variation',
            tests_performed: 15,
            successful_bypasses: 2,
            failed_bypasses: 13,
            bypass_details: []
          }
        },
        analysis_results: {
          total_tests: 35,
          successful_bypasses: 5,
          failed_bypasses: 30,
          success_rate: 14.3,
          technique_effectiveness: {
            encoding: 15.0,
            case_variation: 13.3
          },
          most_effective_technique: 'encoding',
          recommendations: [
            'Most effective bypass technique: encoding',
            'Test with different HTTP methods (GET, POST, PUT, DELETE)',
            'Try different parameter names and values'
          ]
        },
        summary: {
          total_bypasses_found: 5,
          waf_signatures_detected: 2,
          techniques_used: 3,
          vulnerabilities_exposed: 3,
          risk_level: 'Medium'
        }
      };

      setResults(mockResults);
      onShowNotification('API security test completed successfully', 'success');
    } catch (error) {
      onShowNotification('API security test failed', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'error';
      case 'High': return 'warning';
      case 'Medium': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        <ApiIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        API Security Testing
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>🌐 API Security Testing:</strong> Comprehensive security testing for REST, GraphQL, and OAuth APIs. 
          Test for authentication bypass, authorization flaws, injection vulnerabilities, and more.
        </Typography>
      </Alert>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="api security tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            icon={<HttpIcon />} 
            label="REST API Testing" 
            id="api-security-tab-0"
            aria-controls="api-security-tabpanel-0"
          />
          <Tab 
            icon={<LockIcon />} 
            label="GraphQL Testing" 
            id="api-security-tab-1"
            aria-controls="api-security-tabpanel-1"
          />
          <Tab 
            icon={<BugIcon />} 
            label="Results" 
            id="api-security-tab-2"
            aria-controls="api-security-tabpanel-2"
          />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="API Base URL"
                value={apiBaseUrl}
                onChange={(e) => setApiBaseUrl(e.target.value)}
                placeholder="https://api.example.com"
                sx={{ mb: 2 }}
              />

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>API Type</InputLabel>
                <Select
                  value={apiType}
                  onChange={(e) => setApiType(e.target.value)}
                  label="API Type"
                >
                  <MenuItem value="rest">REST API</MenuItem>
                  <MenuItem value="graphql">GraphQL API</MenuItem>
                  <MenuItem value="soap">SOAP API</MenuItem>
                  <MenuItem value="mixed">Mixed API Types</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Authentication Type</InputLabel>
                <Select
                  value={authType}
                  onChange={(e) => setAuthType(e.target.value)}
                  label="Authentication Type"
                >
                  <MenuItem value="none">No Authentication</MenuItem>
                  <MenuItem value="basic">Basic Authentication</MenuItem>
                  <MenuItem value="bearer">Bearer Token</MenuItem>
                  <MenuItem value="jwt">JWT Token</MenuItem>
                  <MenuItem value="oauth2">OAuth 2.0</MenuItem>
                  <MenuItem value="api_key">API Key</MenuItem>
                  <MenuItem value="custom">Custom Authentication</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="User Agent"
                value={userAgent}
                onChange={(e) => setUserAgent(e.target.value)}
                sx={{ mb: 2 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Test Categories
              </Typography>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('auth')}
                      onChange={handleTestCategoriesChange}
                      value="auth"
                    />
                  }
                  label="Authentication Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('authorization')}
                      onChange={handleTestCategoriesChange}
                      value="authorization"
                    />
                  }
                  label="Authorization Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('injection')}
                      onChange={handleTestCategoriesChange}
                      value="injection"
                    />
                  }
                  label="Injection Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('business_logic')}
                      onChange={handleTestCategoriesChange}
                      value="business_logic"
                    />
                  }
                  label="Business Logic Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('data_exposure')}
                      onChange={handleTestCategoriesChange}
                      value="data_exposure"
                    />
                  }
                  label="Data Exposure Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('rate_limiting')}
                      onChange={handleTestCategoriesChange}
                      value="rate_limiting"
                    />
                  }
                  label="Rate Limiting Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('cors')}
                      onChange={handleTestCategoriesChange}
                      value="cors"
                    />
                  }
                  label="CORS Testing"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('jwt')}
                      onChange={handleTestCategoriesChange}
                      value="jwt"
                    />
                  }
                  label="JWT Security Testing"
                />
              </FormGroup>

              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Test Intensity</InputLabel>
                <Select
                  value={testIntensity}
                  onChange={(e) => setTestIntensity(e.target.value)}
                  label="Test Intensity"
                >
                  <MenuItem value="low">Low (Basic tests)</MenuItem>
                  <MenuItem value="medium">Medium (Standard tests)</MenuItem>
                  <MenuItem value="high">High (Advanced tests)</MenuItem>
                  <MenuItem value="extreme">Extreme (All possible tests)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<PlayIcon />}
              onClick={handleStartTest}
              disabled={isRunning || !apiBaseUrl}
              size="large"
            >
              {isRunning ? 'Testing...' : 'Start API Security Test'}
            </Button>
          </Box>

          {isRunning && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" gutterBottom>
                Running API security analysis...
              </Typography>
              <LinearProgress />
            </Box>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            GraphQL Security Testing
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            GraphQL security testing includes:
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon><SecurityIcon /></ListItemIcon>
              <ListItemText primary="Query depth analysis" secondary="Prevent deep query attacks" />
            </ListItem>
            <ListItem>
              <ListItemIcon><SecurityIcon /></ListItemIcon>
              <ListItemText primary="Field complexity analysis" secondary="Detect resource-intensive queries" />
            </ListItem>
            <ListItem>
              <ListItemIcon><SecurityIcon /></ListItemIcon>
              <ListItemText primary="Introspection queries" secondary="Test for information disclosure" />
            </ListItem>
            <ListItem>
              <ListItemIcon><SecurityIcon /></ListItemIcon>
              <ListItemText primary="Schema poisoning" secondary="Test for malicious schema modifications" />
            </ListItem>
          </List>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          {results ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                API Security Test Results
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        WAF Detected
                      </Typography>
                      <Typography variant="h6">
                        {results.waf_type_detected}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Bypasses Found
                      </Typography>
                      <Typography variant="h4">
                        {results.summary.total_bypasses_found}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Success Rate
                      </Typography>
                      <Typography variant="h6">
                        {results.analysis_results.success_rate.toFixed(1)}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Risk Level
                      </Typography>
                      <Chip 
                        label={results.summary.risk_level} 
                        color={getSeverityColor(results.summary.risk_level)}
                        size="medium"
                      />
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Typography variant="h6" gutterBottom>
                Successful Bypasses
              </Typography>
              
              <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Technique</TableCell>
                      <TableCell>Attack Type</TableCell>
                      <TableCell>Payload</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.bypass_results.successful_bypasses.map((bypass: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{bypass.technique}</TableCell>
                        <TableCell>{bypass.attack_type}</TableCell>
                        <TableCell>
                          <code style={{ fontSize: '0.8em' }}>
                            {bypass.payload}
                          </code>
                        </TableCell>
                        <TableCell>
                          <Chip label="Success" color="success" size="small" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="h6" gutterBottom>
                Recommendations
              </Typography>
              
              <List>
                {results.analysis_results.recommendations.map((rec: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon><CheckIcon color="primary" /></ListItemIcon>
                    <ListItemText primary={rec} />
                  </ListItem>
                ))}
              </List>
            </Box>
          ) : (
            <Box textAlign="center" py={4}>
              <ApiIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No test results available
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Run an API security test to see results here
              </Typography>
            </Box>
          )}
        </TabPanel>
      </Paper>
      
      {/* Report Generator */}
      {showReportGenerator && currentAttackId && (
        <AttackReportGenerator 
          attackId={currentAttackId}
          onClose={() => {
            setShowReportGenerator(false);
            setCurrentAttackId(null);
          }}
        />
      )}
    </Box>
  );
};

export default APISecurityTesting;
