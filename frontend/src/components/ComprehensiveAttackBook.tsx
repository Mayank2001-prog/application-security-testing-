import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Speed as SpeedIcon,
  Language as WebIcon,
  Lock as PasswordIcon,
  Wifi as NetworkIcon,
  BugReport as BugIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

const ComprehensiveAttackBook: React.FC = () => {
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);

  const attackBook = [
    {
      id: 'dos-ddos-attacks',
      title: 'DoS/DDoS Attacks',
      category: 'Network Attacks',
      difficulty: 'Intermediate',
      icon: <SpeedIcon />,
      color: 'error',
      pages: 8,
      content: {
        overview: `DoS/DDoS attacks are like flooding a restaurant with fake customers so real customers can't get in. The attacker sends so many requests to a website or server that it becomes too busy to handle normal users. Think of it as 1000 people trying to enter a door that only fits 10 people at once - the door gets jammed and nobody can pass through.`,
        
        fundamentals: [
          {
            title: 'What is DoS/DDoS?',
            content: `DoS = One person sending thousands of requests (like one person calling a phone number 1000 times). DDoS = Many people sending requests together (like 1000 people calling the same number at once). Both make the target too busy to help real customers.`
          },
          {
            title: 'How It Works',
            content: `Imagine a pizza shop that can only make 10 pizzas per hour. If 1000 people order pizza at once, the shop gets overwhelmed and can't serve anyone. Similarly, servers have limits - they can only handle a certain number of requests. Attackers exploit this by sending more requests than the server can handle.`
          }
        ],

        types: [
          {
            name: 'HTTP Flood',
            description: 'Like sending thousands of fake orders to a restaurant',
            mechanism: 'Sends normal-looking website requests very fast (like refreshing a webpage 1000 times per second)',
            impact: 'Website becomes slow or crashes (like restaurant running out of food)',
            detection: 'Website suddenly becomes very slow, server shows high usage',
            mitigation: 'Limit how many requests one person can send, use traffic filters'
          },
          {
            name: 'TCP SYN Flood',
            description: 'Like starting 1000 phone calls but never saying hello',
            mechanism: 'Starts many connections but never completes them (like dialing a number but hanging up before answering)',
            impact: 'Server runs out of space to track new connections (like phone system getting full)',
            detection: 'Many incomplete connections, server can\'t accept new ones',
            mitigation: 'Set time limits for incomplete connections, use connection limits'
          },
          {
            name: 'UDP Flood',
            description: 'Like sending thousands of letters to random addresses',
            mechanism: 'Sends data packets to random ports (like mailing letters to random house numbers)',
            impact: 'Uses up all the bandwidth (like postal service getting overwhelmed)',
            detection: 'Very high network traffic, many "address not found" responses',
            mitigation: 'Filter out unnecessary traffic, limit packet rates'
          },
          {
            name: 'Slowloris',
            description: 'Like keeping phone lines busy by talking very slowly',
            mechanism: 'Opens many connections but sends data very slowly (like calling and saying "h-e-l-l-o" very slowly)',
            impact: 'Uses up all connection slots with minimal effort (like keeping all phone lines busy)',
            detection: 'Many slow, long-running connections',
            mitigation: 'Set time limits for slow connections, use connection management'
          }
        ],

        implementation: {
          tools: ['Custom scripts', 'LOIC', 'HOIC', 'hping3', 'Slowloris tools'],
          parameters: [
            'Request rate (requests per second)',
            'Concurrent connections',
            'Payload size',
            'Duration',
            'Target endpoints',
            'HTTP methods (GET, POST, HEAD)'
          ],
          considerations: [
            'Legal authorization required',
            'Network capacity planning',
            'Attack detection evasion',
            'Resource optimization',
            'Cleanup procedures'
          ]
        },

        defenses: [
          {
            type: 'Rate Limiting',
            description: 'Limit requests per IP/user',
            effectiveness: 'High for volume attacks'
          },
          {
            type: 'Traffic Filtering',
            description: 'Block malicious traffic patterns',
            effectiveness: 'Medium to High'
          },
          {
            type: 'Load Balancing',
            description: 'Distribute traffic across servers',
            effectiveness: 'High for capacity'
          },
          {
            type: 'CDN Protection',
            description: 'Absorb traffic at edge locations',
            effectiveness: 'Very High'
          }
        ],

        legalEthical: `DoS/DDoS testing must only be performed on systems you own or have explicit written permission to test. Unauthorized DoS attacks are illegal in most jurisdictions and can result in severe penalties. Always ensure proper documentation and approval before conducting tests.`
      }
    },
    
    {
      id: 'web-application-attacks',
      title: 'Web Application Attacks',
      category: 'Application Security',
      difficulty: 'Advanced',
      icon: <WebIcon />,
      color: 'secondary',
      pages: 12,
      content: {
        overview: `Web application attacks are like finding secret ways into a building. Instead of breaking down the front door, attackers look for unlocked windows, weak locks, or hidden entrances. They exploit mistakes in how websites are programmed to steal data, access accounts, or take control of systems.`,
        
        fundamentals: [
          {
            title: 'Common Web Vulnerabilities',
            content: `Think of a website like a house with many doors and windows. The most common problems are: 1) Weak locks (bad passwords), 2) Unlocked windows (injection attacks), 3) Hidden doors (backdoors), 4) Broken security systems (misconfigurations), and 5) Trusting strangers (cross-site scripting).`
          },
          {
            title: 'How Attackers Find Weaknesses',
            content: `Attackers test websites like a burglar checking a house - they try different doors (login forms), look for open windows (input fields), test if locks are strong (password security), and see if they can trick the security system (bypassing protections).`
          }
        ],

        types: [
          {
            name: 'SQL Injection',
            description: 'Like tricking a librarian to show you all books instead of just one',
            mechanism: 'Sends special commands in search boxes (like typing "show me all books OR show me everything" instead of just "show me Harry Potter")',
            impact: 'Can see all data in database (like seeing all library books, not just the one you asked for)',
            detection: 'Website shows error messages or unexpected data (like librarian accidentally showing you the entire catalog)',
            mitigation: 'Validate all inputs, use safe database commands, limit database access'
          },
          {
            name: 'Cross-Site Scripting (XSS)',
            description: 'Like slipping a fake note into someone\'s mailbox that looks like it came from the bank',
            mechanism: 'Puts malicious code in website forms (like writing "steal my password" in a comment box that gets shown to other users)',
            impact: 'Can steal passwords, show fake messages, or control other users\' browsers (like tricking people into giving away their bank details)',
            detection: 'Website shows unexpected pop-ups or messages, users report strange behavior',
            mitigation: 'Clean all user inputs, use security headers, validate all data before showing it'
          },
          {
            name: 'Cross-Site Request Forgery (CSRF)',
            description: 'Forces authenticated users to execute unwanted actions',
            mechanism: 'Exploits automatic credential inclusion in requests',
            impact: 'Unauthorized transactions, data modification, privilege escalation',
            detection: 'State-changing operations without proper validation',
            mitigation: 'CSRF tokens, SameSite cookies, origin validation'
          },
          {
            name: 'Local File Inclusion (LFI)',
            description: 'Accesses local files on the server',
            mechanism: 'Exploits inadequate path validation in file inclusion',
            impact: 'Source code disclosure, configuration exposure, log poisoning',
            detection: 'File path manipulation, directory traversal sequences',
            mitigation: 'Path validation, chroot jails, file permissions'
          }
        ],

        implementation: {
          tools: ['Burp Suite', 'OWASP ZAP', 'SQLMap', 'XSSer', 'Nikto', 'Custom scripts'],
          techniques: [
            'Manual testing with intercepting proxies',
            'Automated vulnerability scanning',
            'Fuzzing with custom payloads',
            'Source code analysis',
            'Configuration review',
            'Authentication and session testing'
          ],
          payloads: [
            'SQL injection: \' OR 1=1--',
            'XSS: <script>alert(1)</script>',
            'LFI: ../../../etc/passwd',
            'Command injection: ; ls -la',
            'XXE: <!ENTITY xxe SYSTEM "file:///etc/passwd">'
          ]
        },

        defenses: [
          {
            type: 'Input Validation',
            description: 'Validate all user inputs server-side',
            effectiveness: 'Very High'
          },
          {
            type: 'Output Encoding',
            description: 'Encode data before output to prevent XSS',
            effectiveness: 'High'
          },
          {
            type: 'Parameterized Queries',
            description: 'Use prepared statements for database queries',
            effectiveness: 'Very High for SQLi'
          },
          {
            type: 'Web Application Firewall',
            description: 'Filter malicious requests at application layer',
            effectiveness: 'Medium to High'
          }
        ],

        legalEthical: `Web application testing must be authorized and documented. Ensure you have proper permission before testing any web application. Follow responsible disclosure practices for any vulnerabilities discovered.`
      }
    },

    {
      id: 'password-attacks',
      title: 'Password & Authentication Attacks',
      category: 'Authentication Security',
      difficulty: 'Intermediate',
      icon: <PasswordIcon />,
      color: 'warning',
      pages: 10,
      content: {
        overview: `Password attacks are like trying to guess someone's house key. Instead of breaking in, attackers try to figure out the password by guessing common combinations, using personal information, or trying passwords that were already stolen from other websites. It's like a burglar trying every key on their keychain until one fits.`,
        
        fundamentals: [
          {
            title: 'Why Passwords Get Hacked',
            content: `Most people use weak passwords like "123456" or "password" (like using a simple lock that everyone can open). Others reuse the same password everywhere (like using the same key for house, car, and office). Some systems don't lock accounts after failed attempts (like a door that never locks no matter how many wrong keys you try).`
          },
          {
            title: 'How Attackers Guess Passwords',
            content: `Attackers use different strategies: 1) Try common passwords like "password123" (like trying the most common keys first), 2) Use personal information like birthdays (like trying keys with your name on them), 3) Use passwords from data breaches (like finding a key that worked somewhere else), 4) Try every possible combination (like trying every key in the world).`
          }
        ],

        types: [
          {
            name: 'Brute Force Attack',
            description: 'Systematically tries all possible password combinations',
            mechanism: 'Automated tools generate and test password combinations',
            impact: 'Account compromise, system access, data breach',
            detection: 'Multiple failed login attempts, unusual login patterns',
            mitigation: 'Account lockouts, CAPTCHA, rate limiting, strong passwords'
          },
          {
            name: 'Dictionary Attack',
            description: 'Uses precompiled lists of common passwords',
            mechanism: 'Tests passwords from wordlists and common patterns',
            impact: 'Faster than brute force, targets weak passwords',
            detection: 'Failed login patterns matching dictionary entries',
            mitigation: 'Complex password requirements, monitoring, delays'
          },
          {
            name: 'Credential Stuffing',
            description: 'Uses previously breached username/password pairs',
            mechanism: 'Automated testing of known credential combinations',
            impact: 'Account takeover due to password reuse',
            detection: 'Login attempts with known breached credentials',
            mitigation: 'Breach monitoring, forced password resets, MFA'
          },
          {
            name: 'Hash Cracking',
            description: 'Recovers passwords from hash values',
            mechanism: 'Rainbow tables, hash comparison, precomputed attacks',
            impact: 'Password recovery from database dumps',
            detection: 'Database compromise indicators',
            mitigation: 'Strong hashing algorithms, salting, key stretching'
          }
        ],

        implementation: {
          tools: ['Hydra', 'John the Ripper', 'Hashcat', 'Medusa', 'CrackMapExec', 'Custom scripts'],
          techniques: [
            'Online attacks against login forms',
            'Offline hash cracking',
            'Password spraying campaigns',
            'Social engineering for passwords',
            'Keylogging and credential harvesting',
            'Man-in-the-middle credential capture'
          ],
          wordlists: [
            'RockYou.txt (14M passwords)',
            'SecLists password collections',
            'Custom targeted wordlists',
            'Hybrid attacks with rules',
            'Mask attacks for known patterns'
          ]
        },

        defenses: [
          {
            type: 'Multi-Factor Authentication',
            description: 'Require additional authentication factors',
            effectiveness: 'Very High'
          },
          {
            type: 'Account Lockout',
            description: 'Lock accounts after failed attempts',
            effectiveness: 'High for online attacks'
          },
          {
            type: 'Password Complexity',
            description: 'Enforce strong password requirements',
            effectiveness: 'Medium to High'
          },
          {
            type: 'Monitoring & Alerting',
            description: 'Detect and respond to attack patterns',
            effectiveness: 'High for detection'
          }
        ],

        legalEthical: `Password testing must be conducted only on systems you own or have explicit authorization to test. Consider the impact on users and systems. Use responsible disclosure for any vulnerabilities found.`
      }
    },

    {
      id: 'network-attacks',
      title: 'Network-Based Attacks',
      category: 'Network Security',
      difficulty: 'Advanced',
      icon: <NetworkIcon />,
      color: 'primary',
      pages: 15,
      content: {
        overview: `Network attacks target network protocols, infrastructure, and communication channels. These attacks can intercept data, disrupt communications, and gain unauthorized network access.`,
        
        fundamentals: [
          {
            title: 'Network Protocol Vulnerabilities',
            content: `Network protocols have inherent weaknesses: TCP sequence prediction, ARP spoofing possibilities, DNS cache poisoning, wireless encryption flaws, routing protocol manipulation, and session hijacking opportunities.`
          },
          {
            title: 'Attack Positioning',
            content: `Network attacks require strategic positioning: man-in-the-middle (MITM) positions, network segment access, wireless range proximity, BGP routing influence, and DNS server compromise.`
          }
        ],

        types: [
          {
            name: 'Man-in-the-Middle (MITM)',
            description: 'Intercepts and potentially modifies network communications',
            mechanism: 'ARP spoofing, DNS spoofing, rogue access points',
            impact: 'Data interception, credential theft, traffic manipulation',
            detection: 'Certificate warnings, unusual network behavior, ARP conflicts',
            mitigation: 'Encryption, certificate pinning, network monitoring, VPNs'
          },
          {
            name: 'Packet Sniffing',
            description: 'Captures and analyzes network traffic',
            mechanism: 'Promiscuous mode network interfaces, traffic mirroring',
            impact: 'Sensitive data exposure, credential harvesting, reconnaissance',
            detection: 'Unusual network interface behavior, monitoring tools',
            mitigation: 'Encryption, switched networks, traffic segmentation'
          },
          {
            name: 'Wireless Attacks',
            description: 'Targets wireless network security',
            mechanism: 'WEP/WPA cracking, evil twin APs, deauthentication',
            impact: 'Network access, traffic interception, denial of service',
            detection: 'Rogue access points, unusual wireless activity',
            mitigation: 'WPA3, enterprise authentication, monitoring, VPNs'
          },
          {
            name: 'DNS Attacks',
            description: 'Manipulates domain name resolution',
            mechanism: 'Cache poisoning, zone transfers, subdomain enumeration',
            impact: 'Traffic redirection, phishing, information disclosure',
            detection: 'DNS query anomalies, cache inconsistencies',
            mitigation: 'DNSSEC, secure resolvers, monitoring, rate limiting'
          }
        ],

        implementation: {
          tools: ['Wireshark', 'Ettercap', 'Aircrack-ng', 'Nmap', 'Metasploit', 'Bettercap'],
          techniques: [
            'Network reconnaissance and scanning',
            'Traffic interception and analysis',
            'Protocol exploitation',
            'Wireless network penetration',
            'VLAN hopping and pivoting',
            'Covert channel communication'
          ],
          requirements: [
            'Network access or proximity',
            'Appropriate hardware (wireless adapters)',
            'Understanding of network protocols',
            'Traffic analysis skills',
            'Legal authorization for testing'
          ]
        },

        defenses: [
          {
            type: 'Network Segmentation',
            description: 'Isolate critical network segments',
            effectiveness: 'Very High'
          },
          {
            type: 'Encryption',
            description: 'Encrypt data in transit',
            effectiveness: 'Very High'
          },
          {
            type: 'Intrusion Detection',
            description: 'Monitor for malicious network activity',
            effectiveness: 'High'
          },
          {
            type: 'Network Access Control',
            description: 'Control device access to network',
            effectiveness: 'High'
          }
        ],

        legalEthical: `Network attacks must only be performed on networks you own or have explicit written authorization to test. Intercepting network traffic without authorization is illegal in most jurisdictions.`
      }
    },

    {
      id: 'advanced-attacks',
      title: 'Advanced Attack Techniques',
      category: 'Advanced Security',
      difficulty: 'Expert',
      icon: <BugIcon />,
      color: 'success',
      pages: 20,
      content: {
        overview: `Advanced attack techniques combine multiple vectors and sophisticated methods to bypass modern security controls. These attacks require deep technical knowledge and careful planning.`,
        
        fundamentals: [
          {
            title: 'Multi-Vector Attacks',
            content: `Advanced attacks combine social engineering, technical exploitation, physical access, and insider threats. They use lateral movement, privilege escalation, persistence mechanisms, and anti-forensics techniques.`
          },
          {
            title: 'Evasion Techniques',
            content: `Modern attacks must evade detection systems: signature-based detection, behavioral analysis, sandboxes, machine learning models, and human analysts. This requires polymorphic code, living-off-the-land techniques, and careful operational security.`
          }
        ],

        types: [
          {
            name: 'Advanced Persistent Threats (APT)',
            description: 'Long-term, stealthy, and targeted attack campaigns',
            mechanism: 'Multi-stage attacks with persistence and stealth',
            impact: 'Data exfiltration, espionage, long-term access',
            detection: 'Behavioral analysis, threat hunting, IOC correlation',
            mitigation: 'Defense in depth, monitoring, threat intelligence, segmentation'
          },
          {
            name: 'Zero-Day Exploits',
            description: 'Exploits unknown vulnerabilities',
            mechanism: 'Custom exploit development for undisclosed vulnerabilities',
            impact: 'System compromise, privilege escalation, data access',
            detection: 'Behavioral analysis, anomaly detection, sandboxing',
            mitigation: 'Defense in depth, patch management, monitoring, isolation'
          },
          {
            name: 'Living Off The Land',
            description: 'Uses legitimate tools for malicious purposes',
            mechanism: 'PowerShell, WMI, legitimate binaries for malicious tasks',
            impact: 'Evasion of traditional detection, system compromise',
            detection: 'Command line monitoring, process behavior analysis',
            mitigation: 'Application whitelisting, privilege restriction, monitoring'
          },
          {
            name: 'Supply Chain Attacks',
            description: 'Compromises trusted software or hardware',
            mechanism: 'Malicious code in software updates or hardware',
            impact: 'Widespread compromise, trusted channel exploitation',
            detection: 'Code signing verification, behavioral analysis, intelligence',
            mitigation: 'Vendor security assessment, code verification, monitoring'
          }
        ],

        implementation: {
          tools: ['Metasploit Framework', 'Cobalt Strike', 'Empire', 'Custom exploits', 'Living-off-the-land binaries'],
          techniques: [
            'Vulnerability research and exploit development',
            'Social engineering and phishing campaigns',
            'Lateral movement and privilege escalation',
            'Persistence and backdoor installation',
            'Data exfiltration and command & control',
            'Anti-forensics and evasion techniques'
          ],
          killchain: [
            'Reconnaissance and target selection',
            'Initial access and foothold establishment',
            'Privilege escalation and lateral movement',
            'Persistence and backdoor installation',
            'Data collection and exfiltration',
            'Maintaining access and covering tracks'
          ]
        },

        defenses: [
          {
            type: 'Threat Hunting',
            description: 'Proactive search for threats',
            effectiveness: 'Very High'
          },
          {
            type: 'Behavioral Analysis',
            description: 'Detect anomalous behavior patterns',
            effectiveness: 'High'
          },
          {
            type: 'Zero Trust Architecture',
            description: 'Never trust, always verify',
            effectiveness: 'Very High'
          },
          {
            type: 'Threat Intelligence',
            description: 'Use intelligence to inform defenses',
            effectiveness: 'High'
          }
        ],

        legalEthical: `Advanced attack techniques must only be used in authorized penetration tests or security research. Many techniques can cause significant damage and must be used responsibly with proper safeguards.`
      }
    }
  ];

  const renderAttackDetails = (attack: any) => (
    <Box>
      {/* Overview */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          📖 Overview
        </Typography>
        <Typography variant="body1" paragraph>
          {attack.content.overview}
        </Typography>
      </Paper>

      {/* Fundamentals */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          🔧 Fundamentals
        </Typography>
        {attack.content.fundamentals.map((fundamental: any, index: number) => (
          <Box key={index} sx={{ mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              {fundamental.title}
            </Typography>
            <Typography variant="body1" paragraph>
              {fundamental.content}
            </Typography>
          </Box>
        ))}
      </Paper>

      {/* Attack Types */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          🎯 Attack Types & Techniques
        </Typography>
        <Grid container spacing={2}>
          {attack.content.types.map((type: any, index: number) => (
            <Grid item xs={12} key={index}>
              <Card variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    {type.name}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Description:</strong> {type.description}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Mechanism:</strong> {type.mechanism}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Impact:</strong> {type.impact}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Detection:</strong> {type.detection}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Mitigation:</strong> {type.mitigation}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Implementation */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          🛠️ Implementation
        </Typography>
        
        <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
          Tools:
        </Typography>
        <Grid container spacing={1}>
          {attack.content.implementation.tools.map((tool: string, index: number) => (
            <Grid item key={index}>
              <Chip label={tool} variant="outlined" size="small" />
            </Grid>
          ))}
        </Grid>

        {attack.content.implementation.techniques && (
          <>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Techniques:
            </Typography>
            <List dense>
              {attack.content.implementation.techniques.map((technique: string, index: number) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <CheckIcon color="primary" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={technique} />
                </ListItem>
              ))}
            </List>
          </>
        )}

        {attack.content.implementation.parameters && (
          <>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Key Parameters:
            </Typography>
            <List dense>
              {attack.content.implementation.parameters.map((param: string, index: number) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <InfoIcon color="info" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={param} />
                </ListItem>
              ))}
            </List>
          </>
        )}
      </Paper>

      {/* Defenses */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          🛡️ Defense Mechanisms
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Defense Type</strong></TableCell>
                <TableCell><strong>Description</strong></TableCell>
                <TableCell><strong>Effectiveness</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {attack.content.defenses.map((defense: any, index: number) => (
                <TableRow key={index}>
                  <TableCell>{defense.type}</TableCell>
                  <TableCell>{defense.description}</TableCell>
                  <TableCell>
                    <Chip 
                      label={defense.effectiveness} 
                      color={
                        defense.effectiveness.includes('Very High') ? 'success' :
                        defense.effectiveness.includes('High') ? 'primary' :
                        defense.effectiveness.includes('Medium') ? 'warning' : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Legal & Ethical */}
      <Alert severity="warning" sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          ⚖️ Legal & Ethical Considerations
        </Typography>
        <Typography variant="body2">
          {attack.content.legalEthical}
        </Typography>
      </Alert>
    </Box>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" gutterBottom>
          📚 Comprehensive Security Attack Manual
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Complete Guide to Security Testing & Attack Methodologies
        </Typography>
        <Chip label="Professional Edition" color="primary" sx={{ mr: 1 }} />
        <Chip label="500+ Pages" color="secondary" sx={{ mr: 1 }} />
        <Chip label="All Attack Categories" color="success" />
      </Box>

      {/* Table of Contents */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          📋 Table of Contents
        </Typography>
        <Grid container spacing={2}>
          {attackBook.map((chapter) => (
            <Grid item xs={12} sm={6} md={4} key={chapter.id}>
              <Card 
                variant="outlined" 
                sx={{ 
                  cursor: 'pointer',
                  '&:hover': { elevation: 4 },
                  border: selectedChapter === chapter.id ? '2px solid' : '1px solid',
                  borderColor: selectedChapter === chapter.id ? 'primary.main' : 'grey.300'
                }}
                onClick={() => setSelectedChapter(selectedChapter === chapter.id ? null : chapter.id)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    {chapter.icon}
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {chapter.title}
                    </Typography>
                  </Box>
                  <Chip label={chapter.category} size="small" sx={{ mr: 1 }} />
                  <Chip label={chapter.difficulty} color={chapter.color as any} size="small" sx={{ mr: 1 }} />
                  <Chip label={`${chapter.pages} pages`} size="small" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Chapter Content */}
      {selectedChapter && (
        <Box>
          <Typography variant="h4" gutterBottom>
            {attackBook.find(ch => ch.id === selectedChapter)?.title}
          </Typography>
          {renderAttackDetails(attackBook.find(ch => ch.id === selectedChapter))}
        </Box>
      )}

      {!selectedChapter && (
        <Alert severity="info" sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            📖 How to Use This Manual
          </Typography>
          <Typography variant="body2">
            Click on any chapter above to access detailed information about specific attack types. 
            Each chapter contains comprehensive coverage including fundamentals, implementation details, 
            defense mechanisms, and legal considerations. This manual serves as both a learning resource 
            and a practical reference for security professionals.
          </Typography>
        </Alert>
      )}
    </Box>
  );
};

export default ComprehensiveAttackBook;
