import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// import { useLocation, useNavigate } from 'react-router-dom';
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
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Security as SecurityIcon,
  Monitor as MonitorIcon,
  Settings as SettingsIcon,
  Warning as WarningIcon,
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
    path: '/monitoring',
    label: 'Monitoring',
    icon: MonitorIcon,
    description: 'Real-time attack monitoring',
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

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#1a1a1a',
          borderRight: '1px solid #333',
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
        
        <Divider sx={{ borderColor: '#333', mb: 2 }} />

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
                      '&.Mui-selected': {
                        backgroundColor: 'primary.main',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        },
                      },
                      '&:hover': {
                        backgroundColor: isActive ? 'primary.dark' : 'rgba(255, 255, 255, 0.08)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: isActive ? 'white' : 'inherit',
                        minWidth: 40,
                      }}
                    >
                      <IconComponent />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.label}
                      primaryTypographyProps={{
                        fontWeight: isActive ? 600 : 400,
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>

        <Divider sx={{ borderColor: '#333', my: 2 }} />

        {/* Footer Info */}
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary" display="block">
            DevSecOps Tool
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            v1.0.0
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Navigation;
