import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Lock as LockIcon,
  CheckCircle as CheckIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Upload as UploadIcon
} from '@mui/icons-material';

interface PasswordAnalyzerProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const PasswordAnalyzer: React.FC<PasswordAnalyzerProps> = ({ onShowNotification }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);

  // Form state
  const [passwordList, setPasswordList] = useState('');
  const [analysisTypes, setAnalysisTypes] = useState(['strength', 'common', 'policy']);
  const [entropyThreshold, setEntropyThreshold] = useState(60);
  const [bruteForceSimulation, setBruteForceSimulation] = useState(true);
  const [passwordPolicy, setPasswordPolicy] = useState({
    min_length: 8,
    max_length: 128,
    require_uppercase: true,
    require_lowercase: true,
    require_numbers: true,
    require_special_chars: true,
    min_special_chars: 1,
    forbid_common_words: true,
    forbid_personal_info: true
  });

  const handleAnalysisTypesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const checked = event.target.checked;
    
    if (checked) {
      setAnalysisTypes(prev => [...prev, value]);
    } else {
      setAnalysisTypes(prev => prev.filter(item => item !== value));
    }
  };

  const handleStartAnalysis = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 4000));

      // Mock results
      const mockResults = {
        success: true,
        analysis_results: {
          weak_passwords: [
            { password: 'password123', reason: 'Strength score: 25, Entropy: 45.2' },
            { password: 'admin', reason: 'Strength score: 15, Entropy: 20.1' }
          ],
          common_passwords: [
            { password: '123456', rank: 1, risk: 'High' },
            { password: 'password', rank: 2, risk: 'High' }
          ],
          policy_violations: [
            { password: 'weak123', violations: ['Password too short (minimum 8 characters)'] },
            { password: 'noSpecial', violations: ['Password must contain special characters'] }
          ]
        },
        detailed_results: {
          strength_analysis: {
            results: [
              {
                password: 'password123',
                strength_score: 25,
                entropy: 45.2,
                strength_level: 'Very Weak',
                length: 11,
                has_uppercase: false,
                has_lowercase: true,
                has_numbers: true,
                has_special_chars: false,
                is_common: true
              },
              {
                password: 'MySecureP@ssw0rd!',
                strength_score: 85,
                entropy: 78.5,
                strength_level: 'Strong',
                length: 17,
                has_uppercase: true,
                has_lowercase: true,
                has_numbers: true,
                has_special_chars: true,
                is_common: false
              }
            ],
            weak_count: 1,
            strong_count: 1
          },
          common_password_analysis: {
            results: [
              {
                password: '123456',
                is_common: true,
                common_rank: 1,
                risk_level: 'High'
              },
              {
                password: 'MySecureP@ssw0rd!',
                is_common: false,
                common_rank: null,
                risk_level: 'Low'
              }
            ],
            common_count: 1,
            unique_count: 1
          },
          policy_analysis: {
            results: [
              {
                password: 'weak123',
                violations: ['Password too short (minimum 8 characters)'],
                compliant: false,
                violation_count: 1
              },
              {
                password: 'MySecureP@ssw0rd!',
                violations: [],
                compliant: true,
                violation_count: 0
              }
            ],
            compliant_count: 1,
            violation_count: 1
          },
          entropy_analysis: {
            results: [
              {
                password: 'password123',
                entropy: 45.2,
                character_sets: 36,
                entropy_per_bit: 4.1,
                bits_of_entropy: 45.2
              },
              {
                password: 'MySecureP@ssw0rd!',
                entropy: 78.5,
                character_sets: 94,
                entropy_per_bit: 4.6,
                bits_of_entropy: 78.5
              }
            ],
            average_entropy: 61.85,
            max_entropy: 78.5,
            min_entropy: 45.2
          },
          pattern_analysis: {
            results: [
              {
                password: 'password123',
                patterns: ['Sequential characters', 'Common character substitutions'],
                pattern_count: 2,
                has_weak_patterns: true
              },
              {
                password: 'MySecureP@ssw0rd!',
                patterns: [],
                pattern_count: 0,
                has_weak_patterns: false
              }
            ],
            pattern_count: 2,
            weak_pattern_count: 1
          },
          dictionary_analysis: {
            results: [
              {
                password: 'password123',
                is_dictionary_word: true,
                has_common_modifications: true,
                resistance_score: 30,
                resistance_level: 'Low'
              },
              {
                password: 'MySecureP@ssw0rd!',
                is_dictionary_word: false,
                has_common_modifications: false,
                resistance_score: 85,
                resistance_level: 'High'
              }
            ],
            dictionary_word_count: 1,
            modification_count: 1
          },
          brute_force_simulation: {
            results: [
              {
                password: 'password123',
                time_to_crack_seconds: 3600,
                time_to_crack_human: '1.00 hours',
                is_crackable: true,
                crack_method: 'Dictionary Attack'
              },
              {
                password: 'MySecureP@ssw0rd!',
                time_to_crack_seconds: 31536000,
                time_to_crack_human: '365.00 days',
                is_crackable: false,
                crack_method: 'Advanced Brute Force'
              }
            ],
            crackable_count: 1,
            secure_count: 1
          }
        },
        summary: {
          total_passwords_analyzed: 2,
          weak_passwords_found: 1,
          common_passwords_found: 1,
          policy_violations_found: 1,
          security_score: 65,
          recommendations: [
            'Implement stronger password requirements',
            'Block common passwords and dictionary words',
            'Enforce password policy compliance',
            'Use multi-factor authentication',
            'Implement password history to prevent reuse'
          ]
        }
      };

      setResults(mockResults);
      onShowNotification('Password analysis completed successfully', 'success');
    } catch (error) {
      onShowNotification('Password analysis failed', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const getStrengthColor = (level: string) => {
    switch (level) {
      case 'Very Strong': return 'success';
      case 'Strong': return 'success';
      case 'Medium': return 'warning';
      case 'Weak': return 'error';
      case 'Very Weak': return 'error';
      default: return 'default';
    }
  };


  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        <LockIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        Password Security Analyzer
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>🔐 Password Security Analyzer:</strong> Comprehensive password strength testing and security analysis. 
          Test password strength, common password detection, policy compliance, and more.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Password Input
            </Typography>
            
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Password List"
              value={passwordList}
              onChange={(e) => setPasswordList(e.target.value)}
              placeholder="Enter passwords to analyze (one per line)&#10;password123&#10;admin&#10;MySecureP@ssw0rd!"
              sx={{ mb: 2 }}
            />

            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              component="label"
              sx={{ mb: 2 }}
            >
              Upload Password File
              <input type="file" hidden accept=".txt,.csv" />
            </Button>

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Analysis Types
            </Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={analysisTypes.includes('strength')}
                    onChange={handleAnalysisTypesChange}
                    value="strength"
                  />
                }
                label="Password Strength Analysis"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={analysisTypes.includes('common')}
                    onChange={handleAnalysisTypesChange}
                    value="common"
                  />
                }
                label="Common Password Detection"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={analysisTypes.includes('policy')}
                    onChange={handleAnalysisTypesChange}
                    value="policy"
                  />
                }
                label="Password Policy Compliance"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={analysisTypes.includes('entropy')}
                    onChange={handleAnalysisTypesChange}
                    value="entropy"
                  />
                }
                label="Entropy Analysis"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={analysisTypes.includes('patterns')}
                    onChange={handleAnalysisTypesChange}
                    value="patterns"
                  />
                }
                label="Pattern Analysis"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={analysisTypes.includes('dictionary')}
                    onChange={handleAnalysisTypesChange}
                    value="dictionary"
                  />
                }
                label="Dictionary Attack Simulation"
              />
            </FormGroup>

            <TextField
              fullWidth
              type="number"
              label="Entropy Threshold"
              value={entropyThreshold}
              onChange={(e) => setEntropyThreshold(Number(e.target.value))}
              sx={{ mb: 2, mt: 2 }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={bruteForceSimulation}
                  onChange={(e) => setBruteForceSimulation(e.target.checked)}
                />
              }
              label="Brute Force Simulation"
              sx={{ mb: 2 }}
            />

            <Button
              variant="contained"
              startIcon={<PlayIcon />}
              onClick={handleStartAnalysis}
              disabled={isRunning || !passwordList.trim()}
              size="large"
              fullWidth
            >
              {isRunning ? 'Analyzing...' : 'Start Password Analysis'}
            </Button>

            {isRunning && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Analyzing passwords...
                </Typography>
                <LinearProgress />
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Password Policy
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Min Length"
                  value={passwordPolicy.min_length}
                  onChange={(e) => setPasswordPolicy({...passwordPolicy, min_length: Number(e.target.value)})}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Max Length"
                  value={passwordPolicy.max_length}
                  onChange={(e) => setPasswordPolicy({...passwordPolicy, max_length: Number(e.target.value)})}
                />
              </Grid>
            </Grid>

            <FormGroup sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={passwordPolicy.require_uppercase}
                    onChange={(e) => setPasswordPolicy({...passwordPolicy, require_uppercase: e.target.checked})}
                  />
                }
                label="Require Uppercase Letters"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={passwordPolicy.require_lowercase}
                    onChange={(e) => setPasswordPolicy({...passwordPolicy, require_lowercase: e.target.checked})}
                  />
                }
                label="Require Lowercase Letters"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={passwordPolicy.require_numbers}
                    onChange={(e) => setPasswordPolicy({...passwordPolicy, require_numbers: e.target.checked})}
                  />
                }
                label="Require Numbers"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={passwordPolicy.require_special_chars}
                    onChange={(e) => setPasswordPolicy({...passwordPolicy, require_special_chars: e.target.checked})}
                  />
                }
                label="Require Special Characters"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={passwordPolicy.forbid_common_words}
                    onChange={(e) => setPasswordPolicy({...passwordPolicy, forbid_common_words: e.target.checked})}
                  />
                }
                label="Forbid Common Words"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={passwordPolicy.forbid_personal_info}
                    onChange={(e) => setPasswordPolicy({...passwordPolicy, forbid_personal_info: e.target.checked})}
                  />
                }
                label="Forbid Personal Information"
              />
            </FormGroup>
          </Paper>
        </Grid>
      </Grid>

      {results && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Analysis Results
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Passwords Analyzed
                  </Typography>
                  <Typography variant="h4">
                    {results.summary.total_passwords_analyzed}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Weak Passwords
                  </Typography>
                  <Typography variant="h4" color="error">
                    {results.summary.weak_passwords_found}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Common Passwords
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {results.summary.common_passwords_found}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Security Score
                  </Typography>
                  <Typography variant="h4" color="primary">
                    {results.summary.security_score}/100
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Password Strength Analysis</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Password</TableCell>
                      <TableCell>Strength Score</TableCell>
                      <TableCell>Entropy</TableCell>
                      <TableCell>Level</TableCell>
                      <TableCell>Length</TableCell>
                      <TableCell>Features</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.detailed_results.strength_analysis.results.map((pwd: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <code>{pwd.password}</code>
                        </TableCell>
                        <TableCell>{pwd.strength_score}/100</TableCell>
                        <TableCell>{pwd.entropy.toFixed(1)}</TableCell>
                        <TableCell>
                          <Chip 
                            label={pwd.strength_level} 
                            color={getStrengthColor(pwd.strength_level)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{pwd.length}</TableCell>
                        <TableCell>
                          {pwd.has_uppercase && 'A '}
                          {pwd.has_lowercase && 'a '}
                          {pwd.has_numbers && '1 '}
                          {pwd.has_special_chars && '! '}
                          {pwd.is_common && 'Common'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Brute Force Simulation</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Password</TableCell>
                      <TableCell>Time to Crack</TableCell>
                      <TableCell>Crackable</TableCell>
                      <TableCell>Method</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.detailed_results.brute_force_simulation.results.map((pwd: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <code>{pwd.password}</code>
                        </TableCell>
                        <TableCell>{pwd.time_to_crack_human}</TableCell>
                        <TableCell>
                          <Chip 
                            label={pwd.is_crackable ? 'Yes' : 'No'} 
                            color={pwd.is_crackable ? 'error' : 'success'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{pwd.crack_method}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Security Recommendations</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {results.summary.recommendations.map((rec: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon><CheckIcon color="primary" /></ListItemIcon>
                    <ListItemText primary={rec} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        </Box>
      )}
    </Box>
  );
};

export default PasswordAnalyzer;
