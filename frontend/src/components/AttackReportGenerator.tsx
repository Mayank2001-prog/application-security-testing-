import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
  Tabs,
  Tab
} from '@mui/material';
import {
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  Description as JsonIcon,
  BugReport as BugIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { apiService } from '../services/apiService';

interface AttackReport {
  attack_info: {
    id: string;
    type: string;
    target: any;
    params: any;
    start_time: number;
    end_time: number;
    status: string;
  };
  results: {
    success: boolean;
    vulnerabilities?: any;
    test_results?: any;
    summary?: any;
    recommendations?: string[];
    analysis_results?: any;
    bypass_results?: any;
    scan_results?: any;
  };
  generated_at: number;
  generated_by: string;
}

interface AttackReportGeneratorProps {
  attackId?: string;
  onClose?: () => void;
}

const AttackReportGenerator: React.FC<AttackReportGeneratorProps> = ({ 
  attackId, 
  onClose 
}) => {
  const [report, setReport] = useState<AttackReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  useEffect(() => {
    if (attackId) {
      generateReport(attackId);
    }
  }, [attackId]);

  const generateReport = async (id: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/attack-report/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setReport(data.data);
        setReportDialogOpen(true);
      } else {
        setError(data.error || 'Failed to generate report');
      }
    } catch (err) {
      setError('Error generating report');
      console.error('Report generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (format: 'json' | 'pdf' = 'json') => {
    if (!report) return;
    
    try {
      const response = await fetch(`/api/attack-report/${report.attack_info.id}/download?format=${format}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attack_report_${report.attack_info.id}_${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setError('Failed to download report');
      }
    } catch (err) {
      setError('Error downloading report');
      console.error('Download error:', err);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'running': return 'info';
      case 'failed': return 'error';
      case 'stopped': return 'warning';
      default: return 'default';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const renderAttackInfo = () => (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          <SecurityIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Attack Information
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">
              Attack ID: <strong>{report?.attack_info.id}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Type: <strong>{report?.attack_info.type}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Status: 
              <Chip 
                label={report?.attack_info.status} 
                color={getStatusColor(report?.attack_info.status || '') as any}
                size="small" 
                sx={{ ml: 1 }}
              />
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">
              Start Time: <strong>{formatTimestamp(report?.attack_info.start_time || 0)}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              End Time: <strong>{formatTimestamp(report?.attack_info.end_time || 0)}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Generated: <strong>{formatTimestamp(report?.generated_at || 0)}</strong>
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderTargetInfo = () => (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Target Information
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">
              Host: <strong>{report?.attack_info.target?.host || 'N/A'}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Port: <strong>{report?.attack_info.target?.port || 'N/A'}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Path: <strong>{report?.attack_info.target?.path || 'N/A'}</strong>
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">
              SSL: <strong>{report?.attack_info.target?.use_ssl ? 'Yes' : 'No'}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Protocol: <strong>{report?.attack_info.target?.use_ssl ? 'HTTPS' : 'HTTP'}</strong>
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderVulnerabilities = () => {
    if (!report?.results?.vulnerabilities) return null;

    const vulnerabilities = report.results.vulnerabilities;
    const vulnEntries = Object.entries(vulnerabilities);

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <BugIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Vulnerabilities Found
          </Typography>
          {vulnEntries.map(([category, vulns]: [string, any]) => (
            <Accordion key={category} sx={{ mb: 1 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">
                  {category.replace(/_/g, ' ').toUpperCase()} 
                  <Chip 
                    label={Array.isArray(vulns) ? vulns.length : 0} 
                    size="small" 
                    sx={{ ml: 1 }}
                  />
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                {Array.isArray(vulns) && vulns.length > 0 ? (
                  <List dense>
                    {vulns.map((vuln: string, index: number) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <WarningIcon color="warning" />
                        </ListItemIcon>
                        <ListItemText primary={vuln} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No vulnerabilities found in this category
                  </Typography>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </CardContent>
      </Card>
    );
  };

  const renderSummary = () => {
    if (!report?.results?.summary) return null;

    const summary = report.results.summary;

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <InfoIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Summary
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Typography variant="h4" color="primary">
                {summary.total_vulnerabilities || summary.total_bypasses_found || summary.total_vulnerabilities || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Issues
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="h4" color="error">
                {summary.critical_count || summary.critical_vulnerabilities || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Critical
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="h4" color="warning.main">
                {summary.high_count || summary.high_vulnerabilities || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                High
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="h4" color="info.main">
                {summary.medium_count || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Medium
              </Typography>
            </Grid>
          </Grid>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Risk Level: 
              <Chip 
                label={summary.risk_level || 'Unknown'} 
                color={getSeverityColor(summary.risk_level || '') as any}
                size="small" 
                sx={{ ml: 1 }}
              />
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderRecommendations = () => {
    if (!report?.results?.recommendations) return null;

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <CheckIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Recommendations
          </Typography>
          <List>
            {report.results.recommendations.map((rec: string, index: number) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText primary={rec} />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    );
  };

  const renderDetailedResults = () => {
    if (!report?.results) return null;

    const results = report.results;
    const resultKeys = Object.keys(results).filter(key => 
      !['success', 'vulnerabilities', 'summary', 'recommendations'].includes(key)
    );

    if (resultKeys.length === 0) return null;

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Detailed Results
          </Typography>
          {resultKeys.map((key) => (
            <Accordion key={key} sx={{ mb: 1 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">
                  {key.replace(/_/g, ' ').toUpperCase()}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <pre style={{ 
                  whiteSpace: 'pre-wrap', 
                  fontSize: '12px', 
                  backgroundColor: '#f5f5f5', 
                  padding: '10px',
                  borderRadius: '4px',
                  overflow: 'auto',
                  maxHeight: '300px'
                }}>
                  {JSON.stringify((results as any)[key], null, 2)}
                </pre>
              </AccordionDetails>
            </Accordion>
          ))}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2 }}>
          Generating report...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Dialog 
        open={reportDialogOpen} 
        onClose={() => setReportDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h5">
              Attack Report - {report?.attack_info.type}
            </Typography>
            <Box>
              <Tooltip title="Download JSON">
                <IconButton onClick={() => downloadReport('json')}>
                  <JsonIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Download PDF">
                <IconButton onClick={() => downloadReport('pdf')}>
                  <PdfIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Print Report">
                <IconButton onClick={() => window.print()}>
                  <PrintIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Overview" />
            <Tab label="Vulnerabilities" />
            <Tab label="Details" />
            <Tab label="Raw Data" />
          </Tabs>

          {activeTab === 0 && (
            <Box sx={{ mt: 2 }}>
              {renderAttackInfo()}
              {renderTargetInfo()}
              {renderSummary()}
              {renderRecommendations()}
            </Box>
          )}

          {activeTab === 1 && (
            <Box sx={{ mt: 2 }}>
              {renderVulnerabilities()}
            </Box>
          )}

          {activeTab === 2 && (
            <Box sx={{ mt: 2 }}>
              {renderDetailedResults()}
            </Box>
          )}

          {activeTab === 3 && (
            <Box sx={{ mt: 2 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Raw Report Data
                  </Typography>
                  <pre style={{ 
                    whiteSpace: 'pre-wrap', 
                    fontSize: '12px', 
                    backgroundColor: '#f5f5f5', 
                    padding: '10px',
                    borderRadius: '4px',
                    overflow: 'auto',
                    maxHeight: '500px'
                  }}>
                    {JSON.stringify(report, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setReportDialogOpen(false)}>
            Close
          </Button>
          <Button 
            variant="contained" 
            startIcon={<DownloadIcon />}
            onClick={() => downloadReport('json')}
          >
            Download Report
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AttackReportGenerator;
