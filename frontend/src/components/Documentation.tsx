import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tab,
  Tabs,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  BugReport as XSSIcon,
  Lock as AuthIcon,
  Router as NetworkIcon,
  Info as InfoIcon,
  PlayArrow as PlayIcon,
  MenuBook as ManualIcon,
  School as LearningIcon,
} from '@mui/icons-material';

// Import manual components
import ComprehensiveAttackBook from './ComprehensiveAttackBook';
import AttackManualBook from './AttackManualBook';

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
      id={`documentation-tabpanel-${index}`}
      aria-labelledby={`documentation-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const Documentation: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [expandedAccordion, setExpandedAccordion] = useState<string | false>(false);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleAccordionChange = (panel: string) => (_event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedAccordion(isExpanded ? panel : false);
  };

  const attackCategories = {
    network: {
      title: 'Network Layer Attacks',
      icon: NetworkIcon,
      color: '#ff5722',
      description: 'Test network infrastructure resilience against various flooding attacks',
      attacks: [
        {
          name: 'TCP SYN Flood',
          description: 'Overwhelms server by sending many connection requests without completing handshake',
          severity: 'High',
          possibilities: '10,000+ connections/sec',
          workingPrinciple: 'Exploits TCP three-way handshake by sending SYN packets but never responding to SYN-ACK, causing server to keep connections open until timeout',
          parameters: ['Target IP Address', 'Target Port', 'Thread Count (100-500)', 'Duration in seconds'],
          steps: [
            'Enter target server IP address and port number',
            'Set thread count (recommended: start with 100, increase gradually)',
            'Specify attack duration in seconds',
            'Click start and monitor system resources in real-time'
          ],
          code: `# TCP SYN Flood Configuration
target_ip = "192.168.1.100"      # Target server IP
target_port = 80                 # Target port (80 for HTTP, 443 for HTTPS)
threads = 200                    # Number of concurrent threads
duration = 30                    # Attack duration in seconds`,
          impact: 'Server runs out of connection slots, legitimate users cannot connect',
          detection: 'High number of half-open connections, unusual SYN packet volume',
          mitigation: 'Enable SYN cookies, implement rate limiting, configure proper firewall rules'
        },
        {
          name: 'UDP Flood',
          description: 'Floods target with UDP packets to consume bandwidth and processing power',
          severity: 'High',
          possibilities: '50,000+ packets/sec',
          workingPrinciple: 'Sends large volume of UDP packets to random ports on target system, forcing it to respond with ICMP unreachable messages',
          parameters: ['Target IP', 'Port Range', 'Packet Size (bytes)', 'Thread Count'],
          steps: [
            'Enter target IP address',
            'Specify port range (e.g., 1-65535) or single port',
            'Set packet size (larger packets = more bandwidth consumption)',
            'Configure thread count and launch attack'
          ],
          code: `# UDP Flood Configuration
target_ip = "192.168.1.100"      # Target system IP
port_range = [53, 80, 443, 8080] # Common service ports
packet_size = 1024               # Packet size in bytes
threads = 300                    # Concurrent threads`,
          impact: 'Network bandwidth saturation, service unavailability, high CPU usage',
          detection: 'Unusual UDP traffic spikes, high packet rates on non-standard ports',
          mitigation: 'Implement UDP rate limiting, traffic filtering, network-level protection'
        },
        {
          name: 'ICMP Flood (Ping Flood)',
          description: 'Overwhelms target with ICMP echo requests (pings)',
          severity: 'Medium',
          possibilities: '20,000+ pings/sec',
          workingPrinciple: 'Sends continuous stream of ICMP echo requests to consume network bandwidth and processing resources',
          parameters: ['Target IP', 'Packet Size', 'Thread Count', 'Send Interval'],
          steps: [
            'Enter target IP address',
            'Set ICMP packet size (maximum: 65,536 bytes)',
            'Configure thread count and send interval',
            'Execute attack and monitor network performance'
          ],
          code: `# ICMP Flood Configuration
target_ip = "192.168.1.100"      # Target IP address
packet_size = 65536              # Large packet size for maximum impact
threads = 150                    # Number of sending threads
interval = 0.001                 # Very fast sending interval`,
          impact: 'Network congestion, slower response times, potential service degradation',
          detection: 'High volume of ICMP traffic, increased ping response times',
          mitigation: 'ICMP rate limiting, disable ping responses, traffic shaping'
        },
        {
          name: 'DNS Amplification',
          description: 'Uses open DNS resolvers to amplify attack traffic by up to 100x',
          severity: 'Critical',
          possibilities: '100x traffic amplification',
          workingPrinciple: 'Sends small DNS queries to open resolvers with spoofed source IP (victim), causing large responses to flood the victim',
          parameters: ['Victim IP', 'DNS Resolver List', 'Query Type', 'Amplification Factor'],
          steps: [
            'Specify victim IP address (target to flood)',
            'Load list of open DNS resolvers from internet',
            'Select query type (ANY, TXT for maximum amplification)',
            'Launch amplified attack through multiple resolvers'
          ],
          code: `# DNS Amplification Configuration
victim_ip = "192.168.1.100"      # Target victim IP
dns_servers = ["8.8.8.8", "1.1.1.1"]  # Open DNS resolvers
query_type = "ANY"               # Query type for large responses
domain = "isc.org"               # Domain with large DNS records`,
          impact: 'Massive traffic amplification (50-100x), severe DDoS effect',
          detection: 'Unusual DNS query patterns, traffic source analysis, response size monitoring',
          mitigation: 'Disable open DNS recursion, implement BCP38, response rate limiting'
        }
      ]
    },
    application: {
      title: 'Application Layer Attacks',
      icon: SecurityIcon,
      color: '#2196f3',
      description: 'Test web application resilience against various HTTP-based attacks',
      attacks: [
        {
          name: 'HTTP Flood',
          description: 'Overwhelms web server with legitimate-looking HTTP requests',
          severity: 'High',
          possibilities: '5,000+ requests/sec',
          workingPrinciple: 'Sends high volume of HTTP requests to exhaust server resources like CPU, memory, and connection pools',
          parameters: ['Target URL', 'HTTP Method', 'Thread Count', 'Custom Headers'],
          steps: [
            'Enter complete target URL (http://example.com/page)',
            'Select HTTP method (GET for simple, POST for complex)',
            'Add custom headers to bypass basic filtering',
            'Set thread count and duration, then launch attack'
          ],
          code: `# HTTP Flood Configuration
target_url = "http://example.com/api/endpoint"
method = "GET"                   # or "POST" for form submissions
threads = 500                    # Concurrent request threads
headers = {
    "User-Agent": "Mozilla/5.0 TestBot",
    "Accept": "*/*",
    "Connection": "keep-alive"
}`,
          impact: 'Web server overload, slow page loading, complete service denial',
          detection: 'High HTTP request rates, unusual user-agent patterns, bandwidth spikes',
          mitigation: 'Rate limiting, CAPTCHA challenges, WAF deployment, load balancing'
        },
        {
          name: 'Slowloris Attack',
          description: 'Keeps many connections open with slow, partial HTTP requests',
          severity: 'High',
          possibilities: '500+ slow connections',
          workingPrinciple: 'Opens many HTTP connections and sends partial headers very slowly, exhausting server connection pool',
          parameters: ['Target Host', 'Target Port', 'Connection Count', 'Send Interval'],
          steps: [
            'Enter target hostname and port (usually 80 or 443)',
            'Set number of connections to maintain (start with 100)',
            'Configure slow send interval (10-15 seconds)',
            'Initiate attack and monitor connection pool usage'
          ],
          code: `# Slowloris Configuration
target_host = "example.com"      # Target hostname
target_port = 80                 # HTTP port (80) or HTTPS (443)
connections = 500                # Number of slow connections
send_interval = 15               # Seconds between partial sends`,
          impact: 'Connection pool exhaustion, new connections rejected, service unavailable',
          detection: 'Many incomplete HTTP requests, connection timeouts, slow response times',
          mitigation: 'Connection limits per IP, request timeouts, reverse proxy protection'
        }
      ]
    },
    web: {
      title: 'Web Application Security',
      icon: XSSIcon,
      color: '#ff9800',
      description: 'Test for common web vulnerabilities like XSS and SQL injection',
      attacks: [
        {
          name: 'Cross-Site Scripting (XSS)',
          description: 'Injects malicious JavaScript code into web applications',
          severity: 'Critical',
          possibilities: '1000+ payload variations',
          workingPrinciple: 'Exploits insufficient input validation to inject scripts that execute in victims browsers',
          parameters: ['Target URL', 'Vulnerable Parameters', 'Payload Type', 'Context Detection'],
          steps: [
            'Enter target web application URL',
            'Identify input fields (search boxes, forms, URL parameters)',
            'Select XSS type: Reflected, Stored, or DOM-based',
            'Test context-aware payloads and analyze responses'
          ],
          code: `# XSS Testing Configuration
target_url = "http://example.com/search.php"
parameters = ["q", "name", "comment"]    # Vulnerable input fields
payloads = [
    "<script>alert('XSS')</script>",      # Basic script injection
    "javascript:alert('XSS')",           # JavaScript protocol
    "<img src=x onerror=alert('XSS')>"   # Event handler injection
]`,
          impact: 'Session hijacking, credential theft, admin account takeover, user redirection',
          detection: 'Script execution in browser, unexpected JavaScript behavior, DOM manipulation',
          mitigation: 'Input validation, output encoding, Content Security Policy, secure coding'
        },
        {
          name: 'SQL Injection',
          description: 'Manipulates database queries through malicious SQL code injection',
          severity: 'Critical',
          possibilities: '500+ injection techniques',
          workingPrinciple: 'Exploits insufficient input sanitization to inject SQL commands into database queries',
          parameters: ['Target URL', 'Parameters', 'Database Type', 'Injection Method'],
          steps: [
            'Enter target application URL with parameters',
            'Identify database type (MySQL, PostgreSQL, MSSQL, Oracle)',
            'Select injection technique (Union, Boolean-based, Time-based)',
            'Test payloads, enumerate database structure, extract data'
          ],
          code: `# SQL Injection Configuration
target_url = "http://example.com/login.php"
parameters = ["username", "password"]    # Injectable parameters
payloads = [
    "' OR '1'='1' --",                   # Basic authentication bypass
    "'; DROP TABLE users; --",          # Destructive injection
    "' UNION SELECT 1,user(),database() --"  # Information gathering
]`,
          impact: 'Complete database access, data theft, data modification, system compromise',
          detection: 'SQL errors in responses, unusual database queries, data access anomalies',
          mitigation: 'Prepared statements, input validation, least privilege access, WAF protection'
        }
      ]
    },
    authentication: {
      title: 'Authentication Testing',
      icon: AuthIcon,
      color: '#9c27b0',
      description: 'Test authentication mechanisms against various attack methods',
      attacks: [
        {
          name: 'Brute Force Attack',
          description: 'Systematically tries different password combinations',
          severity: 'High',
          possibilities: '10,000+ attempts/minute',
          workingPrinciple: 'Uses dictionary or systematic approach to guess passwords by trying multiple combinations',
          parameters: ['Login URL', 'Username List', 'Password Dictionary', 'Thread Count'],
          steps: [
            'Enter target login page URL',
            'Upload username list or use common usernames (admin, user, test)',
            'Select password dictionary (common passwords, leaked passwords)',
            'Set thread count (10-50 recommended) and start attack'
          ],
          code: `# Brute Force Configuration
target_url = "http://example.com/login"
usernames = ["admin", "administrator", "root", "user"]
passwords = ["password", "123456", "admin", "password123"]
threads = 20                     # Concurrent login attempts
delay = 0.5                      # Delay between attempts (seconds)`,
          impact: 'Account compromise, unauthorized access, potential data breach',
          detection: 'Multiple failed login attempts, suspicious IP patterns, rapid login tries',
          mitigation: 'Account lockout policies, CAPTCHA, rate limiting, strong password requirements'
        },
        {
          name: 'Credential Stuffing',
          description: 'Tests previously breached username/password combinations',
          severity: 'Critical',
          possibilities: 'Millions of credential pairs',
          workingPrinciple: 'Uses credentials from previous data breaches to attempt login on target application',
          parameters: ['Target URL', 'Credential Database', 'Proxy Rotation', 'Success Detection'],
          steps: [
            'Enter target application login endpoint',
            'Load credential database from previous breaches',
            'Enable proxy rotation to avoid IP blocking',
            'Configure success/failure indicators and execute test'
          ],
          code: `# Credential Stuffing Configuration
target_url = "http://example.com/api/login"
credential_file = "breach_database.txt"  # Format: username:password
proxies = ["proxy1:8080", "proxy2:8080"] # Proxy rotation list
success_indicators = ["dashboard", "welcome", "profile"]`,
          impact: 'Multiple account compromise, mass data access, financial losses',
          detection: 'Distributed login attempts, unusual geographic login patterns',
          mitigation: 'Multi-factor authentication, device fingerprinting, behavioral analysis'
        }
      ]
    }
  };

  const quickStartGuide = [
    {
      step: 1,
      title: '🎯 Attack Configuration Setup',
      description: 'सबसे पहले target और parameters को properly configure करें',
      actions: [
        '🖥️ Target Host: Server का IP address या domain name enter करें (example: google.com)',
        '🔌 Port: 80 (HTTP), 443 (HTTPS), 22 (SSH), या custom port specify करें',
        '📁 Path: Specific URL path enter करें (/, /login, /api/data)',
        '🔒 SSL: HTTPS के लिए SSL option enable करें',
        '⚠️ Permission: केवल अपने owned systems पर test करें!'
      ]
    },
    {
      step: 2,
      title: '⚙️ Attack Parameters Control',
      description: 'Attack की intensity और duration को अपने according set करें',
      actions: [
        '🔥 Intensity Selection: Low (testing), Medium (normal), High (stress), Extreme (maximum)',
        '⏱️ Duration: 10 seconds (quick test) से 60 minutes (extended test) तक',
        '📊 Request Count: 100-50,000 requests specify करें',
        '🚀 Concurrent Threads: 10-500 parallel connections set करें',
        '⏰ Request Delay: 0.001s (fast) से 5s (slow) तक delay control'
      ]
    },
    {
      step: 3,
      title: '🚀 Attack Execution',
      description: 'Attack को launch करें और monitor करें',
      actions: [
        '▶️ Start Attack: Configuration complete करने के बाद "Start Attack" button click करें',
        '🆔 Attack ID: Attack start होने पर unique ID note कर लें',
        '📊 Live Monitoring: "Live Monitoring" tab में real-time stats देखें',
        '📈 Progress Tracking: Response times, success rate, error count monitor करें',
        '🛑 Stop Control: जरूरत पड़ने पर "Stop" button से attack रोक सकते हैं'
      ]
    },
    {
      step: 4,
      title: '📊 Results Analysis',
      description: 'Attack results को analyze करें और insights निकालें',
      actions: [
        '📈 Performance Metrics: Average response time, requests/second, data transferred',
        '✅ Success Rate: Successful vs failed requests का ratio check करें',
        '🚨 Error Analysis: Error messages और status codes review करें',
        '🔍 Vulnerability Detection: XSS, SQLi के लिए vulnerability results देखें',
        '📝 Report Generation: Attack summary और recommendations note करें'
      ]
    }
  ];

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
          <SecurityIcon sx={{ mr: 2, fontSize: 40 }} />
          Security Testing Documentation
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Complete guide for penetration testing and security assessment
        </Typography>
        
        <Alert severity="warning" sx={{ mt: 2, mb: 3 }}>
          <Typography variant="body2">
            <strong>⚠️ Legal Notice:</strong> This tool is for authorized testing only. 
            Using it on systems without permission is illegal and unethical.
          </Typography>
        </Alert>
      </Box>

      {/* Main Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="documentation tabs">
          <Tab label="Attack Categories" />
          <Tab label="Quick Start Guide" />
          <Tab label="Best Practices" />
          <Tab label="Troubleshooting" />
          <Tab label="Comprehensive Attack Book" icon={<LearningIcon />} />
          <Tab label="Attack Manual Book" icon={<ManualIcon />} />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          {Object.entries(attackCategories).map(([key, category]) => {
            const IconComponent = category.icon;
            return (
              <Grid item xs={12} key={key}>
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <IconComponent sx={{ mr: 2, color: category.color, fontSize: 32 }} />
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', color: category.color }}>
                          {category.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {category.description}
                        </Typography>
                      </Box>
                    </Box>
                    
                    {category.attacks.map((attack, index) => (
                      <Accordion
                        key={`${key}-${index}`}
                        expanded={expandedAccordion === `${key}-${index}`}
                        onChange={handleAccordionChange(`${key}-${index}`)}
                        sx={{ mb: 1 }}
                      >
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                              {attack.name}
                            </Typography>
                            <Chip 
                              label={attack.severity} 
                              color={attack.severity === 'Critical' ? 'error' : attack.severity === 'High' ? 'warning' : 'info'}
                              size="small"
                              sx={{ mr: 2 }}
                            />
                            <Chip 
                              label={attack.possibilities} 
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Grid container spacing={3}>
                            {/* Description */}
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                📖 What is this attack?
                              </Typography>
                              <Typography variant="body2" paragraph>
                                {attack.description}
                              </Typography>
                              
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                ⚙️ How does it work?
                              </Typography>
                              <Typography variant="body2" paragraph>
                                {attack.workingPrinciple}
                              </Typography>
                              
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                💥 Potential Impact
                              </Typography>
                              <Typography variant="body2" paragraph>
                                {attack.impact}
                              </Typography>
                            </Grid>
                            
                            {/* Parameters and Steps */}
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                🔧 Required Parameters
                              </Typography>
                              <List dense>
                                {attack.parameters.map((param, i) => (
                                  <ListItem key={i}>
                                    <ListItemIcon>
                                      <InfoIcon color="primary" />
                                    </ListItemIcon>
                                    <ListItemText primary={param} />
                                  </ListItem>
                                ))}
                              </List>
                              
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1, mt: 2 }}>
                                📋 Step-by-Step Instructions
                              </Typography>
                              <List dense>
                                {attack.steps.map((step, i) => (
                                  <ListItem key={i}>
                                    <ListItemIcon>
                                      <Chip label={i + 1} size="small" color="primary" />
                                    </ListItemIcon>
                                    <ListItemText primary={step} />
                                  </ListItem>
                                ))}
                              </List>
                            </Grid>
                            
                            {/* Code Example */}
                            <Grid item xs={12}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                💻 Configuration Example
                              </Typography>
                              <Box sx={{ 
                                p: 2, 
                                backgroundColor: 'grey.900', 
                                color: 'common.white',
                                borderRadius: 1,
                                fontFamily: 'monospace'
                              }}>
                                <pre style={{ margin: 0, fontSize: '14px', lineHeight: 1.5 }}>
                                  {attack.code}
                                </pre>
                              </Box>
                            </Grid>
                            
                            {/* Detection and Mitigation */}
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                🔍 How to detect this attack
                              </Typography>
                              <Typography variant="body2" paragraph>
                                {attack.detection}
                              </Typography>
                            </Grid>
                            
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                🛡️ How to defend against it
                              </Typography>
                              <Typography variant="body2" paragraph>
                                {attack.mitigation}
                              </Typography>
                            </Grid>
                          </Grid>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
          🚀 Quick Start Guide for Beginners
        </Typography>
        
        <Grid container spacing={3}>
          {quickStartGuide.map((guide) => (
            <Grid item xs={12} md={6} key={guide.step}>
              <Card sx={{ height: '100%', border: '2px solid', borderColor: 'primary.main' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Chip 
                      label={`Step ${guide.step}`} 
                      color="primary" 
                      sx={{ mr: 2 }}
                    />
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {guide.title}
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" paragraph sx={{ fontStyle: 'italic' }}>
                    {guide.description}
                  </Typography>
                  
                  <List dense>
                    {guide.actions.map((action, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <PlayIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText primary={action} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Alert severity="info" sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            💡 Pro Tips for Beginners
          </Typography>
          <Typography variant="body2">
            • Always start with the lowest intensity settings<br/>
            • Test on your own systems first to understand the effects<br/>
            • Keep monitoring dashboard open during attacks<br/>
            • Have an emergency stop plan ready<br/>
            • Document everything for learning and reporting
          </Typography>
        </Alert>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
          🏆 Security Testing Best Practices
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ border: '2px solid', borderColor: 'success.main' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  ✅ Do's (Always Follow These)
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText primary="Get written authorization before testing any system" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Use isolated test environments when possible" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Start with low intensity and gradually increase" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Keep detailed logs of all testing activities" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Monitor system performance during tests" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Have emergency procedures ready" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Test during agreed maintenance windows" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Document findings professionally" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card sx={{ border: '2px solid', borderColor: 'error.main' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: 'error.main' }}>
                  ❌ Don'ts (Never Do These)
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText primary="Never test systems without explicit permission" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Don't test production systems during business hours" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Never start with maximum intensity settings" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Don't run attacks without monitoring capabilities" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Never access or modify personal data" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Don't cause permanent damage or data loss" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Never share discovered vulnerabilities publicly" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Don't ignore legal and ethical boundaries" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Alert severity="warning" sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            ⚖️ Legal and Ethical Considerations
          </Typography>
          <Typography variant="body2">
            Security testing can have serious legal implications. Always ensure you have proper authorization, 
            follow responsible disclosure practices, and comply with local laws and regulations. 
            When in doubt, consult with legal experts before proceeding.
          </Typography>
        </Alert>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
          🔧 Common Issues and Solutions
        </Typography>
        
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6">🔌 Connection Problems</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography paragraph>
              <strong>Problem:</strong> Cannot connect to backend server
            </Typography>
            <Typography paragraph>
              <strong>Solutions:</strong>
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="Check if backend server is running: python app.py" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Verify port 5000 is available and not blocked" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Check firewall settings and network connectivity" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Ensure virtual environment is activated" />
              </ListItem>
            </List>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6">🚫 Attack Won't Start</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography paragraph>
              <strong>Problem:</strong> Attack fails to start or immediately stops
            </Typography>
            <Typography paragraph>
              <strong>Solutions:</strong>
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="Verify all required parameters are correctly filled" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Check if target IP/URL is reachable (ping test)" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Ensure Python dependencies are properly installed" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Verify sufficient system permissions for network operations" />
              </ListItem>
            </List>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6">⚡ Performance Issues</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography paragraph>
              <strong>Problem:</strong> Attack performance is slower than expected
            </Typography>
            <Typography paragraph>
              <strong>Solutions:</strong>
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="Reduce thread count to match your system capabilities" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Monitor system resources (CPU, memory, network)" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Check available network bandwidth" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Consider target server capacity and limitations" />
              </ListItem>
            </List>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6">📊 No Monitoring Data</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography paragraph>
              <strong>Problem:</strong> Monitoring shows 0% usage or no data
            </Typography>
            <Typography paragraph>
              <strong>Solutions:</strong>
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="Refresh the monitoring page and wait for data updates" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Check if backend monitoring endpoints are working" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Verify attacks are actually running and generating traffic" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Check browser console for JavaScript errors" />
              </ListItem>
            </List>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      <TabPanel value={tabValue} index={4}>
        <ComprehensiveAttackBook />
      </TabPanel>

      <TabPanel value={tabValue} index={5}>
        <AttackManualBook />
      </TabPanel>
    </Box>
  );
};

export default Documentation;
