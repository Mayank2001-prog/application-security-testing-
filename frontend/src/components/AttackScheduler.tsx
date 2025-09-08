import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Save as SaveIcon,
} from '@mui/icons-material';

interface ScheduledAttack {
  id: string;
  name: string;
  attackType: string;
  target: {
    host: string;
    port: number;
    path: string;
  };
  schedule: {
    type: 'once' | 'recurring';
    startTime: string;
    endTime: string;
    interval: 'hourly' | 'daily' | 'weekly' | 'monthly';
    daysOfWeek: string[];
    enabled: boolean;
  };
  status: 'scheduled' | 'running' | 'paused' | 'completed' | 'failed';
  createdAt: string;
  lastRun?: string;
  nextRun?: string;
}

const AttackScheduler: React.FC = () => {
  const [scheduledAttacks, setScheduledAttacks] = useState<ScheduledAttack[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAttack, setEditingAttack] = useState<ScheduledAttack | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    attackType: 'http_flood',
    target: {
      host: '',
      port: 80,
      path: '/'
    },
    schedule: {
      type: 'once' as 'once' | 'recurring',
      startTime: new Date().toISOString().slice(0, 16),
      endTime: '',
      interval: 'hourly' as 'hourly' | 'daily' | 'weekly' | 'monthly',
      daysOfWeek: [] as string[],
      enabled: true
    }
  });

  const attackTypes = [
    { value: 'http_flood', label: 'HTTP Flood' },
    { value: 'tcp_syn_flood', label: 'TCP SYN Flood' },
    { value: 'udp_flood', label: 'UDP Flood' },
    { value: 'slowloris', label: 'Slowloris' },
    { value: 'icmp_flood', label: 'ICMP Flood' },
    { value: 'dns_amplification', label: 'DNS Amplification' },
    { value: 'brute_force', label: 'Brute Force' },
    { value: 'credential_stuffing', label: 'Credential Stuffing' },
    { value: 'xss', label: 'XSS Attack' },
    { value: 'sql_injection', label: 'SQL Injection' }
  ];

  const daysOfWeek = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof typeof prev] as any),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSave = () => {
    const newAttack: ScheduledAttack = {
      id: editingAttack?.id || Date.now().toString(),
      name: formData.name,
      attackType: formData.attackType,
      target: formData.target,
      schedule: {
        ...formData.schedule,
        endTime: formData.schedule.endTime || ''
      },
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      nextRun: formData.schedule.startTime
    };

    if (editingAttack) {
      setScheduledAttacks(prev => 
        prev.map(attack => attack.id === editingAttack.id ? newAttack : attack)
      );
    } else {
      setScheduledAttacks(prev => [...prev, newAttack]);
    }

    setDialogOpen(false);
    setEditingAttack(null);
    resetForm();
  };

  const handleEdit = (attack: ScheduledAttack) => {
    setEditingAttack(attack);
    setFormData({
      name: attack.name,
      attackType: attack.attackType,
      target: attack.target,
      schedule: {
        ...attack.schedule,
        endTime: attack.schedule.endTime || ''
      }
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setScheduledAttacks(prev => prev.filter(attack => attack.id !== id));
  };

  const handleToggleStatus = (id: string) => {
    setScheduledAttacks(prev => 
      prev.map(attack => 
        attack.id === id 
          ? { 
              ...attack, 
              status: attack.status === 'running' ? 'paused' : 'running',
              schedule: { ...attack.schedule, enabled: !attack.schedule.enabled }
            }
          : attack
      )
    );
  };

  const resetForm = () => {
    setFormData({
      name: '',
      attackType: 'http_flood',
      target: {
        host: '',
        port: 80,
        path: '/'
      },
      schedule: {
        type: 'once',
        startTime: new Date().toISOString().slice(0, 16),
        endTime: '',
        interval: 'hourly',
        daysOfWeek: [],
        enabled: true
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'default';
      case 'running': return 'success';
      case 'paused': return 'warning';
      case 'completed': return 'info';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <PlayIcon />;
      case 'paused': return <PauseIcon />;
      case 'completed': return <StopIcon />;
      default: return <ScheduleIcon />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Attack Scheduler
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            resetForm();
            setEditingAttack(null);
            setDialogOpen(true);
          }}
        >
          Schedule Attack
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scheduled Attacks ({scheduledAttacks.length})
              </Typography>
              
              {scheduledAttacks.length === 0 ? (
                <Alert severity="info">
                  No attacks scheduled. Click "Schedule Attack" to create your first scheduled attack.
                </Alert>
              ) : (
                <List>
                  {scheduledAttacks.map((attack) => (
                    <ListItem key={attack.id} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getStatusIcon(attack.status)}
                            <Typography variant="h6">{attack.name}</Typography>
                            <Chip 
                              label={attack.status} 
                              color={getStatusColor(attack.status) as any}
                              size="small"
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Type: {attack.attackType} | Target: {attack.target.host}:{attack.target.port}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Next Run: {attack.nextRun ? new Date(attack.nextRun).toLocaleString() : 'Not scheduled'}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton onClick={() => handleToggleStatus(attack.id)}>
                          {attack.status === 'running' ? <PauseIcon /> : <PlayIcon />}
                        </IconButton>
                        <IconButton onClick={() => handleEdit(attack)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(attack.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingAttack ? 'Edit Scheduled Attack' : 'Schedule New Attack'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Attack Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Attack Type</InputLabel>
                  <Select
                    value={formData.attackType}
                    onChange={(e) => handleInputChange('attackType', e.target.value)}
                  >
                    {attackTypes.map(type => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Target Host"
                  value={formData.target.host}
                  onChange={(e) => handleInputChange('target.host', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Port"
                  type="number"
                  value={formData.target.port}
                  onChange={(e) => handleInputChange('target.port', parseInt(e.target.value))}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Path"
                  value={formData.target.path}
                  onChange={(e) => handleInputChange('target.path', e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider />
                <Typography variant="h6" sx={{ mt: 2, mb: 2 }}>
                  Schedule Configuration
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Schedule Type</InputLabel>
                  <Select
                    value={formData.schedule.type}
                    onChange={(e) => handleInputChange('schedule.type', e.target.value)}
                  >
                    <MenuItem value="once">Run Once</MenuItem>
                    <MenuItem value="recurring">Recurring</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Start Time"
                  type="datetime-local"
                  value={formData.schedule.startTime}
                  onChange={(e) => handleInputChange('schedule.startTime', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {formData.schedule.type === 'recurring' && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="End Time (Optional)"
                      type="datetime-local"
                      value={formData.schedule.endTime}
                      onChange={(e) => handleInputChange('schedule.endTime', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Interval</InputLabel>
                      <Select
                        value={formData.schedule.interval}
                        onChange={(e) => handleInputChange('schedule.interval', e.target.value)}
                      >
                        <MenuItem value="hourly">Hourly</MenuItem>
                        <MenuItem value="daily">Daily</MenuItem>
                        <MenuItem value="weekly">Weekly</MenuItem>
                        <MenuItem value="monthly">Monthly</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>
                      Days of Week (for weekly schedule)
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {daysOfWeek.map(day => (
                        <Chip
                          key={day}
                          label={day}
                          clickable
                          color={formData.schedule.daysOfWeek.includes(day) ? 'primary' : 'default'}
                          onClick={() => {
                            const newDays = formData.schedule.daysOfWeek.includes(day)
                              ? formData.schedule.daysOfWeek.filter(d => d !== day)
                              : [...formData.schedule.daysOfWeek, day];
                            handleInputChange('schedule.daysOfWeek', newDays);
                          }}
                        />
                      ))}
                    </Box>
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.schedule.enabled}
                      onChange={(e) => handleInputChange('schedule.enabled', e.target.checked)}
                    />
                  }
                  label="Enable Schedule"
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" startIcon={<SaveIcon />}>
            {editingAttack ? 'Update' : 'Schedule'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AttackScheduler;