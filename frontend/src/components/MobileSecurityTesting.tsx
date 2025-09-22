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
  Divider
} from '@mui/material';
import {
  Security as SecurityIcon,
  PhoneAndroid as AndroidIcon,
  PhoneIphone as IOSIcon,
  BugReport as BugIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  Upload as UploadIcon,
  PlayArrow as PlayIcon,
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
      id={`mobile-security-tabpanel-${index}`}
      aria-labelledby={`mobile-security-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface MobileSecurityTestingProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const MobileSecurityTesting: React.FC<MobileSecurityTestingProps> = ({ onShowNotification }) => {
  const [tabValue, setTabValue] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);

  // Form state
  const [appType, setAppType] = useState('android');
  const [appPath, setAppPath] = useState('');
  const [testCategories, setTestCategories] = useState(['storage', 'crypto', 'network']);
  const [deviceId, setDeviceId] = useState('');
  const [packageName, setPackageName] = useState('');
  const [deepAnalysis, setDeepAnalysis] = useState(true);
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
      setCurrentAttackId(`mobile_security_${Date.now()}`);
      setShowReportGenerator(true);
    }
  };

  const handleStartTest = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Mock results
      const mockResults = {
        success: true,
        vulnerabilities: {
          insecure_storage: [
            'SharedPreferences without encryption',
            'SQLite database without encryption'
          ],
          weak_cryptography: [
            'MD5 hash algorithm usage',
            'Weak random number generation'
          ],
          insecure_communication: [
            'HTTP instead of HTTPS',
            'Certificate pinning not implemented'
          ]
        },
        test_results: {
          static_analysis: {
            storage: { vulnerabilities: [], risk_level: 'High' },
            crypto: { vulnerabilities: [], risk_level: 'Critical' },
            network: { vulnerabilities: [], risk_level: 'High' }
          },
          dynamic_analysis: {
            runtime_behavior: 'Application analyzed for runtime vulnerabilities',
            memory_analysis: 'Memory usage patterns checked'
          }
        },
        summary: {
          total_vulnerabilities: 5,
          critical_count: 2,
          high_count: 3,
          risk_level: 'High'
        }
      };

      setResults(mockResults);
      onShowNotification('Mobile security test completed successfully', 'success');
    } catch (error) {
      onShowNotification('Mobile security test failed', 'error');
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
        <SecurityIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        Mobile Security Testing
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>📱 Mobile Security Testing:</strong> Comprehensive security analysis for Android and iOS applications. 
          Test for insecure storage, weak cryptography, insecure communication, and more.
        </Typography>
      </Alert>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="mobile security tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            icon={<AndroidIcon />} 
            label="Android Testing" 
            id="mobile-security-tab-0"
            aria-controls="mobile-security-tabpanel-0"
          />
          <Tab 
            icon={<IOSIcon />} 
            label="iOS Testing" 
            id="mobile-security-tab-1"
            aria-controls="mobile-security-tabpanel-1"
          />
          <Tab 
            icon={<BugIcon />} 
            label="Results" 
            id="mobile-security-tab-2"
            aria-controls="mobile-security-tabpanel-2"
          />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Application Type</InputLabel>
                <Select
                  value={appType}
                  onChange={(e) => setAppType(e.target.value)}
                  label="Application Type"
                >
                  <MenuItem value="android">Android APK</MenuItem>
                  <MenuItem value="ios">iOS IPA</MenuItem>
                  <MenuItem value="hybrid">Hybrid App (Cordova/PhoneGap)</MenuItem>
                  <MenuItem value="react_native">React Native</MenuItem>
                  <MenuItem value="flutter">Flutter</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Application File Path"
                value={appPath}
                onChange={(e) => setAppPath(e.target.value)}
                placeholder="/path/to/app.apk"
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Package Name"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                placeholder="com.example.app"
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Device ID (Optional)"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                placeholder="Device identifier"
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
                      checked={testCategories.includes('storage')}
                      onChange={handleTestCategoriesChange}
                      value="storage"
                    />
                  }
                  label="Insecure Storage"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('crypto')}
                      onChange={handleTestCategoriesChange}
                      value="crypto"
                    />
                  }
                  label="Weak Cryptography"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('network')}
                      onChange={handleTestCategoriesChange}
                      value="network"
                    />
                  }
                  label="Insecure Communication"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('auth')}
                      onChange={handleTestCategoriesChange}
                      value="auth"
                    />
                  }
                  label="Insecure Authentication"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('tampering')}
                      onChange={handleTestCategoriesChange}
                      value="tampering"
                    />
                  }
                  label="Code Tampering"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={testCategories.includes('reverse')}
                      onChange={handleTestCategoriesChange}
                      value="reverse"
                    />
                  }
                  label="Reverse Engineering"
                />
              </FormGroup>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={deepAnalysis}
                    onChange={(e) => setDeepAnalysis(e.target.checked)}
                  />
                }
                label="Deep Analysis"
                sx={{ mt: 2 }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<PlayIcon />}
              onClick={handleStartTest}
              disabled={isRunning || !appPath}
              size="large"
            >
              {isRunning ? 'Testing...' : 'Start Mobile Security Test'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              component="label"
            >
              Upload APK/IPA
              <input type="file" hidden accept=".apk,.ipa" />
            </Button>
          </Box>

          {isRunning && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" gutterBottom>
                Running mobile security analysis...
              </Typography>
              <LinearProgress />
            </Box>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            iOS Security Testing
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            iOS security testing includes analysis of:
          </Typography>
          <ul>
            <li>Keychain security and usage</li>
            <li>NSUserDefaults encryption</li>
            <li>File protection levels</li>
            <li>CommonCrypto implementation</li>
            <li>Secure Enclave usage</li>
            <li>App Transport Security (ATS) configuration</li>
          </ul>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          {results ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                Security Test Results
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Total Vulnerabilities
                      </Typography>
                      <Typography variant="h4">
                        {results.summary.total_vulnerabilities}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        Critical
                      </Typography>
                      <Typography variant="h4" color="error">
                        {results.summary.critical_count}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Typography color="textSecondary" gutterBottom>
                        High
                      </Typography>
                      <Typography variant="h4" color="warning.main">
                        {results.summary.high_count}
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
                Vulnerability Details
              </Typography>
              
              {Object.entries(results.vulnerabilities).map(([category, vulns]) => (
                <Accordion key={category}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                      {category.replace('_', ' ')} ({Array.isArray(vulns) ? vulns.length : 0})
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {Array.isArray(vulns) && vulns.map((vuln, index) => (
                      <Box key={index} sx={{ mb: 1 }}>
                        <Typography variant="body2">
                          • {vuln}
                        </Typography>
                      </Box>
                    ))}
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          ) : (
            <Box textAlign="center" py={4}>
              <SecurityIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No test results available
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Run a mobile security test to see results here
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

export default MobileSecurityTesting;
