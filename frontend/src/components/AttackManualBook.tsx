import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  BugReport as XSSIcon,
  Storage as SQLIcon,
  Lock as AuthIcon,
  NetworkCheck as NetworkIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  PlayArrow as PlayIcon,
  Settings as SettingsIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';

interface AttackGuide {
  id: string;
  name: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  purpose: string;
  targetTypes: string[];
  parameters: {
    name: string;
    type: string;
    default: string;
    description: string;
  }[];
  steps: string[];
  expectedResults: string[];
  commonIssues: string[];
  tips: string[];
}

const attackGuides: AttackGuide[] = [
  {
    id: 'http_flood',
    name: 'HTTP Flood Attack',
    category: 'DoS/DDoS',
    difficulty: 'Beginner',
    description: 'Overwhelms web servers with legitimate HTTP requests to test server capacity and response under load.',
    purpose: 'Test web server performance, identify resource limits, and validate load balancing configurations.',
    targetTypes: ['Web Servers', 'API Endpoints', 'Load Balancers', 'CDN Services'],
    parameters: [
      { name: 'Attack Intensity', type: 'select', default: 'medium', description: 'Controls overall attack strength (low/medium/high/extreme)' },
      { name: 'Duration', type: 'number', default: '60', description: 'Attack duration in seconds (10-3600)' },
      { name: 'Request Count', type: 'number', default: '1000', description: 'Total HTTP requests to send (100-50000)' },
      { name: 'Concurrent Requests', type: 'number', default: '50', description: 'Simultaneous connections (10-500)' },
      { name: 'Request Delay', type: 'number', default: '0.01', description: 'Delay between requests in seconds (0.001-5.0)' },
      { name: 'HTTP Method', type: 'select', default: 'GET', description: 'HTTP method to use (GET/POST/HEAD)' },
      { name: 'Payload Size', type: 'number', default: '1024', description: 'POST payload size in bytes (100-10000)' }
    ],
    steps: [
      'Set target host (e.g., example.com or 192.168.1.100)',
      'Configure port (80 for HTTP, 443 for HTTPS)',
      'Choose attack intensity based on server capacity',
      'Set appropriate duration for testing needs',
      'Click "Start Attack" and monitor in Live Monitoring tab',
      'Observe response times, success rates, and error patterns',
      'Stop attack when sufficient data is collected'
    ],
    expectedResults: [
      'Increased server response times',
      'HTTP status code distribution (200, 503, 504)',
      'Server resource utilization metrics',
      'Connection timeout events',
      'Rate limiting activation (if configured)'
    ],
    commonIssues: [
      'Target server blocks requests (403 Forbidden)',
      'Network timeouts due to high traffic',
      'Rate limiting triggers too quickly',
      'SSL handshake failures with HTTPS targets'
    ],
    tips: [
      'Start with low intensity to baseline server performance',
      'Use different user agents to simulate realistic traffic',
      'Monitor target server resources during testing',
      'Test different endpoints to identify weak points'
    ]
  },
  {
    id: 'tcp_syn_flood',
    name: 'TCP SYN Flood Attack',
    category: 'Network Layer',
    difficulty: 'Intermediate',
    description: 'Exploits TCP handshake process by sending SYN packets without completing connections.',
    purpose: 'Test network stack resilience, validate SYN flood protections, and assess connection handling.',
    targetTypes: ['Network Services', 'TCP Servers', 'Firewalls', 'Load Balancers'],
    parameters: [
      { name: 'Target Port', type: 'number', default: '80', description: 'TCP port to target (1-65535)' },
      { name: 'Thread Count', type: 'number', default: '100', description: 'Number of attack threads (10-500)' },
      { name: 'Packet Rate', type: 'number', default: '1000', description: 'SYN packets per second (100-10000)' },
      { name: 'Source IP Spoofing', type: 'boolean', default: 'false', description: 'Use random source IPs' },
      { name: 'Duration', type: 'number', default: '30', description: 'Attack duration in seconds' }
    ],
    steps: [
      'Configure target IP address and port',
      'Set thread count based on network capacity',
      'Enable IP spoofing if testing advanced scenarios',
      'Start attack and monitor connection states',
      'Check target server for half-open connections',
      'Observe when connection table becomes full'
    ],
    expectedResults: [
      'Accumulation of half-open TCP connections',
      'Server connection queue exhaustion',
      'Legitimate connection failures',
      'Network resource consumption increase'
    ],
    commonIssues: [
      'SYN cookies prevent connection exhaustion',
      'Firewall blocks or rate limits SYN packets',
      'Network equipment drops packets under load',
      'Insufficient privileges for packet crafting'
    ],
    tips: [
      'Monitor netstat output on target for connection states',
      'Test with SYN cookies disabled to see full impact',
      'Use tcpdump to verify packet transmission',
      'Gradually increase packet rate to find threshold'
    ]
  },
  {
    id: 'udp_flood',
    name: 'UDP Flood Attack',
    category: 'Network Layer',
    difficulty: 'Beginner',
    description: 'Sends large volumes of UDP packets to consume network bandwidth and processing power.',
    purpose: 'Test network bandwidth capacity, UDP service resilience, and network equipment performance.',
    targetTypes: ['UDP Services', 'DNS Servers', 'Game Servers', 'Streaming Services'],
    parameters: [
      { name: 'Target Port', type: 'number', default: '53', description: 'UDP port to target (1-65535)' },
      { name: 'Packet Size', type: 'number', default: '1024', description: 'UDP packet size in bytes (64-65507)' },
      { name: 'Packets Per Second', type: 'number', default: '1000', description: 'Transmission rate (100-10000)' },
      { name: 'Random Ports', type: 'boolean', default: 'false', description: 'Target random ports' },
      { name: 'Duration', type: 'number', default: '30', description: 'Attack duration in seconds' }
    ],
    steps: [
      'Set target IP and UDP port (53 for DNS, 123 for NTP)',
      'Configure packet size for bandwidth testing',
      'Set transmission rate based on network capacity',
      'Enable random ports for broader impact testing',
      'Monitor network utilization during attack',
      'Check target service availability'
    ],
    expectedResults: [
      'Network bandwidth saturation',
      'UDP service response degradation',
      'ICMP destination unreachable messages',
      'Network equipment CPU utilization increase'
    ],
    commonIssues: [
      'ISP traffic shaping limits effectiveness',
      'Target network drops UDP packets',
      'Firewalls block UDP traffic',
      'Rate limiting reduces impact'
    ],
    tips: [
      'Test during off-peak hours for better visibility',
      'Use network monitoring tools to measure impact',
      'Try different packet sizes to find optimal load',
      'Target multiple ports simultaneously for broader testing'
    ]
  },
  {
    id: 'slowloris',
    name: 'Slowloris Attack',
    category: 'Application Layer',
    difficulty: 'Advanced',
    description: 'Maintains many concurrent HTTP connections by sending partial requests slowly.',
    purpose: 'Test web server connection handling, validate timeout configurations, and assess DoS resilience.',
    targetTypes: ['Apache HTTP Server', 'IIS', 'Nginx (older versions)', 'Custom Web Servers'],
    parameters: [
      { name: 'Connection Count', type: 'number', default: '200', description: 'Number of concurrent connections (50-1000)' },
      { name: 'Send Interval', type: 'number', default: '10', description: 'Seconds between header sends (5-60)' },
      { name: 'Connection Timeout', type: 'number', default: '5', description: 'Connection establishment timeout' },
      { name: 'Random User Agents', type: 'boolean', default: 'true', description: 'Use different user agents' },
      { name: 'SSL Support', type: 'boolean', default: 'false', description: 'Target HTTPS endpoints' }
    ],
    steps: [
      'Configure target web server URL',
      'Set connection count based on server limits',
      'Adjust send interval to stay below timeouts',
      'Enable SSL for HTTPS targets',
      'Start attack and monitor connection persistence',
      'Check server for connection pool exhaustion'
    ],
    expectedResults: [
      'Server connection pool exhaustion',
      'New connection request failures',
      'Slow response times for legitimate users',
      'Server timeout configuration exposure'
    ],
    commonIssues: [
      'Modern web servers have Slowloris protection',
      'Load balancers detect and block slow connections',
      'Connection limits prevent full effectiveness',
      'Reverse proxies timeout partial requests'
    ],
    tips: [
      'Test against different web server types',
      'Adjust timing to stay under server timeout limits',
      'Monitor server logs for connection patterns',
      'Use with other attacks for combined effect'
    ]
  },
  {
    id: 'brute_force',
    name: 'Brute Force Attack',
    category: 'Authentication',
    difficulty: 'Intermediate',
    description: 'Systematically attempts username/password combinations to gain unauthorized access.',
    purpose: 'Test password policies, account lockout mechanisms, and authentication security.',
    targetTypes: ['Login Forms', 'SSH Services', 'FTP Servers', 'API Authentication'],
    parameters: [
      { name: 'Username List', type: 'text', default: 'admin,user,test', description: 'Comma-separated usernames to test' },
      { name: 'Password List', type: 'text', default: 'password,123456,admin', description: 'Comma-separated passwords to test' },
      { name: 'Attack Rate', type: 'number', default: '2', description: 'Login attempts per second (1-10)' },
      { name: 'Stop on Success', type: 'boolean', default: 'true', description: 'Stop when valid credentials found' },
      { name: 'Delay on Failure', type: 'number', default: '1', description: 'Delay after failed attempt (seconds)' }
    ],
    steps: [
      'Configure target login endpoint or service',
      'Prepare username and password lists',
      'Set conservative attack rate to avoid lockouts',
      'Enable stopping on successful authentication',
      'Monitor for account lockout responses',
      'Document successful credential discoveries'
    ],
    expectedResults: [
      'Valid username/password combinations discovered',
      'Account lockout mechanism activation',
      'Authentication rate limiting triggers',
      'Password policy enforcement visibility'
    ],
    commonIssues: [
      'Account lockout prevents further testing',
      'CAPTCHA challenges block automation',
      'IP-based blocking after failed attempts',
      'Multi-factor authentication requirements'
    ],
    tips: [
      'Use common password lists for realistic testing',
      'Test account lockout thresholds carefully',
      'Document lockout duration and reset mechanisms',
      'Test from different source IPs to avoid blocking'
    ]
  },
  {
    id: 'credential_stuffing',
    name: 'Credential Stuffing Attack',
    category: 'Authentication',
    difficulty: 'Advanced',
    description: 'Tests previously breached credentials against target authentication systems.',
    purpose: 'Validate credential reuse policies, test account monitoring, and assess authentication security.',
    targetTypes: ['Web Applications', 'Mobile Apps', 'API Endpoints', 'Enterprise Systems'],
    parameters: [
      { name: 'Credential Database', type: 'file', default: 'credentials.txt', description: 'File containing username:password pairs' },
      { name: 'Request Rate', type: 'number', default: '1', description: 'Authentication attempts per second' },
      { name: 'User Agent Rotation', type: 'boolean', default: 'true', description: 'Rotate user agents for stealth' },
      { name: 'Proxy Support', type: 'boolean', default: 'false', description: 'Use proxy rotation' },
      { name: 'Success Indicators', type: 'text', default: 'dashboard,welcome', description: 'Keywords indicating successful login' }
    ],
    steps: [
      'Prepare credential list from known breaches',
      'Configure target authentication endpoint',
      'Set low request rate to avoid detection',
      'Enable user agent and proxy rotation',
      'Define success/failure indicators',
      'Monitor for successful authentications'
    ],
    expectedResults: [
      'Successful logins with reused credentials',
      'Account monitoring alert triggers',
      'Rate limiting or blocking activation',
      'Credential reuse pattern identification'
    ],
    commonIssues: [
      'Rate limiting blocks testing progress',
      'Account monitoring detects unusual activity',
      'Multi-factor authentication prevents access',
      'Invalid credential format parsing errors'
    ],
    tips: [
      'Use realistic timing to mimic human behavior',
      'Test during peak hours when activity is normal',
      'Monitor for behavioral analysis triggers',
      'Document any successful credential pairs found'
    ]
  },
  {
    id: 'xss_attack',
    name: 'Cross-Site Scripting (XSS)',
    category: 'Web Application',
    difficulty: 'Intermediate',
    description: 'Injects malicious scripts into web applications to test input validation and output encoding.',
    purpose: 'Identify XSS vulnerabilities, test input filtering, and validate content security policies.',
    targetTypes: ['Web Forms', 'Search Functions', 'Comment Systems', 'User Profiles'],
    parameters: [
      { name: 'Payload Type', type: 'select', default: 'basic', description: 'XSS payload complexity (basic/advanced/evasion)' },
      { name: 'Injection Points', type: 'text', default: 'all', description: 'Form fields to test (all/specific)' },
      { name: 'Encoding Methods', type: 'select', default: 'url', description: 'Payload encoding (url/html/js/unicode)' },
      { name: 'Context Testing', type: 'boolean', default: 'true', description: 'Test different HTML contexts' },
      { name: 'WAF Evasion', type: 'boolean', default: 'false', description: 'Use WAF bypass techniques' }
    ],
    steps: [
      'Identify input fields and parameters in target application',
      'Select appropriate payload types for testing',
      'Configure injection points and encoding methods',
      'Enable context-aware testing for different HTML locations',
      'Execute payloads and observe application responses',
      'Verify script execution in browser contexts'
    ],
    expectedResults: [
      'Script execution in browser context',
      'Alert dialogs or console output from payloads',
      'DOM manipulation confirmation',
      'Input validation bypass evidence'
    ],
    commonIssues: [
      'Content Security Policy blocks script execution',
      'Input validation filters remove payloads',
      'Output encoding prevents script interpretation',
      'WAF blocks malicious payload patterns'
    ],
    tips: [
      'Test different payload encoding combinations',
      'Try various HTML contexts (attributes, script tags)',
      'Use browser developer tools to verify execution',
      'Document successful payloads for reporting'
    ]
  },
  {
    id: 'sql_injection',
    name: 'SQL Injection',
    category: 'Web Application',
    difficulty: 'Advanced',
    description: 'Tests database interaction points for SQL injection vulnerabilities.',
    purpose: 'Identify SQL injection flaws, test database security, and validate input sanitization.',
    targetTypes: ['Web Forms', 'URL Parameters', 'API Endpoints', 'Search Functions'],
    parameters: [
      { name: 'Injection Type', type: 'select', default: 'union', description: 'SQL injection technique (union/error/time/boolean)' },
      { name: 'Database Type', type: 'select', default: 'mysql', description: 'Target database system (mysql/postgres/mssql/oracle)' },
      { name: 'Payload Intensity', type: 'select', default: 'medium', description: 'Payload complexity level' },
      { name: 'Data Extraction', type: 'boolean', default: 'false', description: 'Attempt data extraction' },
      { name: 'Time Delay', type: 'number', default: '5', description: 'Seconds for time-based detection' }
    ],
    steps: [
      'Identify database-driven functionality in target application',
      'Select appropriate injection technique based on error visibility',
      'Configure database type if known from reconnaissance',
      'Set payload intensity based on testing requirements',
      'Execute injection payloads against identified parameters',
      'Analyze responses for injection confirmation'
    ],
    expectedResults: [
      'Database error messages revealing structure',
      'Modified application behavior indicating injection',
      'Data extraction from database tables',
      'Authentication bypass confirmation'
    ],
    commonIssues: [
      'Parameterized queries prevent injection',
      'Input validation blocks malicious payloads',
      'WAF detects and blocks SQL injection attempts',
      'Database permissions limit exploitation impact'
    ],
    tips: [
      'Start with simple payloads to confirm vulnerability',
      'Use database-specific syntax for better results',
      'Analyze error messages for database information',
      'Test different parameter encoding methods'
    ]
  }
];

const AttackManualBook: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedAccordion, setExpandedAccordion] = useState<string | false>(false);

  const categories = ['all', 'DoS/DDoS', 'Network Layer', 'Application Layer', 'Authentication', 'Web Application'];

  const filteredAttacks = selectedCategory === 'all' 
    ? attackGuides 
    : attackGuides.filter(attack => attack.category === selectedCategory);

  const handleAccordionChange = (panel: string) => (_event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedAccordion(isExpanded ? panel : false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'success';
      case 'Intermediate': return 'warning';
      case 'Advanced': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ width: '100%', p: 2 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          📚 Complete Attack Manual Book
        </Typography>
        <Typography variant="h6" color="textSecondary" gutterBottom>
          Comprehensive Guide for All Available Security Testing Attacks
        </Typography>
        <Alert severity="error" sx={{ mt: 2 }}>
          <Typography variant="body1">
            <strong>⚠️ LEGAL NOTICE:</strong> These attack techniques are for authorized security testing only. 
            Unauthorized use against systems you do not own is illegal and unethical.
          </Typography>
        </Alert>
      </Box>

      {/* Category Filter */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Filter by Attack Category:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {categories.map((category) => (
            <Chip
              key={category}
              label={category === 'all' ? 'All Attacks' : category}
              onClick={() => setSelectedCategory(category)}
              color={selectedCategory === category ? 'primary' : 'default'}
              variant={selectedCategory === category ? 'filled' : 'outlined'}
            />
          ))}
        </Box>
      </Box>

      {/* Quick Reference Table */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📋 Quick Reference Summary
          </Typography>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Attack Name</strong></TableCell>
                  <TableCell><strong>Category</strong></TableCell>
                  <TableCell><strong>Difficulty</strong></TableCell>
                  <TableCell><strong>Primary Target</strong></TableCell>
                  <TableCell><strong>Main Purpose</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAttacks.map((attack) => (
                  <TableRow key={attack.id}>
                    <TableCell>{attack.name}</TableCell>
                    <TableCell>{attack.category}</TableCell>
                    <TableCell>
                      <Chip 
                        label={attack.difficulty} 
                        color={getDifficultyColor(attack.difficulty) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{attack.targetTypes[0]}</TableCell>
                    <TableCell>{attack.purpose.substring(0, 50)}...</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Detailed Attack Guides */}
      <Typography variant="h5" gutterBottom>
        📖 Detailed Attack Guides
      </Typography>

      {filteredAttacks.map((attack) => (
        <Accordion
          key={attack.id}
          expanded={expandedAccordion === attack.id}
          onChange={handleAccordionChange(attack.id)}
          sx={{ mb: 2 }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {attack.category.includes('Web') ? <XSSIcon /> : 
               attack.category.includes('Auth') ? <AuthIcon /> :
               attack.category.includes('Network') ? <NetworkIcon /> : <SecurityIcon />}
              <Box>
                <Typography variant="h6">{attack.name}</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Chip label={attack.category} size="small" color="primary" />
                  <Chip 
                    label={attack.difficulty} 
                    size="small" 
                    color={getDifficultyColor(attack.difficulty) as any}
                  />
                </Box>
              </Box>
            </Box>
          </AccordionSummary>
          
          <AccordionDetails>
            <Grid container spacing={3}>
              {/* Description & Purpose */}
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  📝 Overview
                </Typography>
                <Typography variant="body2" paragraph>
                  <strong>Description:</strong> {attack.description}
                </Typography>
                <Typography variant="body2" paragraph>
                  <strong>Purpose:</strong> {attack.purpose}
                </Typography>
                
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  🎯 Target Types
                </Typography>
                <List dense>
                  {attack.targetTypes.map((target, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemIcon>
                        <CheckIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={target} />
                    </ListItem>
                  ))}
                </List>
              </Grid>

              {/* Parameters */}
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  ⚙️ Configuration Parameters
                </Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Parameter</strong></TableCell>
                        <TableCell><strong>Default</strong></TableCell>
                        <TableCell><strong>Description</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {attack.parameters.map((param, index) => (
                        <TableRow key={index}>
                          <TableCell>{param.name}</TableCell>
                          <TableCell>
                            <Chip label={param.default} size="small" variant="outlined" />
                          </TableCell>
                          <TableCell>{param.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              {/* Step-by-Step Instructions */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  📋 Step-by-Step Execution Guide
                </Typography>
                <Grid container spacing={2}>
                  {attack.steps.map((step, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Chip 
                              label={`Step ${index + 1}`} 
                              color="primary" 
                              size="small" 
                              sx={{ mr: 1 }}
                            />
                            <PlayIcon color="primary" />
                          </Box>
                          <Typography variant="body2">
                            {step}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Grid>

              {/* Expected Results */}
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom color="success.main">
                  ✅ Expected Results
                </Typography>
                <List dense>
                  {attack.expectedResults.map((result, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemIcon>
                        <CheckIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={result} />
                    </ListItem>
                  ))}
                </List>
              </Grid>

              {/* Common Issues */}
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom color="error.main">
                  ⚠️ Common Issues
                </Typography>
                <List dense>
                  {attack.commonIssues.map((issue, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemIcon>
                        <WarningIcon color="error" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={issue} />
                    </ListItem>
                  ))}
                </List>
              </Grid>

              {/* Tips & Best Practices */}
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom color="info.main">
                  💡 Tips & Best Practices
                </Typography>
                <List dense>
                  {attack.tips.map((tip, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemIcon>
                        <SettingsIcon color="info" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={tip} />
                    </ListItem>
                  ))}
                </List>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Footer */}
      <Box sx={{ mt: 4, p: 3, bgcolor: 'grey.100', borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          📞 Need Help?
        </Typography>
        <Typography variant="body2" paragraph>
          This manual covers all available attacks in the application. For additional support:
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="• Check the 'Documentation' tab for more detailed guides" />
          </ListItem>
          <ListItem>
            <ListItemText primary="• Use 'Live Monitoring' tab to observe attack progress" />
          </ListItem>
          <ListItem>
            <ListItemText primary="• Enable 'Advanced Mode' for full parameter control" />
          </ListItem>
          <ListItem>
            <ListItemText primary="• Start with low intensity and gradually increase" />
          </ListItem>
        </List>
      </Box>
    </Box>
  );
};

export default AttackManualBook;
