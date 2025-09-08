import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Psychology as SocialEngineeringIcon,
  Api as APIIcon,
  Wifi as WirelessIcon,
  Security as PhysicalSecurityIcon,
  Cloud as CloudIcon,
  DeviceHub as IoTIcon,
  Token as BlockchainIcon,
  BugReport as ZeroDayIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Settings as ConfigIcon,
  Info as InfoIcon,
  School as LearnIcon,
} from '@mui/icons-material';
import LearningCenter from './LearningCenter';

interface AdvancedAttacksProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

interface AdvancedAttack {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  category: string;
  complexity: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  estimatedTime: string;
  legalRisk: 'Low' | 'Medium' | 'High';
  parameters: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
    defaultValue?: any;
    options?: string[];
  }>;
}

const AdvancedAttacks: React.FC<AdvancedAttacksProps> = ({ onShowNotification }) => {
  const [selectedAttack, setSelectedAttack] = useState<AdvancedAttack | null>(null);
  const [configDialog, setConfigDialog] = useState(false);
  const [learningDialog, setLearningDialog] = useState(false);
  const [selectedLearningTopic, setSelectedLearningTopic] = useState<string | null>(null);
  const [runningAttacks, setRunningAttacks] = useState<Set<string>>(new Set());
  const [attackProgress, setAttackProgress] = useState<Record<string, number>>({});

  const advancedAttacks: AdvancedAttack[] = [
    {
      id: 'social_engineering',
      name: 'Social Engineering Campaign',
      description: 'Comprehensive social engineering testing including phishing, vishing, and pretexting',
      icon: SocialEngineeringIcon,
      severity: 'Critical',
      category: 'Human Factor',
      complexity: 'Advanced',
      estimatedTime: '2-24 hours',
      legalRisk: 'High',
      parameters: [
        { name: 'target_domain', type: 'string', required: true, description: 'Target organization domain' },
        { name: 'attack_vector', type: 'select', required: true, description: 'Social engineering vector', options: ['phishing', 'vishing', 'pretexting', 'baiting'] },
        { name: 'email_list', type: 'textarea', required: false, description: 'Target email addresses' },
        { name: 'awareness_mode', type: 'boolean', required: false, description: 'Educational mode', defaultValue: true }
      ]
    },
    {
      id: 'api_security',
      name: 'API Security Assessment',
      description: 'Comprehensive API vulnerability testing including OWASP API Top 10',
      icon: APIIcon,
      severity: 'High',
      category: 'Application Security',
      complexity: 'Intermediate',
      estimatedTime: '1-4 hours',
      legalRisk: 'Medium',
      parameters: [
        { name: 'api_base_url', type: 'string', required: true, description: 'API base URL' },
        { name: 'test_categories', type: 'select', required: true, description: 'Test categories', options: ['authentication', 'authorization', 'injection', 'all'] },
        { name: 'api_key', type: 'string', required: false, description: 'API key for testing' },
        { name: 'deep_scan', type: 'boolean', required: false, description: 'Enable deep scanning', defaultValue: false }
      ]
    },
    {
      id: 'wireless_security',
      name: 'Wireless Security Testing',
      description: 'WiFi security assessment including WPA/WEP cracking and rogue AP detection',
      icon: WirelessIcon,
      severity: 'High',
      category: 'Network Security',
      complexity: 'Advanced',
      estimatedTime: '2-8 hours',
      legalRisk: 'High',
      parameters: [
        { name: 'interface', type: 'string', required: true, description: 'Wireless interface (e.g., wlan0)' },
        { name: 'target_ssid', type: 'string', required: false, description: 'Target WiFi SSID' },
        { name: 'attack_type', type: 'select', required: true, description: 'Attack type', options: ['passive_scan', 'wpa_crack', 'evil_twin', 'deauth'] },
        { name: 'wordlist', type: 'string', required: false, description: 'Wordlist file path' }
      ]
    },
    {
      id: 'cloud_security',
      name: 'Cloud Security Assessment',
      description: 'Cloud infrastructure security testing for AWS, Azure, and GCP',
      icon: CloudIcon,
      severity: 'High',
      category: 'Cloud Security',
      complexity: 'Expert',
      estimatedTime: '4-12 hours',
      legalRisk: 'Medium',
      parameters: [
        { name: 'cloud_provider', type: 'select', required: true, description: 'Cloud provider', options: ['aws', 'azure', 'gcp', 'multi'] },
        { name: 'access_key', type: 'string', required: true, description: 'Access key/credentials' },
        { name: 'test_scope', type: 'select', required: true, description: 'Test scope', options: ['storage', 'compute', 'network', 'iam', 'all'] },
        { name: 'compliance_check', type: 'boolean', required: false, description: 'Run compliance checks', defaultValue: true }
      ]
    },
    {
      id: 'iot_security',
      name: 'IoT Device Security',
      description: 'Internet of Things device security assessment',
      icon: IoTIcon,
      severity: 'Medium',
      category: 'IoT Security',
      complexity: 'Advanced',
      estimatedTime: '3-6 hours',
      legalRisk: 'Medium',
      parameters: [
        { name: 'device_ip', type: 'string', required: true, description: 'IoT device IP address' },
        { name: 'device_type', type: 'select', required: true, description: 'Device type', options: ['camera', 'router', 'smart_home', 'industrial', 'generic'] },
        { name: 'firmware_analysis', type: 'boolean', required: false, description: 'Perform firmware analysis', defaultValue: false },
        { name: 'protocol_test', type: 'select', required: false, description: 'Protocol testing', options: ['mqtt', 'coap', 'http', 'all'] }
      ]
    },
    {
      id: 'blockchain_security',
      name: 'Blockchain Security Audit',
      description: 'Smart contract and blockchain security assessment',
      icon: BlockchainIcon,
      severity: 'High',
      category: 'Blockchain Security',
      complexity: 'Expert',
      estimatedTime: '6-24 hours',
      legalRisk: 'Low',
      parameters: [
        { name: 'contract_address', type: 'string', required: true, description: 'Smart contract address' },
        { name: 'blockchain', type: 'select', required: true, description: 'Blockchain network', options: ['ethereum', 'bsc', 'polygon', 'solana'] },
        { name: 'audit_type', type: 'select', required: true, description: 'Audit type', options: ['static_analysis', 'dynamic_analysis', 'formal_verification', 'full'] },
        { name: 'test_value', type: 'number', required: false, description: 'Test transaction value (ETH)', defaultValue: 0.01 }
      ]
    },
    {
      id: 'zero_day_simulation',
      name: 'Zero-Day Simulation',
      description: 'Simulate zero-day attacks and advanced persistent threats',
      icon: ZeroDayIcon,
      severity: 'Critical',
      category: 'Advanced Threats',
      complexity: 'Expert',
      estimatedTime: '12-48 hours',
      legalRisk: 'High',
      parameters: [
        { name: 'target_system', type: 'string', required: true, description: 'Target system identifier' },
        { name: 'attack_scenario', type: 'select', required: true, description: 'Attack scenario', options: ['apt_simulation', 'supply_chain', 'insider_threat', 'custom'] },
        { name: 'persistence_level', type: 'select', required: true, description: 'Persistence level', options: ['none', 'temporary', 'permanent'] },
        { name: 'stealth_mode', type: 'boolean', required: false, description: 'Enable stealth mode', defaultValue: true }
      ]
    },
    {
      id: 'physical_security',
      name: 'Physical Security Assessment',
      description: 'Physical security testing including RFID, lock picking, and social engineering',
      icon: PhysicalSecurityIcon,
      severity: 'Medium',
      category: 'Physical Security',
      complexity: 'Intermediate',
      estimatedTime: '4-8 hours',
      legalRisk: 'High',
      parameters: [
        { name: 'facility_type', type: 'select', required: true, description: 'Facility type', options: ['office', 'datacenter', 'warehouse', 'retail'] },
        { name: 'test_areas', type: 'select', required: true, description: 'Test areas', options: ['perimeter', 'access_control', 'surveillance', 'all'] },
        { name: 'authorized_hours', type: 'string', required: false, description: 'Authorized testing hours' },
        { name: 'emergency_contact', type: 'string', required: true, description: 'Emergency contact number' }
      ]
    }
  ];

  const handleAttackSelect = (attack: AdvancedAttack) => {
    setSelectedAttack(attack);
    setConfigDialog(true);
  };

  const handleLearnAbout = (attackId: string) => {
    setSelectedLearningTopic(attackId);
    setLearningDialog(true);
  };

  const handleAttackStart = async (attackId: string, config: Record<string, any>) => {
    try {
      // Add to running attacks
      setRunningAttacks(prev => new Set([...prev, attackId]));
      setAttackProgress(prev => ({ ...prev, [attackId]: 0 }));
      
      onShowNotification(`Started ${selectedAttack?.name || 'attack'}`, 'success');
      setConfigDialog(false);
      
      // Simulate progress
      simulateAttackProgress(attackId);
      
    } catch (error) {
      onShowNotification(`Failed to start attack: ${error}`, 'error');
      setRunningAttacks(prev => {
        const newSet = new Set(prev);
        newSet.delete(attackId);
        return newSet;
      });
    }
  };

  const simulateAttackProgress = (attackId: string) => {
    const interval = setInterval(() => {
      setAttackProgress(prev => {
        const currentProgress = prev[attackId] || 0;
        if (currentProgress >= 100) {
          clearInterval(interval);
          setRunningAttacks(prevRunning => {
            const newSet = new Set(prevRunning);
            newSet.delete(attackId);
            return newSet;
          });
          onShowNotification(`Attack ${attackId} completed`, 'info');
          return prev;
        }
        return { ...prev, [attackId]: currentProgress + Math.random() * 10 };
      });
    }, 1000);
  };

  const handleAttackStop = (attackId: string) => {
    setRunningAttacks(prev => {
      const newSet = new Set(prev);
      newSet.delete(attackId);
      return newSet;
    });
    setAttackProgress(prev => {
      const newProgress = { ...prev };
      delete newProgress[attackId];
      return newProgress;
    });
    onShowNotification(`Stopped attack: ${attackId}`, 'warning');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'error';
      case 'High': return 'warning';
      case 'Medium': return 'info';
      case 'Low': return 'success';
      default: return 'default';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Expert': return '#ff1744';
      case 'Advanced': return '#ff5722';
      case 'Intermediate': return '#ff9800';
      case 'Beginner': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  // Connection state tracking
  const [connected, setConnected] = useState(false);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
          <ZeroDayIcon sx={{ mr: 2, fontSize: 40 }} />
          Advanced Security Testing
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Sophisticated attack simulations for comprehensive security assessment
        </Typography>
        
        <Alert severity="error" sx={{ mt: 2, mb: 3 }}>
          <Typography variant="body2">
            <strong>⚠️ EXTREME CAUTION:</strong> Advanced attacks require explicit authorization and expert knowledge. 
            Improper use may cause system damage or legal consequences.
          </Typography>
        </Alert>

        {/* Visual indicator in header */}
        <Box sx={{ backgroundColor: connected ? 'success.main' : 'error.main', width: 10, height: 10, borderRadius: '50%', mr: 2 }} />
        <Typography variant="body2" color="text.secondary">
          {connected ? 'Connected' : 'Disconnected'}
        </Typography>
      </Box>

      {/* Attack Categories */}
      <Grid container spacing={3}>
        {advancedAttacks.map((attack) => {
          const IconComponent = attack.icon;
          const isRunning = runningAttacks.has(attack.id);
          const progress = attackProgress[attack.id] || 0;

          return (
            <Grid item xs={12} md={6} lg={4} key={attack.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  border: isRunning ? '2px solid' : '1px solid',
                  borderColor: isRunning ? 'primary.main' : 'divider',
                  position: 'relative',
                  '&:hover': {
                    boxShadow: 3,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.3s ease'
                  }
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <IconComponent 
                      sx={{ 
                        mr: 2, 
                        fontSize: 32,
                        color: getComplexityColor(attack.complexity)
                      }} 
                    />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {attack.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {attack.category}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="body2" paragraph sx={{ minHeight: 60 }}>
                    {attack.description}
                  </Typography>

                  {/* Attack Metadata */}
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                      <Chip 
                        label={attack.severity} 
                        color={getSeverityColor(attack.severity) as any}
                        size="small"
                      />
                      <Chip 
                        label={attack.complexity} 
                        size="small"
                        sx={{ 
                          backgroundColor: getComplexityColor(attack.complexity),
                          color: 'white'
                        }}
                      />
                      <Chip 
                        label={`Risk: ${attack.legalRisk}`}
                        variant="outlined"
                        size="small"
                        color={attack.legalRisk === 'High' ? 'error' : attack.legalRisk === 'Medium' ? 'warning' : 'success'}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      Estimated time: {attack.estimatedTime}
                    </Typography>
                  </Box>

                  {/* Progress bar for running attacks */}
                  {isRunning && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="primary">
                        Running... {progress.toFixed(1)}%
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={progress} 
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  )}

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                    <Button
                      variant={isRunning ? "outlined" : "contained"}
                      startIcon={isRunning ? <StopIcon /> : <PlayIcon />}
                      onClick={() => isRunning ? handleAttackStop(attack.id) : handleAttackSelect(attack)}
                      color={isRunning ? "error" : "primary"}
                      disabled={!isRunning && runningAttacks.size >= 3}
                      size="small"
                    >
                      {isRunning ? 'Stop' : 'Configure'}
                    </Button>
                    
                    <Button
                      variant="outlined"
                      startIcon={<LearnIcon />}
                      onClick={() => handleLearnAbout(attack.id)}
                      size="small"
                      sx={{ minWidth: 100 }}
                    >
                      Learn
                    </Button>
                    
                    <Tooltip title="Attack Information">
                      <IconButton size="small">
                        <InfoIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Attack Configuration Dialog */}
      <Dialog 
        open={configDialog} 
        onClose={() => setConfigDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ConfigIcon sx={{ mr: 2 }} />
            Configure {selectedAttack?.name}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedAttack && (
            <Box sx={{ pt: 2 }}>
              <Alert severity="warning" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>Legal Warning:</strong> This attack has {selectedAttack.legalRisk.toLowerCase()} legal risk. 
                  Ensure you have proper authorization before proceeding.
                </Typography>
              </Alert>

              <Grid container spacing={2}>
                {selectedAttack.parameters.map((param, index) => (
                  <Grid item xs={12} sm={param.type === 'textarea' ? 12 : 6} key={index}>
                    {param.type === 'select' ? (
                      <FormControl fullWidth>
                        <InputLabel>{param.name.replace('_', ' ')}</InputLabel>
                        <Select
                          defaultValue={param.defaultValue || ''}
                          label={param.name.replace('_', ' ')}
                        >
                          {param.options?.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option.replace('_', ' ')}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : param.type === 'boolean' ? (
                      <FormControlLabel
                        control={<Switch defaultChecked={param.defaultValue || false} />}
                        label={param.name.replace('_', ' ')}
                      />
                    ) : (
                      <TextField
                        fullWidth
                        label={param.name.replace('_', ' ')}
                        type={param.type === 'number' ? 'number' : 'text'}
                        multiline={param.type === 'textarea'}
                        rows={param.type === 'textarea' ? 3 : 1}
                        required={param.required}
                        defaultValue={param.defaultValue || ''}
                        helperText={param.description}
                      />
                    )}
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigDialog(false)}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={() => selectedAttack && handleAttackStart(selectedAttack.id, {})}
            color="primary"
          >
            Start Attack
          </Button>
        </DialogActions>
      </Dialog>

      {/* Learning Dialog */}
      <Dialog
        open={learningDialog}
        onClose={() => setLearningDialog(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: { height: '95vh' }
        }}
      >
        <LearningCenter
          attackId={selectedLearningTopic || undefined}
          onClose={() => setLearningDialog(false)}
        />
      </Dialog>

      {/* Running Attacks Summary */}
      {runningAttacks.size > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Currently Running Attacks ({runningAttacks.size})
          </Typography>
          <Grid container spacing={2}>
            {[...runningAttacks].map(attackId => {
              const attack = advancedAttacks.find(a => a.id === attackId);
              const progress = attackProgress[attackId] || 0;
              
              return (
                <Grid item xs={12} md={4} key={attackId}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" gutterBottom>
                        {attack?.name}
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={progress}
                        sx={{ mb: 1 }}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption">
                          {progress.toFixed(1)}% complete
                        </Typography>
                        <Button 
                          size="small" 
                          color="error"
                          onClick={() => handleAttackStop(attackId)}
                        >
                          Stop
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default AdvancedAttacks;