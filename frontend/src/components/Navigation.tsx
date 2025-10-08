import React, { useState } from 'react';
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
  Collapse,
  Badge,
  Chip,
  IconButton,
  Button,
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
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  AutoAwesome as AutoAwesomeIcon,
  Speed as SpeedIcon,
  Assessment as AssessmentIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material';

const drawerWidth = 280;

// Organized menu structure with categories
const menuCategories = [
  {
    title: 'Core',
    items: [
      {
        path: '/',
        label: 'Dashboard',
        icon: DashboardIcon,
        description: 'System overview and monitoring',
        badge: null,
      },
      {
        path: '/enhanced-ai-analyzer',
        label: 'AI Security Analyzer',
        icon: AutoAwesomeIcon,
        description: 'AI-powered vulnerability analysis',
        badge: 'NEW',
        badgeColor: 'success' as const,
      },
    ],
  },
  {
    title: 'Security Testing',
    items: [
      {
        path: '/attacks',
        label: 'Attack Panel',
        icon: SecurityIcon,
        description: 'Configure and launch attacks',
        badge: null,
      },
      {
        path: '/advanced-attacks',
        label: 'Advanced Attacks',
        icon: AdvancedIcon,
        description: 'Sophisticated security testing',
        badge: null,
      },
      {
        path: '/vulnerability-scanner',
        label: 'Vulnerability Scanner',
        icon: BugIcon,
        description: 'Automated vulnerability discovery',
        badge: null,
      },
    ],
  },
  {
    title: 'Specialized Testing',
    items: [
      {
        path: '/api-security',
        label: 'API Security',
        icon: ApiIcon,
        description: 'REST, GraphQL, and OAuth testing',
        badge: null,
      },
      {
        path: '/mobile-security',
        label: 'Mobile Security',
        icon: MobileIcon,
        description: 'Android and iOS testing',
        badge: null,
      },
      {
        path: '/waf-bypass',
        label: 'WAF Bypass',
        icon: ShieldIcon,
        description: 'Web Application Firewall testing',
        badge: null,
      },
      {
        path: '/password-analyzer',
        label: 'Password Analyzer',
        icon: LockIcon,
        description: 'Password strength analysis',
        badge: null,
      },
    ],
  },
  {
    title: 'AI & Analysis',
    items: [
      {
        path: '/ai-assistant',
        label: 'AI Assistant',
        icon: PsychologyIcon,
        description: 'AI-powered security guidance',
        badge: null,
      },
      {
        path: '/ai-chat',
        label: 'AI Chat',
        icon: ChatIcon,
        description: 'Interactive AI security chat',
        badge: null,
      },
      {
        path: '/ai-learning-chat',
        label: 'AI Learning Chat',
        icon: AutoAwesomeIcon,
        description: 'Advanced AI with codebase knowledge',
        badge: 'NEW',
        badgeColor: 'success' as const,
      },
    ],
  },
  {
    title: 'Monitoring & Reports',
    items: [
      {
        path: '/monitoring',
        label: 'Live Monitoring',
        icon: MonitorIcon,
        description: 'Real-time attack monitoring',
        badge: null,
      },
      {
        path: '/attack-monitoring',
        label: 'Attack Dashboard',
        icon: AssessmentIcon,
        description: 'Detailed attack analysis',
        badge: null,
      },
          {
            path: '/attack-history',
            label: 'Attack History',
            icon: DescriptionIcon,
            description: 'Recent attacks and lite reports',
            badge: 'NEW',
            badgeColor: 'info' as const,
          },
      {
        path: '/scheduler',
        label: 'Attack Scheduler',
        icon: ScheduleIcon,
        description: 'Schedule automated attacks',
        badge: null,
      },
      {
        path: '/compliance',
        label: 'Compliance Reports',
        icon: DescriptionIcon,
        description: 'Audit and compliance reports',
        badge: null,
      },
    ],
  },
  {
    title: 'Resources',
    items: [
      {
        path: '/documentation',
        label: 'Documentation',
        icon: DocumentationIcon,
        description: 'Guides and tutorials',
        badge: null,
      },
      {
        path: '/settings',
        label: 'Settings',
        icon: SettingsIcon,
        description: 'Application configuration',
        badge: null,
      },
    ],
  },
];

const Navigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const [expandedCategories, setExpandedCategories] = useState<{ [key: string]: boolean }>({
    'Core': true,
    'Security Testing': true,
    'Specialized Testing': false,
    'AI & Analysis': false,
    'Monitoring & Reports': false,
    'Resources': false,
  });

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const toggleCategory = (categoryTitle: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryTitle]: !prev[categoryTitle]
    }));
  };

  const isDarkMode = theme.palette.mode === 'dark';

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: isDarkMode ? '#0a0a0a' : '#fafafa',
          borderRight: `1px solid ${isDarkMode ? '#333' : '#e0e0e0'}`,
          transition: theme.transitions.create(['background-color', 'border-color'], {
            duration: theme.transitions.duration.short,
          }),
        },
      }}
    >
      <Box sx={{ overflow: 'auto', mt: 8 }}>
        {/* Security Warning Header */}
        <Box sx={{ 
          p: 3, 
          textAlign: 'center',
          background: `linear-gradient(135deg, ${theme.palette.warning.main}15, ${theme.palette.error.main}15)`,
          border: `1px solid ${theme.palette.warning.main}30`,
          borderRadius: 2,
          mx: 2,
          mb: 3
        }}>
          <WarningIcon color="warning" sx={{ fontSize: 32, mb: 1 }} />
          <Typography variant="overline" color="warning.main" display="block" sx={{ fontWeight: 600 }}>
            AUTHORIZED TESTING ONLY
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Use only on systems you own or have explicit permission to test
          </Typography>
        </Box>

        {/* Navigation Menu with Categories */}
        <Box sx={{ px: 1 }}>
          {menuCategories.map((category) => (
            <Box key={category.title} sx={{ mb: 2 }}>
              {/* Category Header */}
              <ListItemButton
                onClick={() => toggleCategory(category.title)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  backgroundColor: expandedCategories[category.title] 
                    ? theme.palette.primary.main + '20' 
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main + '10',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {expandedCategories[category.title] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                      {category.title.toUpperCase()}
                    </Typography>
                  }
                />
              </ListItemButton>

              {/* Category Items */}
              <Collapse in={expandedCategories[category.title]} timeout="auto" unmountOnExit>
                <List dense sx={{ pl: 2 }}>
                  {category.items.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = location.pathname === item.path;
                    
                    return (
                      <Tooltip
                        key={item.path}
                        title={item.description}
                        placement="right"
                        arrow
                      >
                        <ListItem disablePadding sx={{ mb: 0.5 }}>
                          <ListItemButton
                            onClick={() => handleNavigation(item.path)}
                            selected={isActive}
                            sx={{
                              borderRadius: 2,
                              py: 1,
                              px: 2,
                              transition: theme.transitions.create(['background-color', 'color', 'transform'], {
                                duration: theme.transitions.duration.short,
                              }),
                              '&.Mui-selected': {
                                backgroundColor: 'primary.main',
                                color: 'white',
                                transform: 'translateX(4px)',
                                '&:hover': {
                                  backgroundColor: 'primary.dark',
                                },
                                '& .MuiListItemIcon-root': {
                                  color: 'white',
                                },
                                '& .MuiListItemText-primary': {
                                  fontWeight: 600,
                                },
                              },
                              '&:hover': {
                                backgroundColor: isActive 
                                  ? 'primary.dark' 
                                  : theme.palette.action.hover,
                                transform: isActive ? 'translateX(4px)' : 'translateX(2px)',
                              },
                            }}
                          >
                            <ListItemIcon
                              sx={{
                                color: isActive ? 'white' : 'inherit',
                                minWidth: 36,
                                transition: theme.transitions.create('color', {
                                  duration: theme.transitions.duration.short,
                                }),
                              }}
                            >
                              <IconComponent fontSize="small" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Typography 
                                    variant="body2" 
                                    sx={{ 
                                      fontWeight: isActive ? 600 : 400,
                                      fontSize: '0.875rem',
                                    }}
                                  >
                                    {item.label}
                                  </Typography>
                                  {item.badge && (
                                    <Chip
                                      label={item.badge}
                                      size="small"
                                      color={item.badgeColor || 'primary'}
                                      sx={{ 
                                        height: 20, 
                                        fontSize: '0.65rem',
                                        fontWeight: 600,
                                      }}
                                    />
                                  )}
                                </Box>
                              }
                            />
                          </ListItemButton>
                        </ListItem>
                      </Tooltip>
                    );
                  })}
                </List>
              </Collapse>
            </Box>
          ))}
        </Box>

        <Divider sx={{ mx: 2, my: 3 }} />

        {/* Quick Actions */}
        <Box sx={{ px: 2, mb: 3 }}>
          <Typography variant="overline" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<PlayIcon />}
              onClick={() => navigate('/enhanced-ai-analyzer')}
              sx={{ 
                justifyContent: 'flex-start',
                textTransform: 'none',
                fontWeight: 500,
              }}
            >
              Start AI Analysis
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<SpeedIcon />}
              onClick={() => navigate('/attacks')}
              sx={{ 
                justifyContent: 'flex-start',
                textTransform: 'none',
                fontWeight: 500,
              }}
            >
              Launch Attack
            </Button>
          </Box>
        </Box>

        {/* Footer Info */}
        <Box sx={{ 
          p: 2, 
          textAlign: 'center',
          backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5',
          borderRadius: 2,
          mx: 2,
          mb: 2
        }}>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ fontWeight: 500 }}>
            Security Testing Platform
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            v2.1.0 - AI Enhanced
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
