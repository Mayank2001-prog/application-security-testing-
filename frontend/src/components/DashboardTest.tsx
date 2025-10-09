import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Alert, CircularProgress } from '@mui/material';
import { apiService } from '../services/apiService';

const DashboardTest: React.FC = () => {
  const [testResults, setTestResults] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runTests = async () => {
    setLoading(true);
    setError(null);
    const results: any = {};

    try {
      // Test system info
      console.log('Testing system info...');
      const systemInfo = await apiService.getSystemInfo();
      results.systemInfo = systemInfo;
      console.log('System info result:', systemInfo);

      // Test active attacks
      console.log('Testing active attacks...');
      const activeAttacks = await apiService.getActiveAttacks();
      results.activeAttacks = activeAttacks;
      console.log('Active attacks result:', activeAttacks);

      // Test attack types
      console.log('Testing attack types...');
      const attackTypes = await apiService.getAttackTypes();
      results.attackTypes = attackTypes;
      console.log('Attack types result:', attackTypes);

      // Test monitoring stats
      console.log('Testing monitoring stats...');
      const monitoringStats = await apiService.getMonitoringStats();
      results.monitoringStats = monitoringStats;
      console.log('Monitoring stats result:', monitoringStats);

      setTestResults(results);
    } catch (err) {
      console.error('Test error:', err);
      setError(`Test failed: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard API Test
      </Typography>
      
      <Button 
        variant="contained" 
        onClick={runTests}
        disabled={loading}
        startIcon={loading ? <CircularProgress size={20} /> : null}
        sx={{ mb: 3 }}
      >
        {loading ? 'Testing...' : 'Run API Tests'}
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {Object.keys(testResults).length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>Test Results:</Typography>
          {Object.entries(testResults).map(([key, value]: [string, any]) => (
            <Box key={key} sx={{ mb: 2, p: 2, border: '1px solid #ccc', borderRadius: 1 }}>
              <Typography variant="subtitle1" gutterBottom>
                {key}: {value.success ? '✅ Success' : '❌ Failed'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {value.error || 'No error'}
              </Typography>
              {value.data && (
                <Typography variant="body2">
                  Data: {JSON.stringify(value.data, null, 2).substring(0, 200)}...
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default DashboardTest;
