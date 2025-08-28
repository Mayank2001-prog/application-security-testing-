import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControlLabel,
  Switch,
  Slider,
  Divider,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Save as SaveIcon, Refresh as RefreshIcon } from '@mui/icons-material';

interface SettingsProps {
  onShowNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const Settings: React.FC<SettingsProps> = ({ onShowNotification }) => {
  const [settings, setSettings] = useState({
    server_url: 'http://localhost:5000',
    auto_refresh: true,
    refresh_interval: 5,
    theme: 'dark' as 'dark' | 'light',
    notifications: true,
  });

  const [loading, setLoading] = useState(false);

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Save settings to localStorage
      localStorage.setItem('dos_ddos_settings', JSON.stringify(settings));
      
      // Update API service base URL
      // apiService.updateBaseUrl(settings.server_url);
      
      onShowNotification('Settings saved successfully', 'success');
    } catch (error) {
      onShowNotification('Failed to save settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const defaultSettings = {
      server_url: 'http://localhost:5000',
      auto_refresh: true,
      refresh_interval: 5,
      theme: 'dark' as 'dark' | 'light',
      notifications: true,
    };
    setSettings(defaultSettings);
    onShowNotification('Settings reset to defaults', 'info');
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configure application preferences and connection settings
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Connection Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Connection Settings
              </Typography>
              
              <TextField
                fullWidth
                label="Backend Server URL"
                value={settings.server_url}
                onChange={(e) => handleSettingChange('server_url', e.target.value)}
                placeholder="http://localhost:5000"
                helperText="URL of the Python backend server"
                sx={{ mb: 3 }}
              />

              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  Make sure the backend server is running and accessible at the specified URL.
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </Grid>

        {/* Display Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Display Settings
              </Typography>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Theme</InputLabel>
                <Select
                  value={settings.theme}
                  label="Theme"
                  onChange={(e) => handleSettingChange('theme', e.target.value)}
                >
                  <MenuItem value="dark">Dark Theme</MenuItem>
                  <MenuItem value="light">Light Theme</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications}
                    onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                  />
                }
                label="Enable Notifications"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Monitoring Settings */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monitoring Settings
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.auto_refresh}
                    onChange={(e) => handleSettingChange('auto_refresh', e.target.checked)}
                  />
                }
                label="Auto-refresh data"
                sx={{ mb: 2 }}
              />
              
              {settings.auto_refresh && (
                <Box sx={{ ml: 4, mb: 3 }}>
                  <Typography variant="body2" gutterBottom>
                    Refresh interval: {settings.refresh_interval} seconds
                  </Typography>
                  <Slider
                    value={settings.refresh_interval}
                    onChange={(_, value) => handleSettingChange('refresh_interval', value)}
                    min={1}
                    max={30}
                    marks={[
                      { value: 1, label: '1s' },
                      { value: 5, label: '5s' },
                      { value: 10, label: '10s' },
                      { value: 30, label: '30s' },
                    ]}
                    valueLabelDisplay="auto"
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Security Settings
              </Typography>
              
              <Alert severity="warning" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Important Security Notes:</strong>
                </Typography>
                <Typography variant="body2" component="div" sx={{ mt: 1 }}>
                  • This tool is for AUTHORIZED security testing only
                </Typography>
                <Typography variant="body2" component="div">
                  • Never test against production systems without permission
                </Typography>
                <Typography variant="body2" component="div">
                  • Use only on systems you own or have explicit permission to test
                </Typography>
                <Typography variant="body2" component="div">
                  • Always document your testing activities
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </Grid>

        {/* Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Actions
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Settings'}
                </Button>
                
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<RefreshIcon />}
                  onClick={handleReset}
                >
                  Reset to Defaults
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
