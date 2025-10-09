import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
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
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
  Tooltip,
  Badge,
  LinearProgress,
  Pagination,
} from '@mui/material';
import {
  Search as SearchIcon,
  BugReport as BugIcon,
  Link as LinkIcon,
  Code as CodeIcon,
  ExpandMore as ExpandMoreIcon,
  ContentCopy as CopyIcon,
  OpenInNew as OpenIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Download as DownloadIcon,
  ViewList as ViewListIcon,
} from '@mui/icons-material';

interface DiscoveredEndpoint {
  url: string;
  method: string;
  status_code: number;
  content_type: string;
  response_size: number;
  parameters: string[];
  forms_count: number;
  ajax_calls_count: number;
  response_time: number;
}

interface AJAXCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  post_data?: string;
  timestamp: number;
}

interface Form {
  id: string;
  action: string;
  method: string;
  inputs: Array<{
    name: string;
    type: string;
    value: string;
    placeholder: string;
    required: boolean;
  }>;
  buttons: Array<{
    type: string;
    text: string;
    onclick: string;
  }>;
}

interface SpiderResult {
  success: boolean;
  target_url: string;
  discovered_endpoints: DiscoveredEndpoint[];
  total_requests: number;
  ajax_calls: AJAXCall[];
  forms_found: Form[];
  javascript_errors: string[];
  scan_duration: number;
  error_message?: string;
}

const AJAXSpider: React.FC = () => {
  const [targetUrl, setTargetUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [result, setResult] = useState<SpiderResult | null>(null);
  
  // Default result object to prevent undefined errors
  const defaultResult: SpiderResult = {
    success: false,
    target_url: '',
    discovered_endpoints: [],
    total_requests: 0,
    ajax_calls: [],
    forms_found: [],
    javascript_errors: [],
    scan_duration: 0,
    error_message: ''
  };
  const [error, setError] = useState<string | null>(null);
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);
  const [showAllEndpoints, setShowAllEndpoints] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const endpointsPerPage = 20;

  const handleScan = async () => {
    if (!targetUrl.trim()) {
      setError('Please enter a target URL');
      return;
    }

    setIsScanning(true);
    setError(null);
    setResult(null);
    setScanProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setScanProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      const response = await fetch('http://localhost:5000/api/ajax-spider', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          target_url: targetUrl,
          headless: true,
          max_depth: 2,
          max_pages: 200,
        }),
      });

      clearInterval(progressInterval);
      setScanProgress(100);

      const data = await response.json();

      if (data.success) {
        setResult(data.result);
      } else {
        setError(data.error || 'Scan failed');
      }
    } catch (err) {
      setError(`Network error: ${err}`);
    } finally {
      setIsScanning(false);
      setScanProgress(0);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getStatusColor = (statusCode: number) => {
    if (statusCode >= 200 && statusCode < 300) return 'success';
    if (statusCode >= 300 && statusCode < 400) return 'warning';
    if (statusCode >= 400) return 'error';
    return 'default';
  };

  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET': return 'primary';
      case 'POST': return 'secondary';
      case 'PUT': return 'warning';
      case 'DELETE': return 'error';
      default: return 'default';
    }
  };

  const exportResults = () => {
    if (!result) return;

    const data = {
      target_url: result.target_url,
      scan_summary: {
        total_requests: result.total_requests,
        ajax_calls_found: result.ajax_calls.length,
        forms_found: result.forms_found.length,
        scan_duration: result.scan_duration
      },
      discovered_endpoints: result.discovered_endpoints,
      ajax_calls: result.ajax_calls,
      forms_found: result.forms_found
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ajax-spider-results-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getPaginatedEndpoints = () => {
    if (!result) return [];
    const endpoints = result.discovered_endpoints;
    if (showAllEndpoints) return endpoints;

    const startIndex = currentPage * endpointsPerPage;
    return endpoints.slice(startIndex, startIndex + endpointsPerPage);
  };

  const getTotalPages = () => {
    if (!result) return 0;
    return Math.ceil(result.discovered_endpoints.length / endpointsPerPage);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <BugIcon color="primary" />
        AJAX Spider
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Discover hidden endpoints, AJAX calls, and dynamic content in web applications
      </Typography>

      {/* Scan Configuration */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Target Configuration
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Target URL"
                placeholder="https://example.com"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                disabled={isScanning}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleScan}
                disabled={isScanning || !targetUrl.trim()}
                startIcon={isScanning ? <CircularProgress size={20} /> : <SearchIcon />}
                sx={{ height: 56 }}
              >
                {isScanning ? 'Scanning...' : 'Start Scan'}
              </Button>
            </Grid>
          </Grid>

          {isScanning && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress variant="determinate" value={scanProgress} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Scanning in progress... {scanProgress}%
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Results */}
      {result && (
        <Box>
          {/* Summary */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scan Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="primary">
                      {(result || defaultResult).discovered_endpoints?.length || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Endpoints Found
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="secondary">
                      {(result || defaultResult).ajax_calls?.length || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      AJAX Calls
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="warning.main">
                      {(result || defaultResult).forms_found?.length || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Forms Found
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      {(result || defaultResult).scan_duration?.toFixed(2) || '0.00'}s
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Scan Duration
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Discovered Endpoints */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Discovered Endpoints ({(result || defaultResult).discovered_endpoints?.length || 0})
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    startIcon={<ViewListIcon />}
                    onClick={() => setShowAllEndpoints(!showAllEndpoints)}
                    variant={showAllEndpoints ? "contained" : "outlined"}
                  >
                    {showAllEndpoints ? "Show Paginated" : "Show All"}
                  </Button>
                  <Button
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={exportResults}
                    variant="outlined"
                  >
                    Export JSON
                  </Button>
                </Box>
              </Box>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>URL</TableCell>
                      <TableCell>Method</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Size</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {getPaginatedEndpoints().map((endpoint, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                            {endpoint.url}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={endpoint.method}
                            color={getMethodColor(endpoint.method) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={endpoint.status_code}
                            color={getStatusColor(endpoint.status_code) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {(endpoint.response_size / 1024).toFixed(1)} KB
                        </TableCell>
                        <TableCell>
                          {endpoint.response_time.toFixed(2)}s
                        </TableCell>
                        <TableCell>
                          <Tooltip title="Copy URL">
                            <IconButton
                              size="small"
                              onClick={() => copyToClipboard(endpoint.url)}
                            >
                              <CopyIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Open in new tab">
                            <IconButton
                              size="small"
                              onClick={() => window.open(endpoint.url, '_blank')}
                            >
                              <OpenIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    )) || []}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination Controls */}
              {!showAllEndpoints && result && result.discovered_endpoints.length > endpointsPerPage && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <Pagination
                    count={getTotalPages()}
                    page={currentPage + 1}
                    onChange={(event, page) => setCurrentPage(page - 1)}
                    color="primary"
                    size="small"
                  />
                </Box>
              )}
            </CardContent>
          </Card>

          {/* AJAX Calls */}
          {(result || defaultResult).ajax_calls?.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  AJAX Calls Discovered
                </Typography>
                <List>
                  {(result || defaultResult).ajax_calls?.map((call, index) => (
                    <ListItem key={index} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              label={call.method}
                              color={getMethodColor(call.method) as any}
                              size="small"
                            />
                            <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                              {call.url}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="caption" color="text.secondary">
                            Headers: {Object.keys(call.headers).length} | 
                            Data: {call.post_data ? 'Yes' : 'No'}
                          </Typography>
                        }
                      />
                      <IconButton
                        size="small"
                        onClick={() => copyToClipboard(call.url)}
                      >
                        <CopyIcon />
                      </IconButton>
                    </ListItem>
                  )) || []}
                </List>
              </CardContent>
            </Card>
          )}

          {/* Forms Found */}
          {(result || defaultResult).forms_found?.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Forms Discovered
                </Typography>
                {(result || defaultResult).forms_found?.map((form, index) => (
                  <Accordion key={index}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="subtitle1">
                        {form.id} - {form.method} {form.action}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        <strong>Action:</strong> {form.action}<br />
                        <strong>Method:</strong> {form.method}
                      </Typography>
                      
                      {form.inputs.length > 0 && (
                        <Box>
                          <Typography variant="subtitle2" gutterBottom>
                            Input Fields:
                          </Typography>
                          <List dense>
                            {form.inputs?.map((input, inputIndex) => (
                              <ListItem key={inputIndex}>
                                <ListItemText
                                  primary={input.name || `Field ${inputIndex + 1}`}
                                  secondary={`Type: ${input.type} | Required: ${input.required ? 'Yes' : 'No'}`}
                                />
                              </ListItem>
                            )) || []}
                          </List>
                        </Box>
                      )}
                    </AccordionDetails>
                  </Accordion>
                )) || []}
              </CardContent>
            </Card>
          )}

          {/* JavaScript Errors */}
          {(result || defaultResult).javascript_errors?.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="warning.main">
                  JavaScript Errors
                </Typography>
                <List>
                  {(result || defaultResult).javascript_errors?.map((error, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={error}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )) || []}
                </List>
              </CardContent>
            </Card>
          )}
        </Box>
      )}
    </Box>
  );
};

export default AJAXSpider;
