import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider
} from '@mui/material';
import {
  Security as SecurityIcon,
  BugReport as BugIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Http as HttpIcon,
  Shield as ShieldIcon
} from '@mui/icons-material';

interface WAFBypassTestingProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const WAFBypassTesting: React.FC<WAFBypassTestingProps> = ({ onShowNotification }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);

  // Form state
  const [targetUrl, setTargetUrl] = useState('');
  const [wafType, setWafType] = useState('auto');
  const [attackPayloads, setAttackPayloads] = useState(['sql_injection', 'xss', 'command_injection']);
  const [bypassTechniques, setBypassTechniques] = useState(['encoding', 'case_variation', 'comment_injection']);
  const [testIntensity, setTestIntensity] = useState('medium');
  const [customHeaders, setCustomHeaders] = useState('{}');
  const [userAgent, setUserAgent] = useState('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

  const handleAttackPayloadsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const checked = event.target.checked;
    
    if (checked) {
      setAttackPayloads(prev => [...prev, value]);
    } else {
      setAttackPayloads(prev => prev.filter(item => item !== value));
    }
  };

  const handleBypassTechniquesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const checked = event.target.checked;
    
    if (checked) {
      setBypassTechniques(prev => [...prev, value]);
    } else {
      setBypassTechniques(prev => prev.filter(item => item !== value));
    }
  };

  const handleStartTest = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 6000));

      // Mock results
      const mockResults = {
        success: true,
        waf_type_detected: 'Cloudflare',
        bypass_results: {
          successful_bypasses: [
            { technique: 'encoding', attack_type: 'sql_injection', payload: "' OR '1'='1' --" },
            { technique: 'case_variation', attack_type: 'xss', payload: "<ScRiPt>alert('XSS')</ScRiPt>" },
            { technique: 'comment_injection', attack_type: 'command_injection', payload: "'; DROP TABLE users; --" }
          ],
          waf_signatures_detected: ['CF-Ray', 'CF-Cache-Status', 'CF-Request-ID'],
          bypass_techniques_used: ['encoding', 'case_variation', 'comment_injection', 'parameter_pollution'],
          vulnerabilities_exposed: ['SQL Injection', 'XSS', 'Command Injection', 'Authentication Bypass']
        },
        test_results: {
          encoding: {
            technique: 'encoding',
            tests_performed: 25,
            successful_bypasses: 4,
            failed_bypasses: 21,
            bypass_details: [
              {
                attack_type: 'sql_injection',
                payload: "' OR '1'='1' --",
                method: 'GET/POST',
                status_code: 200,
                response_length: 1024
              }
            ]
          },
          case_variation: {
            technique: 'case_variation',
            tests_performed: 20,
            successful_bypasses: 3,
            failed_bypasses: 17,
            bypass_details: [
              {
                attack_type: 'xss',
                payload: "<ScRiPt>alert('XSS')</ScRiPt>",
                method: 'GET/POST',
                status_code: 200,
                response_length: 856
              }
            ]
          },
          comment_injection: {
            technique: 'comment_injection',
            tests_performed: 15,
            successful_bypasses: 2,
            failed_bypasses: 13,
            bypass_details: [
              {
                attack_type: 'command_injection',
                payload: "'; DROP TABLE users; --",
                method: 'GET/POST',
                status_code: 200,
                response_length: 2048
              }
            ]
          }
        },
        analysis_results: {
          total_tests: 60,
          successful_bypasses: 9,
          failed_bypasses: 51,
          success_rate: 15.0,
          technique_effectiveness: {
            encoding: 16.0,
            case_variation: 15.0,
            comment_injection: 13.3
          },
          most_effective_technique: 'encoding',
          recommendations: [
            'Most effective bypass technique: encoding',
            'WAF-specific bypasses for Cloudflare should be tested',
            'Test with different HTTP methods (GET, POST, PUT, DELETE)',
            'Try different parameter names and values',
            'Use different User-Agent strings',
            'Test with different content types'
          ]
        },
        summary: {
          total_bypasses_found: 9,
          waf_signatures_detected: 3,
          techniques_used: 4,
          vulnerabilities_exposed: 4,
          risk_level: 'High'
        }
      };

      setResults(mockResults);
      onShowNotification('WAF bypass test completed successfully', 'success');
    } catch (error) {
      onShowNotification('WAF bypass test failed', 'error');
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
        <ShieldIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        WAF Bypass Testing
      </Typography>
      
      <Alert severity="warning" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>🛡️ WAF Bypass Testing:</strong> Advanced Web Application Firewall bypass techniques and testing. 
          Test for encoding bypasses, case variations, comment injection, and more evasion techniques.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Target Configuration
            </Typography>
            
            <TextField
              fullWidth
              label="Target URL"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://target-website.com"
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>WAF Type</InputLabel>
              <Select
                value={wafType}
                onChange={(e) => setWafType(e.target.value)}
                label="WAF Type"
              >
                <MenuItem value="auto">Auto-detect</MenuItem>
                <MenuItem value="cloudflare">Cloudflare</MenuItem>
                <MenuItem value="aws_waf">AWS WAF</MenuItem>
                <MenuItem value="akamai">Akamai</MenuItem>
                <MenuItem value="imperva">Imperva</MenuItem>
                <MenuItem value="f5">F5 BIG-IP</MenuItem>
                <MenuItem value="barracuda">Barracuda</MenuItem>
                <MenuItem value="generic">Generic WAF</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="User Agent"
              value={userAgent}
              onChange={(e) => setUserAgent(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Custom Headers (JSON)"
              value={customHeaders}
              onChange={(e) => setCustomHeaders(e.target.value)}
              placeholder='{"X-Custom-Header": "value"}'
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Test Intensity</InputLabel>
              <Select
                value={testIntensity}
                onChange={(e) => setTestIntensity(e.target.value)}
                label="Test Intensity"
              >
                <MenuItem value="low">Low (Basic bypasses)</MenuItem>
                <MenuItem value="medium">Medium (Standard bypasses)</MenuItem>
                <MenuItem value="high">High (Advanced bypasses)</MenuItem>
                <MenuItem value="extreme">Extreme (All possible bypasses)</MenuItem>
              </Select>
            </FormControl>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Attack Payloads
            </Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('sql_injection')}
                    onChange={handleAttackPayloadsChange}
                    value="sql_injection"
                  />
                }
                label="SQL Injection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('xss')}
                    onChange={handleAttackPayloadsChange}
                    value="xss"
                  />
                }
                label="Cross-Site Scripting (XSS)"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('command_injection')}
                    onChange={handleAttackPayloadsChange}
                    value="command_injection"
                  />
                }
                label="Command Injection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('ldap_injection')}
                    onChange={handleAttackPayloadsChange}
                    value="ldap_injection"
                  />
                }
                label="LDAP Injection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('xpath_injection')}
                    onChange={handleAttackPayloadsChange}
                    value="xpath_injection"
                  />
                }
                label="XPath Injection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('xxe')}
                    onChange={handleAttackPayloadsChange}
                    value="xxe"
                  />
                }
                label="XML External Entity (XXE)"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('ssti')}
                    onChange={handleAttackPayloadsChange}
                    value="ssti"
                  />
                }
                label="Server-Side Template Injection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={attackPayloads.includes('rce')}
                    onChange={handleAttackPayloadsChange}
                    value="rce"
                  />
                }
                label="Remote Code Execution"
              />
            </FormGroup>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>
              Bypass Techniques
            </Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('encoding')}
                    onChange={handleBypassTechniquesChange}
                    value="encoding"
                  />
                }
                label="Character Encoding"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('case_variation')}
                    onChange={handleBypassTechniquesChange}
                    value="case_variation"
                  />
                }
                label="Case Variation"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('comment_injection')}
                    onChange={handleBypassTechniquesChange}
                    value="comment_injection"
                  />
                }
                label="Comment Injection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('parameter_pollution')}
                    onChange={handleBypassTechniquesChange}
                    value="parameter_pollution"
                  />
                }
                label="Parameter Pollution"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('unicode_normalization')}
                    onChange={handleBypassTechniquesChange}
                    value="unicode_normalization"
                  />
                }
                label="Unicode Normalization"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('chunked_encoding')}
                    onChange={handleBypassTechniquesChange}
                    value="chunked_encoding"
                  />
                }
                label="Chunked Encoding"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('http_method_override')}
                    onChange={handleBypassTechniquesChange}
                    value="http_method_override"
                  />
                }
                label="HTTP Method Override"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={bypassTechniques.includes('header_injection')}
                    onChange={handleBypassTechniquesChange}
                    value="header_injection"
                  />
                }
                label="Header Injection"
              />
            </FormGroup>
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Button
          variant="contained"
          startIcon={<PlayIcon />}
          onClick={handleStartTest}
          disabled={isRunning || !targetUrl}
          size="large"
        >
          {isRunning ? 'Testing...' : 'Start WAF Bypass Test'}
        </Button>

        {isRunning && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" gutterBottom>
              Running WAF bypass tests...
            </Typography>
            <LinearProgress />
          </Box>
        )}
      </Box>

      {results && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            WAF Bypass Test Results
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

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Successful Bypasses</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Technique</TableCell>
                      <TableCell>Attack Type</TableCell>
                      <TableCell>Payload</TableCell>
                      <TableCell>Status Code</TableCell>
                      <TableCell>Response Length</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.bypass_results.successful_bypasses.map((bypass: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Chip label={bypass.technique} color="primary" size="small" />
                        </TableCell>
                        <TableCell>{bypass.attack_type}</TableCell>
                        <TableCell>
                          <code style={{ fontSize: '0.8em' }}>
                            {bypass.payload}
                          </code>
                        </TableCell>
                        <TableCell>{bypass.status_code || 'N/A'}</TableCell>
                        <TableCell>{bypass.response_length || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Technique Effectiveness</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Technique</TableCell>
                      <TableCell>Tests Performed</TableCell>
                      <TableCell>Successful Bypasses</TableCell>
                      <TableCell>Failed Bypasses</TableCell>
                      <TableCell>Success Rate</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(results.test_results).map(([technique, data]: [string, any]) => (
                      <TableRow key={technique}>
                        <TableCell>{technique}</TableCell>
                        <TableCell>{data.tests_performed}</TableCell>
                        <TableCell>{data.successful_bypasses}</TableCell>
                        <TableCell>{data.failed_bypasses}</TableCell>
                        <TableCell>
                          {((data.successful_bypasses / data.tests_performed) * 100).toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">WAF Signatures Detected</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {results.bypass_results.waf_signatures_detected.map((signature: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon><ShieldIcon color="primary" /></ListItemIcon>
                    <ListItemText primary={signature} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Recommendations</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {results.analysis_results.recommendations.map((rec: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon><CheckIcon color="primary" /></ListItemIcon>
                    <ListItemText primary={rec} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        </Box>
      )}
    </Box>
  );
};

export default WAFBypassTesting;
