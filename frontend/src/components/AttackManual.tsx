import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Security as SecurityIcon,
  CheckCircle as ProIcon,
  Cancel as ConIcon,
  PlayArrow as StepIcon,
  Info as InfoIcon,
  Speed as PerformanceIcon,
  BugReport as XSSIcon,
  Storage as SQLIcon,
  Lock as AuthIcon,
  Translate as TranslateIcon,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';

interface AttackGuide {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  icon: React.ReactNode;
  pros: string[];
  cons: string[];
  steps: {
    title: string;
    description: string;
    code?: string;
    warning?: string;
  }[];
  parameters: {
    name: string;
    description: string;
    recommended: string;
    impact: string;
  }[];
  defenses: string[];
  legalWarning: string;
}

const attackGuides: AttackGuide[] = [
  {
    id: 'http_flood',
    name: 'HTTP Flood Attack',
    description: 'Overwhelms target server with legitimate HTTP requests to exhaust server resources and cause denial of service.',
    category: 'DoS/DDoS',
    difficulty: 'Beginner',
    icon: <SecurityIcon />,
    pros: [
      'Easy to execute and understand',
      'Uses legitimate HTTP protocol',
      'Can bypass basic rate limiting',
      'Effective against poorly configured servers',
      'Can target specific endpoints'
    ],
    cons: [
      'Easily detectable by monitoring systems',
      'Most modern servers have protections',
      'Requires significant bandwidth for effectiveness',
      'Can be blocked by CDNs and load balancers',
      'Limited against well-architected systems'
    ],
    steps: [
      {
        title: 'Target Selection',
        description: 'Identify the target server and specific endpoints to test. Choose URLs that consume server resources.',
        warning: 'Only test systems you own or have explicit permission to test.'
      },
      {
        title: 'Parameter Configuration',
        description: 'Set attack intensity based on target capacity and testing goals.',
        code: `Intensity Levels:
- Low: 500 requests, 25 concurrent, 2s delay
- Medium: 1000 requests, 50 concurrent, 1s delay  
- High: 2000 requests, 100 concurrent, 0.5s delay
- Extreme: 5000 requests, 250 concurrent, 0.1s delay`
      },
      {
        title: 'Execution',
        description: 'Start the attack and monitor server response times and status codes.',
        warning: 'Monitor target server to avoid causing actual damage.'
      },
      {
        title: 'Analysis',
        description: 'Analyze response times, error rates, and server behavior to identify vulnerabilities.',
        code: `Key Metrics:
- Average response time
- Error rate percentage
- Status code distribution
- Server timeout events`
      }
    ],
    parameters: [
      {
        name: 'Request Count',
        description: 'Total number of HTTP requests to send',
        recommended: '1000-5000 for testing',
        impact: 'Higher count = longer test duration and more stress'
      },
      {
        name: 'Concurrent Requests',
        description: 'Number of simultaneous requests',
        recommended: '10-100 depending on server capacity',
        impact: 'Higher concurrency = more immediate stress'
      },
      {
        name: 'Request Delay',
        description: 'Time between requests in seconds',
        recommended: '0.1-1.0 seconds',
        impact: 'Lower delay = higher request rate'
      },
      {
        name: 'HTTP Method',
        description: 'Type of HTTP request (GET, POST, HEAD)',
        recommended: 'GET for basic testing, POST for form endpoints',
        impact: 'POST requests generally consume more server resources'
      }
    ],
    defenses: [
      'Rate limiting and traffic shaping',
      'Content Delivery Networks (CDNs)',
      'Load balancers and auto-scaling',
      'DDoS protection services (Cloudflare, AWS Shield)',
      'Server capacity monitoring and alerts',
      'IP-based blocking and geofencing'
    ],
    legalWarning: 'HTTP flood attacks against systems you do not own or lack permission to test are illegal in most jurisdictions. Always ensure proper authorization before testing.'
  },
  {
    id: 'xss_attack',
    name: 'Cross-Site Scripting (XSS)',
    description: 'Injects malicious scripts into web applications to execute in users\' browsers, potentially stealing data or performing unauthorized actions.',
    category: 'Web Application',
    difficulty: 'Intermediate',
    icon: <XSSIcon />,
    pros: [
      'Can steal sensitive user data',
      'Bypasses same-origin policy',
      'Works on client-side',
      'Multiple attack vectors available',
      'Can escalate to account takeover'
    ],
    cons: [
      'Requires user interaction (for reflected XSS)',
      'Modern browsers have built-in protections',
      'Content Security Policy (CSP) can block attacks',
      'Limited to client-side execution',
      'Easily caught by security scanners'
    ],
    steps: [
      {
        title: 'Reconnaissance',
        description: 'Identify input fields, URL parameters, and user-controlled data points in the web application.',
        code: `Common injection points:
- Search forms and input fields
- URL parameters and query strings
- Contact forms and comment sections
- File upload functionalities
- Cookie values and headers`
      },
      {
        title: 'Payload Selection',
        description: 'Choose appropriate XSS payloads based on the context and filtering mechanisms.',
        code: `Basic XSS payloads:
<script>alert('XSS')</script>
<img src=x onerror=alert('XSS')>
javascript:alert('XSS')
<svg onload=alert('XSS')>`,
        warning: 'Start with simple payloads and escalate complexity as needed.'
      },
      {
        title: 'Injection and Testing',
        description: 'Inject payloads into identified input points and observe application behavior.',
        warning: 'Use harmless payloads like alert() for testing. Avoid malicious actions.'
      },
      {
        title: 'Verification and Documentation',
        description: 'Confirm successful payload execution and document the vulnerability details.',
        code: `Document findings:
- Injection point location
- Payload used
- Attack type (Reflected/Stored/DOM)
- Potential impact
- Affected user types`
      }
    ],
    parameters: [
      {
        name: 'Payload Types',
        description: 'Different XSS payload categories to test',
        recommended: 'Start with basic scripts, progress to advanced evasion',
        impact: 'Advanced payloads can bypass more security controls'
      },
      {
        name: 'Encoding Methods',
        description: 'Different encoding techniques to evade filters',
        recommended: 'URL, HTML, JavaScript, and Unicode encoding',
        impact: 'Helps bypass input validation and WAF rules'
      },
      {
        name: 'Context Testing',
        description: 'Test payloads in different HTML contexts',
        recommended: 'HTML attributes, script tags, event handlers',
        impact: 'Different contexts require different payload structures'
      }
    ],
    defenses: [
      'Input validation and output encoding',
      'Content Security Policy (CSP) headers',
      'HTTP-only cookies',
      'X-XSS-Protection headers',
      'Regular security code reviews',
      'Web Application Firewalls (WAF)'
    ],
    legalWarning: 'XSS testing must only be performed on applications you own or have explicit written permission to test. Unauthorized testing is illegal and unethical.'
  },
  {
    id: 'sql_injection',
    name: 'SQL Injection',
    description: 'Exploits vulnerabilities in database queries to access, modify, or delete sensitive data by injecting malicious SQL code.',
    category: 'Web Application',
    difficulty: 'Advanced',
    icon: <SQLIcon />,
    pros: [
      'Can access entire database contents',
      'Potential for complete system compromise',
      'Works across different database systems',
      'Can bypass authentication mechanisms',
      'Allows data extraction and modification'
    ],
    cons: [
      'Modern frameworks use parameterized queries',
      'Database activity logging can detect attacks',
      'Requires knowledge of database structure',
      'Can cause database errors and downtime',
      'Advanced WAF systems can block attempts'
    ],
    steps: [
      {
        title: 'Target Identification',
        description: 'Identify database-driven functionality and potential injection points.',
        code: `Common injection points:
- Login forms (username/password)
- Search functionality
- URL parameters with IDs
- Contact forms with data storage
- Shopping cart and user profiles`
      },
      {
        title: 'Error-Based Discovery',
        description: 'Use malformed input to trigger database errors and identify vulnerabilities.',
        code: `Discovery payloads:
' (single quote)
'' (double quote)
\\' (escaped quote)
1' OR '1'='1
1' AND '1'='2`,
        warning: 'Analyze error messages carefully but avoid causing database damage.'
      },
      {
        title: 'Information Gathering',
        description: 'Extract database schema and system information using union-based or boolean-based techniques.',
        code: `Information extraction:
UNION SELECT version(), database(), user()
UNION SELECT table_name FROM information_schema.tables
UNION SELECT column_name FROM information_schema.columns`
      },
      {
        title: 'Data Extraction',
        description: 'Systematically extract sensitive data while maintaining stealth.',
        warning: 'Only extract minimal data needed to prove the vulnerability exists.'
      }
    ],
    parameters: [
      {
        name: 'Injection Types',
        description: 'Different SQL injection techniques to test',
        recommended: 'Union-based, Boolean-based, Time-based, Error-based',
        impact: 'Different techniques work in different scenarios'
      },
      {
        name: 'Database Types',
        description: 'Target different database management systems',
        recommended: 'MySQL, PostgreSQL, SQLServer, Oracle',
        impact: 'Each database has specific syntax and functions'
      },
      {
        name: 'Payload Complexity',
        description: 'Complexity level of SQL injection attempts',
        recommended: 'Start simple, increase complexity as needed',
        impact: 'Complex payloads can bypass advanced filtering'
      }
    ],
    defenses: [
      'Parameterized queries and prepared statements',
      'Input validation and sanitization',
      'Least privilege database access',
      'Regular security audits and penetration testing',
      'Database activity monitoring',
      'Web Application Firewalls (WAF) with SQL injection rules'
    ],
    legalWarning: 'SQL injection testing against databases you do not own or lack permission to access is a serious crime. Always ensure proper authorization and limit testing scope.'
  },
  {
    id: 'brute_force',
    name: 'Brute Force Attack',
    description: 'Systematically attempts multiple password combinations to gain unauthorized access to user accounts or systems.',
    category: 'Authentication',
    difficulty: 'Beginner',
    icon: <AuthIcon />,
    pros: [
      'Guaranteed to work given enough time',
      'Effective against weak passwords',
      'Can be automated easily',
      'Works across different authentication systems',
      'Can discover multiple valid credentials'
    ],
    cons: [
      'Time-consuming for strong passwords',
      'Easily detected by monitoring systems',
      'Account lockout mechanisms can prevent success',
      'High network traffic generation',
      'Legal risks if performed without authorization'
    ],
    steps: [
      {
        title: 'Target Assessment',
        description: 'Identify authentication endpoints and analyze login mechanisms.',
        code: `Assessment checklist:
- Login page functionality
- Account lockout policies
- Rate limiting implementation
- Password complexity requirements
- Multi-factor authentication presence`
      },
      {
        title: 'Wordlist Preparation',
        description: 'Prepare comprehensive password lists tailored to the target organization.',
        code: `Wordlist sources:
- Common passwords (rockyou.txt)
- Target-specific terms
- Leaked password databases
- Custom generated lists
- Seasonal/contextual passwords`
      },
      {
        title: 'Attack Configuration',
        description: 'Configure attack parameters to balance speed and stealth.',
        warning: 'Use delays between attempts to avoid detection and account lockouts.'
      },
      {
        title: 'Credential Validation',
        description: 'Verify discovered credentials and document successful authentications.',
        warning: 'Only validate credentials minimally to confirm the vulnerability.'
      }
    ],
    parameters: [
      {
        name: 'Attack Rate',
        description: 'Number of login attempts per second',
        recommended: '1-5 attempts per second',
        impact: 'Higher rates increase detection risk and may trigger lockouts'
      },
      {
        name: 'Wordlist Size',
        description: 'Number of passwords to attempt',
        recommended: '1000-100000 depending on target',
        impact: 'Larger wordlists increase success probability but take more time'
      },
      {
        name: 'Username Strategy',
        description: 'Approach for username enumeration and targeting',
        recommended: 'Common usernames, email patterns, enumerated users',
        impact: 'Accurate usernames significantly improve attack efficiency'
      }
    ],
    defenses: [
      'Strong password policies',
      'Account lockout mechanisms',
      'Rate limiting and CAPTCHA',
      'Multi-factor authentication (MFA)',
      'Account monitoring and alerting',
      'IP-based blocking and geofencing'
    ],
    legalWarning: 'Brute force attacks against systems you do not own or have permission to test constitute unauthorized access attempts and are illegal in most jurisdictions.'
  }
];

interface AttackManualProps {
  language: 'en' | 'hi' | 'hinglish';
  onLanguageChange: (lang: 'en' | 'hi' | 'hinglish') => void;
}

export default function AttackManual({ language, onLanguageChange }: AttackManualProps) {
  const [selectedAttack, setSelectedAttack] = useState<AttackGuide | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const handleViewGuide = (guide: AttackGuide) => {
    setSelectedAttack(guide);
    setDialogOpen(true);
    setActiveStep(0);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedAttack(null);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'success';
      case 'Intermediate': return 'warning';
      case 'Advanced': return 'error';
      case 'Expert': return 'error';
      default: return 'default';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'DoS/DDoS': return 'info';
      case 'Web Application': return 'error';
      case 'Authentication': return 'warning';
      default: return 'default';
    }
  };

  const translateText = (en: string, hi: string, hinglish: string) => {
    switch (language) {
      case 'hi': return hi;
      case 'hinglish': return hinglish;
      default: return en;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {translateText(
            '📚 Attack Manual & Guide',
            '📚 हमले की मैनुअल और गाइड',
            '📚 Attack Manual aur Guide'
          )}
        </Typography>
        
        <Box display="flex" gap={1}>
          <Tooltip title="Language / भाषा">
            <IconButton>
              <TranslateIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant={language === 'en' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => onLanguageChange('en')}
          >
            English
          </Button>
          <Button
            variant={language === 'hi' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => onLanguageChange('hi')}
          >
            हिंदी
          </Button>
          <Button
            variant={language === 'hinglish' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => onLanguageChange('hinglish')}
          >
            Hinglish
          </Button>
        </Box>
      </Box>

      {/* Warning */}
      <Alert severity="error" sx={{ mb: 3 }}>
        <Typography variant="body1" component="div">
          <strong>⚠️ {translateText('LEGAL WARNING', 'कानूनी चेतावनी', 'Legal Warning')}:</strong><br />
          {translateText(
            'These attack techniques are for educational and authorized security testing purposes only. Unauthorized use against systems you do not own or lack permission to test is illegal and unethical.',
            'ये हमले की तकनीकें केवल शैक्षिक और अधिकृत सुरक्षा परीक्षण के उद्देश्यों के लिए हैं। जिन सिस्टम के आप मालिक नहीं हैं या जिन्हें परीक्षण करने की अनुमति नहीं है, उनके विरुद्ध अनधिकृत उपयोग अवैध और अनैतिक है।',
            'Ye attack techniques sirf educational aur authorized security testing ke liye hain. Jo systems aapke nahi hain ya jinko test karne ki permission nahi hai, unke against unauthorized use illegal aur unethical hai.'
          )}
        </Typography>
      </Alert>

      {/* Attack Categories */}
      <Grid container spacing={3}>
        {attackGuides.map((guide) => (
          <Grid item xs={12} md={6} lg={4} key={guide.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box display="flex" alignItems="center" mb={2}>
                  {guide.icon}
                  <Typography variant="h6" component="h2" sx={{ ml: 1 }}>
                    {guide.name}
                  </Typography>
                </Box>

                <Box display="flex" gap={1} mb={2}>
                  <Chip
                    label={guide.category}
                    color={getCategoryColor(guide.category) as any}
                    size="small"
                  />
                  <Chip
                    label={guide.difficulty}
                    color={getDifficultyColor(guide.difficulty) as any}
                    size="small"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" paragraph>
                  {guide.description}
                </Typography>

                <Box mt={2}>
                  <Typography variant="subtitle2" gutterBottom>
                    {translateText('Quick Stats:', 'त्वरित आंकड़े:', 'Quick Stats:')}
                  </Typography>
                  <Typography variant="caption" display="block">
                    📋 {guide.steps.length} {translateText('steps', 'चरण', 'steps')}
                  </Typography>
                  <Typography variant="caption" display="block">
                    ⚙️ {guide.parameters.length} {translateText('parameters', 'पैरामीटर', 'parameters')}
                  </Typography>
                  <Typography variant="caption" display="block">
                    🛡️ {guide.defenses.length} {translateText('defenses', 'बचाव', 'defenses')}
                  </Typography>
                </Box>
              </CardContent>

              <Box p={2}>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => handleViewGuide(guide)}
                  startIcon={<InfoIcon />}
                >
                  {translateText('View Complete Guide', 'पूरी गाइड देखें', 'Complete Guide Dekhen')}
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Detailed Guide Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="lg" fullWidth>
        {selectedAttack && (
          <>
            <DialogTitle>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center">
                  {selectedAttack.icon}
                  <Typography variant="h5" sx={{ ml: 1 }}>
                    {selectedAttack.name}
                  </Typography>
                </Box>
                <Box display="flex" gap={1}>
                  <Chip label={selectedAttack.category} color={getCategoryColor(selectedAttack.category) as any} />
                  <Chip label={selectedAttack.difficulty} color={getDifficultyColor(selectedAttack.difficulty) as any} />
                </Box>
              </Box>
            </DialogTitle>
            
            <DialogContent>
              <Box mb={3}>
                <Alert severity="info">
                  {selectedAttack.description}
                </Alert>
              </Box>

              {/* Pros and Cons */}
              <Grid container spacing={3} mb={3}>
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="success.main">
                        <ProIcon sx={{ mr: 1 }} />
                        {translateText('Advantages', 'फायदे', 'Fayde')}
                      </Typography>
                      <List dense>
                        {selectedAttack.pros.map((pro, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <CheckCircle color="success" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={pro} />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="error.main">
                        <ConIcon sx={{ mr: 1 }} />
                        {translateText('Disadvantages', 'नुकसान', 'Nuksan')}
                      </Typography>
                      <List dense>
                        {selectedAttack.cons.map((con, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <Cancel color="error" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={con} />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Step-by-Step Guide */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <StepIcon sx={{ mr: 1 }} />
                    {translateText('Step-by-Step Guide', 'चरणबद्ध गाइड', 'Step-by-Step Guide')}
                  </Typography>
                  
                  <Stepper activeStep={activeStep} orientation="vertical">
                    {selectedAttack.steps.map((step, index) => (
                      <Step key={index}>
                        <StepLabel>
                          <Typography variant="subtitle1">{step.title}</Typography>
                        </StepLabel>
                        <StepContent>
                          <Typography paragraph>{step.description}</Typography>
                          
                          {step.code && (
                            <Paper elevation={1} sx={{ p: 2, bgcolor: 'grey.100', mb: 2 }}>
                              <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace' }}>
                                {step.code}
                              </Typography>
                            </Paper>
                          )}
                          
                          {step.warning && (
                            <Alert severity="warning" sx={{ mb: 2 }}>
                              {step.warning}
                            </Alert>
                          )}
                          
                          <Box>
                            <Button
                              variant="contained"
                              onClick={() => setActiveStep(index + 1)}
                              sx={{ mt: 1, mr: 1 }}
                              disabled={index === selectedAttack.steps.length - 1}
                            >
                              {index === selectedAttack.steps.length - 1 ? 'Finish' : 'Continue'}
                            </Button>
                            <Button
                              disabled={index === 0}
                              onClick={() => setActiveStep(index - 1)}
                              sx={{ mt: 1, mr: 1 }}
                            >
                              Back
                            </Button>
                          </Box>
                        </StepContent>
                      </Step>
                    ))}
                  </Stepper>
                </CardContent>
              </Card>

              {/* Parameters */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <PerformanceIcon sx={{ mr: 1 }} />
                    {translateText('Attack Parameters', 'हमले के पैरामीटर', 'Attack Parameters')}
                  </Typography>
                  
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell><strong>{translateText('Parameter', 'पैरामीटर', 'Parameter')}</strong></TableCell>
                          <TableCell><strong>{translateText('Description', 'विवरण', 'Description')}</strong></TableCell>
                          <TableCell><strong>{translateText('Recommended', 'सुझावित', 'Recommended')}</strong></TableCell>
                          <TableCell><strong>{translateText('Impact', 'प्रभाव', 'Impact')}</strong></TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedAttack.parameters.map((param, index) => (
                          <TableRow key={index}>
                            <TableCell><strong>{param.name}</strong></TableCell>
                            <TableCell>{param.description}</TableCell>
                            <TableCell><Chip label={param.recommended} color="primary" size="small" /></TableCell>
                            <TableCell>{param.impact}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>

              {/* Defenses */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary.main">
                    🛡️ {translateText('Common Defenses', 'सामान्य बचाव', 'Common Defenses')}
                  </Typography>
                  <List>
                    {selectedAttack.defenses.map((defense, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <SecurityIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText primary={defense} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>

              {/* Legal Warning */}
              <Alert severity="error">
                <Typography variant="body2">
                  <strong>⚖️ {translateText('Legal Notice', 'कानूनी सूचना', 'Legal Notice')}:</strong><br />
                  {selectedAttack.legalWarning}
                </Typography>
              </Alert>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={handleCloseDialog} color="primary">
                {translateText('Close', 'बंद करें', 'Close Kare')}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
