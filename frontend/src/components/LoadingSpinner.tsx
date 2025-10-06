import React from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Fade,
  LinearProgress,
} from '@mui/material';
import {
  AutoAwesome as AutoAwesomeIcon,
  Security as SecurityIcon,
  BugReport as BugIcon,
} from '@mui/icons-material';

interface LoadingSpinnerProps {
  message?: string;
  progress?: number;
  type?: 'default' | 'analysis' | 'attack' | 'security';
  size?: number;
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  progress,
  type = 'default',
  size = 40,
  fullScreen = false,
}) => {
  const getIcon = () => {
    switch (type) {
      case 'analysis':
        return <AutoAwesomeIcon sx={{ fontSize: size * 1.5, color: 'primary.main' }} />;
      case 'attack':
        return <BugIcon sx={{ fontSize: size * 1.5, color: 'error.main' }} />;
      case 'security':
        return <SecurityIcon sx={{ fontSize: size * 1.5, color: 'warning.main' }} />;
      default:
        return null;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'analysis':
        return 'primary';
      case 'attack':
        return 'error';
      case 'security':
        return 'warning';
      default:
        return 'primary';
    }
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        p: 3,
      }}
    >
      {getIcon()}
      <CircularProgress
        size={size}
        color={getColor() as any}
        thickness={4}
      />
      <Typography variant="body1" color="text.secondary" textAlign="center">
        {message}
      </Typography>
      {progress !== undefined && (
        <Box sx={{ width: '100%', maxWidth: 300 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            color={getColor() as any}
            sx={{ height: 6, borderRadius: 3 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
            {progress.toFixed(0)}%
          </Typography>
        </Box>
      )}
    </Box>
  );

  if (fullScreen) {
    return (
      <Fade in timeout={300}>
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <Box
            sx={{
              backgroundColor: 'background.paper',
              borderRadius: 2,
              boxShadow: 3,
              minWidth: 300,
            }}
          >
            {content}
          </Box>
        </Box>
      </Fade>
    );
  }

  return <Fade in timeout={300}>{content}</Fade>;
};

export default LoadingSpinner;
