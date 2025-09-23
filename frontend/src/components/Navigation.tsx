import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Security as SecurityIcon,
  Monitor as MonitorIcon,
  Settings as SettingsIcon,
  Warning as WarningIcon,
  MenuBook as DocumentationIcon,
  Psychology as AdvancedIcon,
  Schedule as ScheduleIcon,
  Description as DescriptionIcon,
  PhoneAndroid as MobileIcon,
  Api as ApiIcon,
  Lock as LockIcon,
  Shield as ShieldIcon,
  BugReport as BugIcon,
  Psychology as PsychologyIcon,
  Chat as ChatIcon,
} from '@mui/icons-material';


const drawerWidth = 240;

const menuItems = [
  {
    path: '/',
    label: 'Dashboard',
    icon: DashboardIcon,
    description: 'Overview and system status',
  },
  {
    path: '/attacks',
    label: 'Attack Panel',
    icon: SecurityIcon,
    description: 'Configure and launch attacks',
  },
  {
    path: '/advanced-attacks',
    label: 'Advanced Attacks',
    icon: AdvancedIcon,
    description: 'Sophisticated security testing',
  },
  {
    path: '/monitoring',
    label: 'Monitoring',
    icon: MonitorIcon,
    description: 'Real-time attack monitoring',
  },
  {
    path: '/attack-monitoring',
    label: 'Attack Dashboard',
    icon: MonitorIcon,
    description: 'Detailed attack analysis and monitoring',
  },
  {
    path: '/scheduler',
    label: 'Attack Scheduler',
    icon: ScheduleIcon,
    description: 'Schedule and automate attacks',
  },
  {
    path: '/compliance',
    label: 'Compliance Reports',
    icon: DescriptionIcon,
    description: 'Compliance and audit reports',
  },
  {
    path: '/mobile-security',
    label: 'Mobile Security',
    icon: MobileIcon,
    description: 'Android and iOS security testing',
  },
  {
    path: '/api-security',
    label: 'API Security',
    icon: ApiIcon,
    description: 'REST, GraphQL, and OAuth security testing',
  },
  {
    path: '/password-analyzer',
    label: 'Password Analyzer',
    icon: LockIcon,
    description: 'Password strength testing and security analysis',
  },
  {
    path: '/waf-bypass',
    label: 'WAF Bypass',
    icon: ShieldIcon,
    description: 'Web Application Firewall bypass testing',
  },
  {
    path: '/vulnerability-scanner',
    label: 'Vulnerability Scanner',
    icon: BugIcon,
    description: 'Automated vulnerability discovery and CVE integration',
  },
  {
    path: '/documentation',
    label: 'Documentation',
    icon: DocumentationIcon,
    description: 'Attack guides, tutorials, and comprehensive manuals',
  },
  {
    path: '/ai-assistant',
    label: 'AI Assistant',
    icon: PsychologyIcon,
    description: 'AI-powered security testing and analysis',
  },
  {
    path: '/ai-chat',
    label: 'AI Chat',
    icon: ChatIcon,
    description: 'ChatGPT-like interface with self-learning',
  },
  {
    path: '/enhanced-ai-analyzer',
    label: 'Enhanced AI Analyzer',
    icon: PsychologyIcon,
    description: 'Advanced AI website analysis with attack suggestions',
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: SettingsIcon,
    description: 'Application configuration',
  },
];

const Navigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  // Theme-aware colors
  const isDarkMode = theme.palette.mode === 'dark';
  const drawerBgColor = isDarkMode ? '#1a1a1a' : '#f5f5f5';
  const borderColor = isDarkMode ? '#333' : '#e0e0e0';
  const hoverBgColor = isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)';

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: drawerBgColor,
          borderRight: `1px solid ${borderColor}`,
          transition: theme.transitions.create(['background-color', 'border-color'], {
            duration: theme.transitions.duration.short,
          }),
        },
      }}
    >
      <Box sx={{ overflow: 'auto', mt: 8 }}>
        {/* Warning Header */}
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <WarningIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
          <Typography variant="caption" color="warning.main" display="block">
            ⚠️ AUTHORIZED TESTING ONLY
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Use only on systems you own
          </Typography>
        </Box>
        
        <Divider sx={{ borderColor: borderColor, mb: 2 }} />

        {/* Navigation Menu */}
        <List>
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Tooltip
                key={item.path}
                title={item.description}
                placement="right"
                arrow
              >
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleNavigation(item.path)}
                    selected={isActive}
                    sx={{
                      mx: 1,
                      borderRadius: 2,
                      transition: theme.transitions.create(['background-color', 'color'], {
                        duration: theme.transitions.duration.short,
                      }),
                      '&.Mui-selected': {
                        backgroundColor: 'primary.main',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        },
                        '& .MuiListItemIcon-root': {
                          color: 'white',
                        },
                      },
                      '&:hover': {
                        backgroundColor: isActive ? 'primary.dark' : hoverBgColor,
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: isActive ? 'white' : 'inherit',
                        minWidth: 40,
                        transition: theme.transitions.create('color', {
                          duration: theme.transitions.duration.short,
                        }),
                      }}
                    >
                      <IconComponent />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.label}
                      primaryTypographyProps={{
                        fontWeight: isActive ? 600 : 400,
                        fontSize: '0.875rem',
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>

        <Divider sx={{ borderColor: borderColor, my: 2 }} />

        {/* Footer Info */}
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary" display="block">
            DevSecOps Tool
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            v2.0.0 - Enhanced Security Testing
          </Typography>
          <Typography 
            variant="caption" 
            color="text.secondary" 
            display="block"
            sx={{ 
              mt: 1, 
              fontSize: '0.65rem',
              opacity: 0.7,
              fontStyle: 'italic'
            }}
          >
            {isDarkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Navigation;
