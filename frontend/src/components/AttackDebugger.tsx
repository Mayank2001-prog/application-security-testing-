import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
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
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
  LinearProgress,
  Grid,
} from '@mui/material';
import {
  BugReport as DebugIcon,
  Visibility as ViewIcon,
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { DebugEntry, ChipColor } from '../types';

interface AttackDebuggerProps {
  attackId?: string;
  realTimeMode?: boolean;
}

const AttackDebugger: React.FC<AttackDebuggerProps> = ({ 
  attackId, 
  realTimeMode = true 
}) => {
  const [debugEntries, setDebugEntries] = useState<DebugEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<DebugEntry | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(realTimeMode);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDebugData = useCallback(async () => {
    try {
      // Mock debug data - replace with actual API call
      const mockData: DebugEntry[] = [
        {
          timestamp: new Date().toISOString(),
          attack_id: attackId || 'test_123',
          attack_type: 'xss_attack',
          event_type: 'request',
          data: {
            method: 'GET',
            url: 'http://target.com/search?q=<script>alert("XSS")</script>',
            payload: '<script>alert("XSS")</script>',
            parameter: 'q'
          },
          severity: 'info'
        },
        {
          timestamp: new Date().toISOString(),
          attack_id: attackId || 'test_123',
          attack_type: 'xss_attack',
          event_type: 'vulnerability',
          data: {
            type: 'Reflected XSS',
            parameter: 'q',
            payload: '<script>alert("XSS")</script>',
            context: 'html',
            severity: 'High'
          },
          severity: 'error'
        }
      ];
      
      setDebugEntries(prev => [...mockData, ...prev].slice(0, 100));
    } catch (error) {
      console.error('Failed to fetch debug data:', error);
    }
  }, [attackId]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchDebugData();
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, fetchDebugData]);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error': return <ErrorIcon color="error" />;
      case 'warning': return <WarningIcon color="warning" />;
      case 'success': return <SuccessIcon color="success" />;
      default: return <DebugIcon color="info" />;
    }
  };

  const getEventTypeColor = (eventType: string): ChipColor => {
    switch (eventType) {
      case 'vulnerability': return 'error';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'response': return 'info';
      default: return 'default';
    }
  };

  const filteredEntries = debugEntries.filter(entry => {
    const matchesFilter = filterType === 'all' || entry.event_type === filterType;
    const matchesSearch = searchTerm === '' || 
      JSON.stringify(entry.data).toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const exportDebugData = () => {
    const dataStr = JSON.stringify(filteredEntries, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attack_debug_${attackId || 'unknown'}_${new Date().toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" gutterBottom>
          <DebugIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Attack Debugger
        </Typography>
        
        <Box display="flex" gap={2} alignItems="center">
          <FormControlLabel
            control={
              <Switch
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
            }
            label="Auto Refresh"
          />
          
          <Button
            startIcon={<RefreshIcon />}
            onClick={fetchDebugData}
            variant="outlined"
            size="small"
          >
            Refresh
          </Button>
          
          <Button
            startIcon={<DownloadIcon />}
            onClick={exportDebugData}
            variant="outlined"
            size="small"
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Controls */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                label="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search in debug data..."
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                select
                label="Filter by Type"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                SelectProps={{ native: true }}
              >
                <option value="all">All Events</option>
                <option value="request">Requests</option>
                <option value="response">Responses</option>
                <option value="vulnerability">Vulnerabilities</option>
                <option value="error">Errors</option>
                <option value="status">Status Updates</option>
              </TextField>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Alert severity="info" sx={{ py: 0 }}>
                <Typography variant="body2">
                  Showing {filteredEntries.length} entries
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Real-time indicator */}
      {autoRefresh && <LinearProgress sx={{ mb: 2 }} />}

      {/* Debug Entries Table */}
      <Card>
        <CardContent>
          <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Event Type</TableCell>
                  <TableCell>Attack Type</TableCell>
                  <TableCell>Severity</TableCell>
                  <TableCell>Summary</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredEntries.map((entry, index) => (
                  <TableRow key={index} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Chip
                        label={entry.event_type}
                        color={getEventTypeColor(entry.event_type)}
                        size="small"
                      />
                    </TableCell>
                    
                    <TableCell>{entry.attack_type}</TableCell>
                    
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getSeverityIcon(entry.severity)}
                        {entry.severity}
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {entry.event_type === 'request' && `${entry.data.method} ${entry.data.url}`}
                        {entry.event_type === 'vulnerability' && `${entry.data.type} in ${entry.data.parameter}`}
                        {entry.event_type === 'error' && entry.data.message}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedEntry(entry);
                          setDetailsOpen(true);
                        }}
                      >
                        <ViewIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Entry Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Debug Entry Details</DialogTitle>
        <DialogContent>
          {selectedEntry && (
            <TextField
              fullWidth
              multiline
              rows={20}
              value={JSON.stringify(selectedEntry, null, 2)}
              variant="outlined"
              InputProps={{
                readOnly: true,
                style: { fontFamily: 'monospace', fontSize: '0.8rem' }
              }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AttackDebugger;
