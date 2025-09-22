/**
 * AI Security Assistant - Frontend component for AI-powered security testing
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  CircularProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Search as SearchIcon,
  Lightbulb as LightbulbIcon,
  Security as SecurityIcon,
  BugReport as BugReportIcon,
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
  ExpandMore as ExpandMoreIcon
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
      id={`ai-tabpanel-${index}`}
      aria-labelledby={`ai-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AISecurityAssistant: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [target, setTarget] = useState('');
  const [attackType, setAttackType] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [guidance, setGuidance] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [payloads, setPayloads] = useState<string[]>([]);
  const [vulnerabilities] = useState<any>(null);
  const [references, setReferences] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  const [statistics, setStatistics] = useState<any>(null);
  const [threats, setThreats] = useState<any[]>([]);
  const [trends, setTrends] = useState<any>(null);

  useEffect(() => {
    loadStatistics();
    loadLatestThreats();
    loadSecurityTrends();
  }, []);

  const loadStatistics = async () => {
    try {
      const response = await fetch('/api/ai/get-statistics');
      const data = await response.json();
      if (data.success) {
        setStatistics(data.statistics);
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const loadLatestThreats = async () => {
    try {
      const response = await fetch('/api/ai/get-latest-threats?limit=5');
      const data = await response.json();
      if (data.success) {
        setThreats(data.threats);
      }
    } catch (error) {
      console.error('Error loading threats:', error);
    }
  };

  const loadSecurityTrends = async () => {
    try {
      const response = await fetch('/api/ai/get-security-trends');
      const data = await response.json();
      if (data.success) {
        setTrends(data.trends);
      }
    } catch (error) {
      console.error('Error loading trends:', error);
    }
  };

  const analyzeTarget = async () => {
    if (!target) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-target', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: { host: target, port: 80 } })
      });
      const data = await response.json();
      if (data.success) {
        setAnalysis(data.analysis);
      }
    } catch (error) {
      console.error('Error analyzing target:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAttackGuidance = async () => {
    if (!attackType || !target) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/get-attack-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          attack_type: attackType, 
          target: { host: target, port: 80 } 
        })
      });
      const data = await response.json();
      if (data.success) {
        setGuidance(data.guidance);
      }
    } catch (error) {
      console.error('Error getting guidance:', error);
    } finally {
      setLoading(false);
    }
  };

  const predictSuccess = async () => {
    if (!attackType || !target) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/predict-success', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          attack_config: { 
            type: attackType, 
            target: { host: target, port: 80 },
            request_count: 50,
            concurrent_requests: 5
          }
        })
      });
      const data = await response.json();
      if (data.success) {
        setPrediction(data.prediction);
      }
    } catch (error) {
      console.error('Error predicting success:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePayloads = async () => {
    if (!attackType || !target) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/generate-payloads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          attack_type: attackType, 
          target_info: { host: target, port: 80 },
          count: 10
        })
      });
      const data = await response.json();
      if (data.success) {
        setPayloads(data.payloads);
      }
    } catch (error) {
      console.error('Error generating payloads:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchReferences = async () => {
    if (!query) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/search-reference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await response.json();
      if (data.success) {
        setReferences(data.references);
      }
    } catch (error) {
      console.error('Error searching references:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    if (!analysis && !guidance && !prediction) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          attack_data: {
            type: attackType,
            target: { host: target, port: 80 },
            results: {
              analysis,
              guidance,
              prediction,
              vulnerabilities
            }
          }
        })
      });
      const data = await response.json();
      if (data.success) {
        setReport(data.report);
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        <PsychologyIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        AI Security Assistant
      </Typography>
      
      <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
        <Tab label="Target Analysis" icon={<SearchIcon />} />
        <Tab label="Attack Guidance" icon={<LightbulbIcon />} />
        <Tab label="Success Prediction" icon={<TrendingUpIcon />} />
        <Tab label="Payload Generation" icon={<BugReportIcon />} />
        <Tab label="Reference Search" icon={<AssessmentIcon />} />
        <Tab label="AI Report" icon={<SecurityIcon />} />
      </Tabs>

      {/* Target Analysis Tab */}
      <TabPanel value={activeTab} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Target Analysis
                </Typography>
                <TextField
                  fullWidth
                  label="Target URL/Host"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="https://example.com or 192.168.1.1"
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  onClick={analyzeTarget}
                  disabled={loading || !target}
                  startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                >
                  Analyze Target
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            {analysis && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Analysis Results
                  </Typography>
                  {analysis.suggested_attacks && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Suggested Attacks:
                      </Typography>
                      {analysis.suggested_attacks.map((attack: string, index: number) => (
                        <Chip key={index} label={attack} sx={{ mr: 1, mb: 1 }} />
                      ))}
                    </Box>
                  )}
                  {analysis.success_probability && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Success Probability: {(analysis.success_probability * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </TabPanel>

      {/* Attack Guidance Tab */}
      <TabPanel value={activeTab} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Attack Guidance
                </Typography>
                <TextField
                  fullWidth
                  label="Attack Type"
                  value={attackType}
                  onChange={(e) => setAttackType(e.target.value)}
                  placeholder="XSS, SQL Injection, etc."
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="https://example.com"
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  onClick={getAttackGuidance}
                  disabled={loading || !attackType || !target}
                  startIcon={loading ? <CircularProgress size={20} /> : <LightbulbIcon />}
                >
                  Get Guidance
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            {guidance && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Attack Guidance
                  </Typography>
                  {guidance.best_payloads && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Best Payloads:
                      </Typography>
                      {guidance.best_payloads.slice(0, 3).map((payload: string, index: number) => (
                        <Chip key={index} label={payload} sx={{ mr: 1, mb: 1 }} />
                      ))}
                    </Box>
                  )}
                  {guidance.success_tips && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Success Tips:
                      </Typography>
                      <List dense>
                        {guidance.success_tips.map((tip: string, index: number) => (
                          <ListItem key={index}>
                            <ListItemText primary={tip} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </TabPanel>

      {/* Success Prediction Tab */}
      <TabPanel value={activeTab} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Success Prediction
                </Typography>
                <TextField
                  fullWidth
                  label="Attack Type"
                  value={attackType}
                  onChange={(e) => setAttackType(e.target.value)}
                  placeholder="XSS, SQL Injection, etc."
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="https://example.com"
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  onClick={predictSuccess}
                  disabled={loading || !attackType || !target}
                  startIcon={loading ? <CircularProgress size={20} /> : <TrendingUpIcon />}
                >
                  Predict Success
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            {prediction && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Prediction Results
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Success Probability: {(prediction.success_probability * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="subtitle2" gutterBottom>
                      Confidence Level: {(prediction.confidence_level * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="subtitle2" gutterBottom>
                      Risk Level: {prediction.risk_level}
                    </Typography>
                  </Box>
                  {prediction.recommendations && (
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Recommendations:
                      </Typography>
                      <List dense>
                        {prediction.recommendations.map((rec: string, index: number) => (
                          <ListItem key={index}>
                            <ListItemText primary={rec} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </TabPanel>

      {/* Payload Generation Tab */}
      <TabPanel value={activeTab} index={3}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Payload Generation
                </Typography>
                <TextField
                  fullWidth
                  label="Attack Type"
                  value={attackType}
                  onChange={(e) => setAttackType(e.target.value)}
                  placeholder="XSS, SQL Injection, etc."
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="https://example.com"
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  onClick={generatePayloads}
                  disabled={loading || !attackType || !target}
                  startIcon={loading ? <CircularProgress size={20} /> : <BugReportIcon />}
                >
                  Generate Payloads
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            {payloads.length > 0 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Generated Payloads
                  </Typography>
                  <List dense>
                    {payloads.map((payload, index) => (
                      <ListItem key={index}>
                        <ListItemText 
                          primary={payload}
                          sx={{ 
                            fontFamily: 'monospace',
                            fontSize: '0.875rem',
                            wordBreak: 'break-all'
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </TabPanel>

      {/* Reference Search Tab */}
      <TabPanel value={activeTab} index={4}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Reference Search
                </Typography>
                <TextField
                  fullWidth
                  label="Search Query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="XSS, SQL Injection, OWASP, etc."
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  onClick={searchReferences}
                  disabled={loading || !query}
                  startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                >
                  Search References
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            {references && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Search Results
                  </Typography>
                  {references.sources && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Sources:
                      </Typography>
                      {references.sources.map((source: any, index: number) => (
                        <Box key={index} sx={{ mb: 1 }}>
                          <Typography variant="body2" component="a" href={source.url} target="_blank" rel="noopener noreferrer">
                            {source.title}
                          </Typography>
                          <Typography variant="caption" display="block">
                            {source.description}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </TabPanel>

      {/* AI Report Tab */}
      <TabPanel value={activeTab} index={5}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  AI Report Generation
                </Typography>
                <Button
                  variant="contained"
                  onClick={generateReport}
                  disabled={loading || (!analysis && !guidance && !prediction)}
                  startIcon={loading ? <CircularProgress size={20} /> : <SecurityIcon />}
                  sx={{ mb: 2 }}
                >
                  Generate AI Report
                </Button>
                {report && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      AI-Generated Report
                    </Typography>
                    <Paper sx={{ p: 2, mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Report ID: {report.report_id}
                      </Typography>
                      <Typography variant="subtitle2" gutterBottom>
                        Generated: {new Date(report.timestamp).toLocaleString()}
                      </Typography>
                    </Paper>
                    {report.sections && (
                      <Box>
                        {Object.entries(report.sections).map(([sectionName, sectionData]: [string, any]) => (
                          <Accordion key={sectionName}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                              <Typography variant="h6">{sectionName.replace('_', ' ').toUpperCase()}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                              <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem' }}>
                                {JSON.stringify(sectionData, null, 2)}
                              </pre>
                            </AccordionDetails>
                          </Accordion>
                        ))}
                      </Box>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Statistics and Trends */}
      {statistics && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            AI Statistics & Trends
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Latest Threats
                  </Typography>
                  {threats.map((threat, index) => (
                    <Box key={index} sx={{ mb: 2 }}>
                      <Typography variant="subtitle2">
                        {threat.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Severity: {threat.severity} | {threat.date}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Security Trends
                  </Typography>
                  {trends && trends.top_vulnerabilities && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Top Vulnerabilities:
                      </Typography>
                      {trends.top_vulnerabilities.map((vuln: string, index: number) => (
                        <Chip key={index} label={vuln} sx={{ mr: 1, mb: 1 }} />
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default AISecurityAssistant;
