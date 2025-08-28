import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  Divider,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { AttackType, AttackFormData, AttackTarget } from '../types';
import { apiService } from '../services/apiService';

interface AttackPanelProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onAttackUpdate: (data: any) => void;
}

const AttackPanel: React.FC<AttackPanelProps> = ({ onShowNotification, onAttackUpdate }) => {
  const [attackTypes, setAttackTypes] = useState<AttackType[]>([]);
  const [selectedAttackType, setSelectedAttackType] = useState<string>('');
  const [target, setTarget] = useState<AttackTarget>({
    host: '',
    port: 80,
    path: '/',
    use_ssl: false,
  });
  const [params, setParams] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  const loadAttackTypes = useCallback(async () => {
    try {
      const types = await apiService.getAttackTypes();
      setAttackTypes(types);
    } catch (error) {
      onShowNotification('Failed to load attack types', 'error');
    }
  }, [onShowNotification]);

  useEffect(() => {
    loadAttackTypes();
  }, [loadAttackTypes]);

  const handleAttackTypeChange = (attackTypeId: string) => {
    setSelectedAttackType(attackTypeId);
    
    // Reset params and set defaults
    const attackType = attackTypes.find(t => t.id === attackTypeId);
    if (attackType && Array.isArray(attackType.parameters)) {
      const defaultParams: Record<string, any> = {};
      attackType.parameters.forEach(param => {
        defaultParams[param.name] = param.default;
      });
      setParams(defaultParams);
    } else {
      // If parameters is not an array, reset to empty
      setParams({});
      console.warn('Attack type parameters is not an array:', attackType?.parameters);
    }
  };

  const handleParamChange = (paramName: string, value: any) => {
    setParams(prev => ({
      ...prev,
      [paramName]: value,
    }));
  };

  const handleStartAttack = async () => {
    if (!selectedAttackType || !target.host) {
      onShowNotification('Please fill in all required fields', 'warning');
      return;
    }

    setLoading(true);
    try {
      const attackData: AttackFormData = {
        attack_type: selectedAttackType,
        target,
        params,
      };

      const result = await apiService.startAttack(attackData);
      
      if (result.success) {
        onShowNotification(`Attack started successfully!`, 'success');
        // Reset form
        setSelectedAttackType('');
        setTarget({ host: '', port: 80, path: '/', use_ssl: false });
        setParams({});
      } else {
        onShowNotification(`Failed to start attack: ${result.error}`, 'error');
      }
    } catch (error) {
      onShowNotification('Failed to start attack', 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderParameterInput = (param: any) => {
    switch (param.type) {
      case 'int':
        return (
          <TextField
            fullWidth
            type="number"
            label={param.description}
            value={params[param.name] || param.default}
            onChange={(e) => handleParamChange(param.name, parseInt(e.target.value))}
            inputProps={{
              min: param.min,
              max: param.max,
            }}
            helperText={`Range: ${param.min} - ${param.max}`}
          />
        );
      
      case 'float':
        return (
          <TextField
            fullWidth
            type="number"
            label={param.description}
            value={params[param.name] || param.default}
            onChange={(e) => handleParamChange(param.name, parseFloat(e.target.value))}
            inputProps={{
              min: param.min,
              max: param.max,
              step: 0.1,
            }}
            helperText={`Range: ${param.min} - ${param.max}`}
          />
        );
      
      case 'bool':
        return (
          <FormControlLabel
            control={
              <Switch
                checked={params[param.name] ?? param.default}
                onChange={(e) => handleParamChange(param.name, e.target.checked)}
              />
            }
            label={param.description}
          />
        );
      
      case 'select':
        return (
          <FormControl fullWidth>
            <InputLabel>{param.description}</InputLabel>
            <Select
              value={params[param.name] || param.default}
              label={param.description}
              onChange={(e) => handleParamChange(param.name, e.target.value)}
            >
              {param.options?.map((option: string) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      
      default:
        return null;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Attack Panel
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configure and launch DoS/DDoS attacks for security testing
        </Typography>
      </Box>

      {/* Warning */}
      <Alert severity="warning" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>⚠️ WARNING:</strong> This tool is for AUTHORIZED security testing only. 
          Ensure you have permission to test the target system.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        {/* Attack Configuration */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Attack Configuration
              </Typography>
              
              {/* Attack Type Selection */}
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Attack Type</InputLabel>
                <Select
                  value={selectedAttackType}
                  label="Attack Type"
                  onChange={(e) => handleAttackTypeChange(e.target.value)}
                >
                  {attackTypes.map((type) => (
                    <MenuItem key={type.id} value={type.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SecurityIcon />
                        <Box>
                          <Typography variant="body1">{type.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {type.description}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Target Configuration */}
              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Target Configuration
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Target Host"
                    placeholder="example.com or 192.168.1.1"
                    value={target.host}
                    onChange={(e) => setTarget(prev => ({ ...prev, host: e.target.value }))}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Port"
                    type="number"
                    value={target.port}
                    onChange={(e) => setTarget(prev => ({ ...prev, port: parseInt(e.target.value) }))}
                    inputProps={{ min: 1, max: 65535 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Path (optional)"
                    placeholder="/api/test"
                    value={target.path}
                    onChange={(e) => setTarget(prev => ({ ...prev, path: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={target.use_ssl}
                        onChange={(e) => setTarget(prev => ({ ...prev, use_ssl: e.target.checked }))}
                      />
                    }
                    label="Use HTTPS/SSL"
                  />
                </Grid>
              </Grid>

              {/* Attack Parameters */}
              {selectedAttackType && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="h6" gutterBottom>
                    Attack Parameters
                  </Typography>
                  
                  <Grid container spacing={2}>
                    {(() => {
                      const selectedType = attackTypes.find(t => t.id === selectedAttackType);
                      if (selectedType && Array.isArray(selectedType.parameters)) {
                        return selectedType.parameters.map((param) => (
                          <Grid item xs={12} sm={6} key={param.name}>
                            {renderParameterInput(param)}
                          </Grid>
                        ));
                      }
                      return null;
                    })()}
                  </Grid>
                </>
              )}

              {/* Launch Button */}
              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<PlayIcon />}
                  onClick={handleStartAttack}
                  disabled={loading || !selectedAttackType || !target.host}
                  sx={{ minWidth: 200 }}
                >
                  {loading ? 'Starting Attack...' : 'Launch Attack'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Attack Information */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Attack Information
              </Typography>
              
              {selectedAttackType ? (
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>Type:</strong> {attackTypes.find(t => t.id === selectedAttackType)?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>Description:</strong> {attackTypes.find(t => t.id === selectedAttackType)?.description}
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>Target:</strong> {target.host}:{target.port}
                  </Typography>
                  {target.path && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Path:</strong> {target.path}
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>Protocol:</strong> {target.use_ssl ? 'HTTPS' : 'HTTP'}
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Select an attack type to see information
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AttackPanel;
