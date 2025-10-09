import { createTheme, ThemeOptions } from '@mui/material/styles';

// Security Tool Color Palette
const colors = {
  // Primary Security Colors
  primary: {
    50: '#e3f2fd',
    100: '#bbdefb',
    200: '#90caf9',
    300: '#64b5f6',
    400: '#42a5f5',
    500: '#2196f3',
    600: '#1e88e5',
    700: '#1976d2',
    800: '#1565c0',
    900: '#0d47a1',
  },
  // Security Status Colors
  success: {
    50: '#e8f5e8',
    100: '#c8e6c9',
    200: '#a5d6a7',
    300: '#81c784',
    400: '#66bb6a',
    500: '#4caf50',
    600: '#43a047',
    700: '#388e3c',
    800: '#2e7d32',
    900: '#1b5e20',
  },
  warning: {
    50: '#fff8e1',
    100: '#ffecb3',
    200: '#ffe082',
    300: '#ffd54f',
    400: '#ffca28',
    500: '#ffc107',
    600: '#ffb300',
    700: '#ffa000',
    800: '#ff8f00',
    900: '#ff6f00',
  },
  error: {
    50: '#ffebee',
    100: '#ffcdd2',
    200: '#ef9a9a',
    300: '#e57373',
    400: '#ef5350',
    500: '#f44336',
    600: '#e53935',
    700: '#d32f2f',
    800: '#c62828',
    900: '#b71c1c',
  },
  // Security-specific colors
  critical: '#d32f2f',
  high: '#f57c00',
  medium: '#fbc02d',
  low: '#689f38',
  info: '#1976d2',
  // Dark theme colors
  dark: {
    background: '#0a0a0a',
    surface: '#1a1a1a',
    surfaceVariant: '#2a2a2a',
    border: '#333333',
    text: '#ffffff',
    textSecondary: '#b0b0b0',
  },
  // Light theme colors
  light: {
    background: '#fafafa',
    surface: '#ffffff',
    surfaceVariant: '#f5f5f5',
    border: '#e0e0e0',
    text: '#212121',
    textSecondary: '#757575',
  }
};

// Typography scale
const typography = {
  fontFamily: [
    '"Inter"',
    '"Roboto"',
    '"Helvetica"',
    '"Arial"',
    'sans-serif'
  ].join(','),
  h1: {
    fontSize: '2.5rem',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.02em',
  },
  h2: {
    fontSize: '2rem',
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: '-0.01em',
  },
  h3: {
    fontSize: '1.75rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h4: {
    fontSize: '1.5rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h5: {
    fontSize: '1.25rem',
    fontWeight: 600,
    lineHeight: 1.5,
  },
  h6: {
    fontSize: '1.125rem',
    fontWeight: 600,
    lineHeight: 1.5,
  },
  body1: {
    fontSize: '1rem',
    lineHeight: 1.6,
  },
  body2: {
    fontSize: '0.875rem',
    lineHeight: 1.6,
  },
  caption: {
    fontSize: '0.75rem',
    lineHeight: 1.5,
  },
  overline: {
    fontSize: '0.75rem',
    fontWeight: 600,
    lineHeight: 1.5,
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
  },
};

// Component overrides
const components: ThemeOptions['components'] = {
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        scrollbarColor: '#6b6b6b #2b2b2b',
        '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
          backgroundColor: '#2b2b2b',
          width: 8,
        },
        '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
          borderRadius: 8,
          backgroundColor: '#6b6b6b',
          minHeight: 24,
        },
        '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
          backgroundColor: '#8b8b8b',
        },
      },
    },
  },
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        textTransform: 'none',
        fontWeight: 500,
        padding: '8px 16px',
        boxShadow: 'none',
        '&:hover': {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        },
      },
      contained: {
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
        },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(0, 0, 0, 0.05)',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
        },
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 6,
        fontWeight: 500,
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: 8,
        },
      },
    },
  },
  MuiTabs: {
    styleOverrides: {
      root: {
        borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
      },
      indicator: {
        height: 3,
        borderRadius: '3px 3px 0 0',
      },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: {
        textTransform: 'none',
        fontWeight: 500,
        minHeight: 48,
      },
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        fontWeight: 500,
      },
    },
  },
  MuiLinearProgress: {
    styleOverrides: {
      root: {
        borderRadius: 4,
        height: 6,
      },
    },
  },
};

// Create theme function
export const createSecurityTheme = (darkMode: boolean) => {
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: darkMode ? colors.primary[400] : colors.primary[600],
        light: colors.primary[300],
        dark: colors.primary[700],
        contrastText: '#ffffff',
      },
      secondary: {
        main: darkMode ? colors.warning[400] : colors.warning[600],
        light: colors.warning[300],
        dark: colors.warning[700],
        contrastText: '#000000',
      },
      error: {
        main: colors.error[500],
        light: colors.error[300],
        dark: colors.error[700],
      },
      warning: {
        main: colors.warning[500],
        light: colors.warning[300],
        dark: colors.warning[700],
      },
      success: {
        main: colors.success[500],
        light: colors.success[300],
        dark: colors.success[700],
      },
      info: {
        main: colors.info,
        light: colors.primary[300],
        dark: colors.primary[700],
      },
      background: {
        default: darkMode ? colors.dark.background : colors.light.background,
        paper: darkMode ? colors.dark.surface : colors.light.surface,
      },
      text: {
        primary: darkMode ? colors.dark.text : colors.light.text,
        secondary: darkMode ? colors.dark.textSecondary : colors.light.textSecondary,
      },
      divider: darkMode ? colors.dark.border : colors.light.border,
    },
    typography,
    components,
    shape: {
      borderRadius: 8,
    },
    spacing: 8,
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1536,
      },
    },
    shadows: [
      'none',
      '0 1px 3px rgba(0, 0, 0, 0.1)',
      '0 2px 8px rgba(0, 0, 0, 0.1)',
      '0 4px 16px rgba(0, 0, 0, 0.15)',
      '0 8px 24px rgba(0, 0, 0, 0.2)',
      '0 12px 32px rgba(0, 0, 0, 0.25)',
      '0 16px 40px rgba(0, 0, 0, 0.3)',
      '0 20px 48px rgba(0, 0, 0, 0.35)',
      '0 24px 56px rgba(0, 0, 0, 0.4)',
      '0 28px 64px rgba(0, 0, 0, 0.45)',
      '0 32px 72px rgba(0, 0, 0, 0.5)',
      '0 36px 80px rgba(0, 0, 0, 0.55)',
      '0 40px 88px rgba(0, 0, 0, 0.6)',
      '0 44px 96px rgba(0, 0, 0, 0.65)',
      '0 48px 104px rgba(0, 0, 0, 0.7)',
      '0 52px 112px rgba(0, 0, 0, 0.75)',
      '0 56px 120px rgba(0, 0, 0, 0.8)',
      '0 60px 128px rgba(0, 0, 0, 0.85)',
      '0 64px 136px rgba(0, 0, 0, 0.9)',
      '0 68px 144px rgba(0, 0, 0, 0.95)',
      '0 72px 152px rgba(0, 0, 0, 1)',
      '0 76px 160px rgba(0, 0, 0, 1)',
      '0 80px 168px rgba(0, 0, 0, 1)',
      '0 84px 176px rgba(0, 0, 0, 1)',
      '0 88px 184px rgba(0, 0, 0, 1)',
    ],
  });

  // Add custom properties
  (theme as any).custom = {
    colors: {
      critical: colors.critical,
      high: colors.high,
      medium: colors.medium,
      low: colors.low,
    },
    severity: {
      critical: colors.critical,
      high: colors.high,
      medium: colors.medium,
      low: colors.low,
      info: colors.info,
    },
  };

  return theme;
};

export default createSecurityTheme;
