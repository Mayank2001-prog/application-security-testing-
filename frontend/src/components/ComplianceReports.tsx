import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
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
  Paper,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  Security as SecurityIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as VisibilityIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';

interface ComplianceFramework {
  id: string;
  name: string;
  version: string;
  description: string;
  requirements: number;
  implemented: number;
  compliance: number;
  lastAssessment: Date;
  nextDue: Date;
  status: 'compliant' | 'non-compliant' | 'partial' | 'not-assessed';
}

interface ComplianceRequirement {
  id: string;
  framework: string;
  category: string;
  requirement: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'implemented' | 'not-implemented' | 'partial' | 'not-applicable';
  evidence: string[];
  notes: string;
  lastUpdated: Date;
}

interface AuditReport {
  id: string;
  title: string;
  framework: string;
  status: 'draft' | 'review' | 'approved' | 'published';
  createdAt: Date;
  lastModified: Date;
  findings: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  author: string;
  reviewers: string[];
}

const ComplianceReports: React.FC = () => {
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [requirements, setRequirements] = useState<ComplianceRequirement[]>([]);
  const [reports, setReports] = useState<AuditReport[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [detailsType, setDetailsType] = useState<'framework' | 'requirement' | 'report'>('framework');

  const complianceFrameworks = [
    { id: 'owasp', name: 'OWASP Top 10', version: '2021', color: '#f44336' },
    { id: 'nist', name: 'NIST Cybersecurity Framework', version: '1.1', color: '#2196f3' },
    { id: 'iso27001', name: 'ISO 27001', version: '2013', color: '#4caf50' },
    { id: 'pci-dss', name: 'PCI DSS', version: '4.0', color: '#ff9800' },
    { id: 'sox', name: 'SOX Compliance', version: '2020', color: '#9c27b0' },
    { id: 'gdpr', name: 'GDPR', version: '2018', color: '#607d8b' }
  ];

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = () => {
    // Mock compliance frameworks
    const mockFrameworks: ComplianceFramework[] = [
      {
        id: 'owasp_001',
        name: 'OWASP Top 10',
        version: '2021',
        description: 'Web Application Security Risks',
        requirements: 10,
        implemented: 7,
        compliance: 70,
        lastAssessment: new Date('2024-01-10T10:00:00'),
        nextDue: new Date('2024-04-10T10:00:00'),
        status: 'partial'
      },
      {
        id: 'nist_001',
        name: 'NIST Cybersecurity Framework',
        version: '1.1',
        description: 'Cybersecurity Risk Management',
        requirements: 108,
        implemented: 85,
        compliance: 79,
        lastAssessment: new Date('2024-01-05T14:30:00'),
        nextDue: new Date('2024-07-05T14:30:00'),
        status: 'partial'
      },
      {
        id: 'iso27001_001',
        name: 'ISO 27001',
        version: '2013',
        description: 'Information Security Management',
        requirements: 114,
        implemented: 98,
        compliance: 86,
        lastAssessment: new Date('2024-01-01T09:00:00'),
        nextDue: new Date('2024-12-01T09:00:00'),
        status: 'compliant'
      }
    ];

    // Mock requirements
    const mockRequirements: ComplianceRequirement[] = [
      {
        id: 'req_001',
        framework: 'OWASP Top 10',
        category: 'A01:2021 - Broken Access Control',
        requirement: 'A01.1 - Implement proper access controls',
        description: 'Verify that access controls are properly implemented and enforced',
        severity: 'critical',
        status: 'implemented',
        evidence: ['Access control matrix', 'User role definitions', 'Test results'],
        notes: 'Implemented role-based access control with proper validation',
        lastUpdated: new Date('2024-01-15T10:30:00')
      },
      {
        id: 'req_002',
        framework: 'OWASP Top 10',
        category: 'A02:2021 - Cryptographic Failures',
        requirement: 'A02.1 - Use strong encryption',
        description: 'Ensure all sensitive data is encrypted using strong algorithms',
        severity: 'high',
        status: 'partial',
        evidence: ['Encryption policy', 'Algorithm documentation'],
        notes: 'TLS 1.3 implemented, but some legacy systems still use weak encryption',
        lastUpdated: new Date('2024-01-14T15:45:00')
      },
      {
        id: 'req_003',
        framework: 'NIST Cybersecurity Framework',
        category: 'PR.AC - Identity Management',
        requirement: 'PR.AC-1 - Identity and access management',
        description: 'Implement identity and access management controls',
        severity: 'high',
        status: 'implemented',
        evidence: ['IAM system documentation', 'Access logs', 'Policy documents'],
        notes: 'Multi-factor authentication implemented for all privileged accounts',
        lastUpdated: new Date('2024-01-12T11:20:00')
      }
    ];

    // Mock reports
    const mockReports: AuditReport[] = [
      {
        id: 'report_001',
        title: 'Q4 2023 Security Assessment',
        framework: 'OWASP Top 10',
        status: 'approved',
        createdAt: new Date('2024-01-01T00:00:00'),
        lastModified: new Date('2024-01-15T16:30:00'),
        findings: 15,
        critical: 2,
        high: 5,
        medium: 6,
        low: 2,
        author: 'John Doe',
        reviewers: ['Jane Smith', 'Bob Wilson']
      },
      {
        id: 'report_002',
        title: 'NIST Framework Assessment',
        framework: 'NIST Cybersecurity Framework',
        status: 'review',
        createdAt: new Date('2024-01-10T09:00:00'),
        lastModified: new Date('2024-01-15T14:20:00'),
        findings: 8,
        critical: 1,
        high: 3,
        medium: 3,
        low: 1,
        author: 'Alice Johnson',
        reviewers: ['John Doe']
      }
    ];

    setFrameworks(mockFrameworks);
    setRequirements(mockRequirements);
    setReports(mockReports);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'implemented':
      case 'approved':
        return 'success';
      case 'partial':
      case 'review':
        return 'warning';
      case 'non-compliant':
      case 'not-implemented':
      case 'draft':
        return 'error';
      case 'not-assessed':
      case 'not-applicable':
        return 'default';
      default:
        return 'default';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const filteredRequirements = requirements.filter(req => {
    const matchesFramework = selectedFramework === 'all' || req.framework === selectedFramework;
    const matchesSeverity = selectedSeverity === 'all' || req.severity === selectedSeverity;
    return matchesFramework && matchesSeverity;
  });

  const handleViewDetails = (item: any, type: 'framework' | 'requirement' | 'report') => {
    setSelectedItem(item);
    setDetailsType(type);
    setDetailsDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsDialogOpen(false);
    setSelectedItem(null);
  };

  const renderComplianceOverview = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AssessmentIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Frameworks</Typography>
            </Box>
            <Typography variant="h4" color="primary">
              {frameworks.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active assessments
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CheckCircleIcon color="success" sx={{ mr: 1 }} />
              <Typography variant="h6">Compliant</Typography>
            </Box>
            <Typography variant="h4" color="success.main">
              {frameworks.filter(f => f.status === 'compliant').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Fully compliant
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <WarningIcon color="warning" sx={{ mr: 1 }} />
              <Typography variant="h6">Partial</Typography>
            </Box>
            <Typography variant="h4" color="warning.main">
              {frameworks.filter(f => f.status === 'partial').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Needs attention
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <ErrorIcon color="error" sx={{ mr: 1 }} />
              <Typography variant="h6">Non-Compliant</Typography>
            </Box>
            <Typography variant="h4" color="error">
              {frameworks.filter(f => f.status === 'non-compliant').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Critical issues
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFrameworksList = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Compliance Frameworks</Typography>
        
        <Grid container spacing={2}>
          {frameworks.map((framework) => (
            <Grid item xs={12} md={6} key={framework.id}>
              <Card variant="outlined">
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <SecurityIcon color="primary" />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6">{framework.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Version {framework.version}
                      </Typography>
                    </Box>
                    <Chip 
                      label={framework.status} 
                      color={getStatusColor(framework.status) as any}
                      size="small"
                    />
                  </Box>

                  <Typography variant="body2" paragraph>
                    {framework.description}
                  </Typography>

                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Compliance Progress</Typography>
                      <Typography variant="body2">{framework.compliance}%</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={framework.compliance} 
                      color={framework.compliance >= 80 ? 'success' : framework.compliance >= 60 ? 'warning' : 'error'}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2">
                      <strong>Requirements:</strong> {framework.implemented}/{framework.requirements}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Next Due:</strong> {framework.nextDue.toLocaleDateString()}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button 
                      size="small" 
                      startIcon={<VisibilityIcon />}
                      onClick={() => handleViewDetails(framework, 'framework')}
                    >
                      View Details
                    </Button>
                    <Button size="small" startIcon={<EditIcon />}>
                      Edit
                    </Button>
                    <Button size="small" startIcon={<DownloadIcon />}>
                      Report
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );

  const renderRequirementsList = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Compliance Requirements</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Framework</InputLabel>
              <Select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
              >
                <MenuItem value="all">All Frameworks</MenuItem>
                {complianceFrameworks.map(fw => (
                  <MenuItem key={fw.id} value={fw.name}>{fw.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Severity</InputLabel>
              <Select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="low">Low</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <List>
          {filteredRequirements.map((req) => (
            <ListItem key={req.id} divider>
              <ListItemIcon>
                <SecurityIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="h6">{req.requirement}</Typography>
                    <Chip 
                      label={req.severity} 
                      color={getSeverityColor(req.severity) as any}
                      size="small"
                    />
                    <Chip 
                      label={req.status} 
                      color={getStatusColor(req.status) as any}
                      size="small"
                    />
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      <strong>Category:</strong> {req.category}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {req.description}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Evidence:</strong> {req.evidence.join(', ')}
                    </Typography>
                    {req.notes && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        <strong>Notes:</strong> {req.notes}
                      </Typography>
                    )}
                  </Box>
                }
              />
              <ListItemSecondaryAction>
                <IconButton onClick={() => handleViewDetails(req, 'requirement')}>
                  <VisibilityIcon />
                </IconButton>
                <IconButton>
                  <EditIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderAuditReports = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Audit Reports</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setReportDialogOpen(true)}
          >
            New Report
          </Button>
        </Box>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Report</TableCell>
                <TableCell>Framework</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Findings</TableCell>
                <TableCell>Author</TableCell>
                <TableCell>Last Modified</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <Typography variant="subtitle1">{report.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Created: {report.createdAt.toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={report.framework} variant="outlined" size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={report.status} 
                      color={getStatusColor(report.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2">
                        Total: {report.findings}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        C:{report.critical} H:{report.high} M:{report.medium} L:{report.low}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{report.author}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {report.reviewers.length} reviewers
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {report.lastModified.toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton 
                        size="small"
                        onClick={() => handleViewDetails(report, 'report')}
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton size="small">
                        <DownloadIcon />
                      </IconButton>
                      <IconButton size="small">
                        <PrintIcon />
                      </IconButton>
                      <IconButton size="small">
                        <EditIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        📋 Compliance & Audit Reports
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Manage compliance frameworks, track requirements, and generate audit reports.
      </Typography>

      {/* Overview */}
      {renderComplianceOverview()}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="📊 Frameworks" icon={<AssessmentIcon />} />
          <Tab label="📝 Requirements" icon={<SecurityIcon />} />
          <Tab label="📄 Reports" icon={<DownloadIcon />} />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box sx={{ mt: 3 }}>
        {activeTab === 0 && renderFrameworksList()}
        {activeTab === 1 && renderRequirementsList()}
        {activeTab === 2 && renderAuditReports()}
      </Box>

      {/* Details Dialog */}
      <Dialog 
        open={detailsDialogOpen} 
        onClose={handleCloseDetails}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <VisibilityIcon color="primary" />
            <Typography variant="h6">
              {detailsType === 'framework' && 'Framework Details'}
              {detailsType === 'requirement' && 'Requirement Details'}
              {detailsType === 'report' && 'Report Details'}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedItem && (
            <Box>
              {detailsType === 'framework' && (
                <Box>
                  <Typography variant="h5" gutterBottom>
                    {selectedItem.name} v{selectedItem.version}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {selectedItem.description}
                  </Typography>
                  
                  <Grid container spacing={2} sx={{ mt: 2 }}>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Compliance Status
                      </Typography>
                      <Chip 
                        label={selectedItem.status} 
                        color={getStatusColor(selectedItem.status) as any}
                        sx={{ mt: 1 }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Compliance Rate
                      </Typography>
                      <Typography variant="h4" color="primary">
                        {selectedItem.compliance}%
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Requirements
                      </Typography>
                      <Typography variant="h6">
                        {selectedItem.implemented} / {selectedItem.requirements}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Last Assessment
                      </Typography>
                      <Typography variant="body1">
                        {selectedItem.lastAssessment.toLocaleDateString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Next Due
                      </Typography>
                      <Typography variant="body1">
                        {selectedItem.nextDue.toLocaleDateString()}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Progress Overview
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={selectedItem.compliance} 
                      color={selectedItem.compliance >= 80 ? 'success' : selectedItem.compliance >= 60 ? 'warning' : 'error'}
                      sx={{ height: 10, borderRadius: 5 }}
                    />
                  </Box>
                </Box>
              )}

              {detailsType === 'requirement' && (
                <Box>
                  <Typography variant="h5" gutterBottom>
                    {selectedItem.requirement}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip 
                      label={selectedItem.severity} 
                      color={getSeverityColor(selectedItem.severity) as any}
                    />
                    <Chip 
                      label={selectedItem.status} 
                      color={getStatusColor(selectedItem.status) as any}
                    />
                  </Box>

                  <Typography variant="h6" gutterBottom>
                    Category
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {selectedItem.category}
                  </Typography>

                  <Typography variant="h6" gutterBottom>
                    Description
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {selectedItem.description}
                  </Typography>

                  <Typography variant="h6" gutterBottom>
                    Evidence
                  </Typography>
                  <List>
                    {selectedItem.evidence.map((item: string, index: number) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <CheckCircleIcon color="success" />
                        </ListItemIcon>
                        <ListItemText primary={item} />
                      </ListItem>
                    ))}
                  </List>

                  {selectedItem.notes && (
                    <>
                      <Typography variant="h6" gutterBottom>
                        Notes
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {selectedItem.notes}
                      </Typography>
                    </>
                  )}

                  <Typography variant="body2" color="text.secondary">
                    Last Updated: {selectedItem.lastUpdated.toLocaleString()}
                  </Typography>
                </Box>
              )}

              {detailsType === 'report' && (
                <Box>
                  <Typography variant="h5" gutterBottom>
                    {selectedItem.title}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip 
                      label={selectedItem.framework} 
                      variant="outlined"
                    />
                    <Chip 
                      label={selectedItem.status} 
                      color={getStatusColor(selectedItem.status) as any}
                    />
                  </Box>

                  <Grid container spacing={2} sx={{ mt: 2 }}>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Author
                      </Typography>
                      <Typography variant="body1">
                        {selectedItem.author}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Reviewers
                      </Typography>
                      <Typography variant="body1">
                        {selectedItem.reviewers.join(', ')}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Created
                      </Typography>
                      <Typography variant="body1">
                        {selectedItem.createdAt.toLocaleDateString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="primary">
                        Last Modified
                      </Typography>
                      <Typography variant="body1">
                        {selectedItem.lastModified.toLocaleDateString()}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Findings Summary
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                          <Typography variant="h4" color="error">
                            {selectedItem.critical}
                          </Typography>
                          <Typography variant="body2">Critical</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                          <Typography variant="h4" color="warning.main">
                            {selectedItem.high}
                          </Typography>
                          <Typography variant="body2">High</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                          <Typography variant="h4" color="info.main">
                            {selectedItem.medium}
                          </Typography>
                          <Typography variant="body2">Medium</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                          <Typography variant="h4" color="success.main">
                            {selectedItem.low}
                          </Typography>
                          <Typography variant="body2">Low</Typography>
                        </Box>
                      </Grid>
                    </Grid>
                    <Typography variant="h6" sx={{ mt: 2, textAlign: 'center' }}>
                      Total Findings: {selectedItem.findings}
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetails}>Close</Button>
          <Button variant="contained" startIcon={<DownloadIcon />}>
            Export
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ComplianceReports;
