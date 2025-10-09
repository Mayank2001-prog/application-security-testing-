import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  Button,
  IconButton,
  Badge,
  CircularProgress
} from '@mui/material';
import {
  Error as ErrorIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  BugReport as BugIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  GpsFixed as TargetIcon
} from '@mui/icons-material';

interface AttackAnalysisProps {
  attackId: string;
  attackData: any;
  onClose: () => void;
}

const AttackAnalysis: React.FC<AttackAnalysisProps> = ({ attackId, attackData, onClose }) => {
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const analyzeAttack = useCallback(async () => {
    try {
      setLoading(true);
      
      // Simulate analysis (in real app, this would call backend API)
      const analysis = {
        attackId,
        attackType: attackData.type,
        target: attackData.target,
        duration: attackData.stats?.duration || 0,
        requestsSent: attackData.stats?.requests_sent || 0,
        packetsSent: attackData.stats?.packets_sent || 0,
        successRate: attackData.stats?.success_rate || 0,
        avgResponseTime: attackData.stats?.avg_response_time || 0,
        vulnerabilities: attackData.results?.vulnerabilities || [],
        recommendations: attackData.results?.recommendations || [],
        riskLevel: calculateRiskLevel(attackData),
        performance: analyzePerformance(attackData),
        security: analyzeSecurity(attackData),
        impact: analyzeImpact(attackData)
      };
      
      setAnalysisData(analysis);
    } catch (err) {
      setError('Failed to analyze attack');
    } finally {
      setLoading(false);
    }
  }, [attackId, attackData]);

  useEffect(() => {
    analyzeAttack();
  }, [analyzeAttack]);

  const calculateRiskLevel = (data: any) => {
    const successRate = data.stats?.success_rate || 0;
    const requestsSent = data.stats?.requests_sent || 0;
    
    if (successRate > 80 && requestsSent > 1000) return 'High';
    if (successRate > 50 && requestsSent > 500) return 'Medium';
    return 'Low';
  };

  const analyzePerformance = (data: any) => {
    const stats = data.stats || {};
    return {
      throughput: stats.requests_per_second || 0,
      latency: stats.avg_response_time || 0,
      efficiency: stats.success_rate || 0,
      stability: stats.error_rate || 0
    };
  };

  const analyzeSecurity = (data: any) => {
    const results = data.results || {};
    return {
      vulnerabilities: results.vulnerabilities || [],
      bypasses: results.bypasses || [],
      protections: results.protections || [],
      recommendations: results.recommendations || []
    };
  };

  const analyzeImpact = (data: any) => {
    const stats = data.stats || {};
    return {
      targetAffected: stats.success_rate > 50,
      serviceDisruption: stats.success_rate > 80,
      dataExposed: stats.vulnerabilities_found > 0,
      systemCompromised: stats.critical_vulnerabilities > 0
    };
  };

  const getSeverityColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Analyzing attack...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!analysisData) {
    return (
      <Alert severity="info" sx={{ m: 2 }}>
        No analysis data available
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2">
          Attack Analysis Report
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            sx={{ mr: 1 }}
          >
            Export
          </Button>
          <Button
            variant="outlined"
            startIcon={<PdfIcon />}
            sx={{ mr: 1 }}
          >
            PDF
          </Button>
          <IconButton onClick={onClose}>
            <ErrorIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Attack Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Attack Overview
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {analysisData.attackType}
                </Typography>
                <Typography variant="caption">Attack Type</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="secondary">
                  {analysisData.target.host}
                </Typography>
                <Typography variant="caption">Target</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main">
                  {analysisData.duration.toFixed(1)}s
                </Typography>
                <Typography variant="caption">Duration</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Chip
                  label={analysisData.riskLevel}
                  color={getSeverityColor(analysisData.riskLevel)}
                  size="medium"
                />
                <Typography variant="caption" display="block">Risk Level</Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Performance Analysis */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Performance Analysis
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" color="primary">
                  {analysisData.performance.throughput.toFixed(1)}
                </Typography>
                <Typography variant="caption">Requests/sec</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" color="secondary">
                  {analysisData.performance.latency.toFixed(1)}ms
                </Typography>
                <Typography variant="caption">Avg Response Time</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" color="success.main">
                  {analysisData.performance.efficiency.toFixed(1)}%
                </Typography>
                <Typography variant="caption">Success Rate</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" color="warning.main">
                  {analysisData.performance.stability.toFixed(1)}%
                </Typography>
                <Typography variant="caption">Error Rate</Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Security Analysis */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Security Analysis
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                Vulnerabilities Found
              </Typography>
              <List dense>
                {analysisData.security.vulnerabilities.map((vuln: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <BugIcon color="error" />
                    </ListItemIcon>
                    <ListItemText primary={vuln} />
                  </ListItem>
                ))}
              </List>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                Recommendations
              </Typography>
              <List dense>
                {analysisData.security.recommendations.map((rec: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <SecurityIcon color="success" />
                    </ListItemIcon>
                    <ListItemText primary={rec} />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Impact Analysis */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Impact Analysis
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Badge
                  color={analysisData.impact.targetAffected ? 'error' : 'success'}
                  variant="dot"
                >
                  <TargetIcon />
                </Badge>
                <Typography variant="caption" display="block">
                  Target Affected
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Badge
                  color={analysisData.impact.serviceDisruption ? 'error' : 'success'}
                  variant="dot"
                >
                  <WarningIcon />
                </Badge>
                <Typography variant="caption" display="block">
                  Service Disruption
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Badge
                  color={analysisData.impact.dataExposed ? 'error' : 'success'}
                  variant="dot"
                >
                  <SecurityIcon />
                </Badge>
                <Typography variant="caption" display="block">
                  Data Exposed
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Badge
                  color={analysisData.impact.systemCompromised ? 'error' : 'success'}
                  variant="dot"
                >
                  <ErrorIcon />
                </Badge>
                <Typography variant="caption" display="block">
                  System Compromised
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AttackAnalysis;
