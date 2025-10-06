import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  IconButton,
  Divider,
  Paper,
  Fade,
  CircularProgress,
  Alert,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as AIIcon,
  Person as PersonIcon,
  Psychology as PsychologyIcon,
  School as SchoolIcon,
  BugReport as BugIcon,
  Security as SecurityIcon,
  Code as CodeIcon,
  Clear as ClearIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { apiService } from '../services/apiService';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  context?: string;
  category?: string;
}

interface AILearningChatProps {
  onClose?: () => void;
  context?: string;
}

const AILearningChat: React.FC<AILearningChatProps> = ({ onClose, context = 'general' }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiStats, setAiStats] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize with welcome message
    const welcomeMessage: Message = {
      id: 'welcome',
      type: 'ai',
      content: "🤖 **AI Learning Assistant Ready!**\n\nI'm here to help you with:\n• Attack configuration and execution\n• Code debugging and optimization\n• System troubleshooting\n• Learning from your interactions\n\nWhat would you like to know?",
      timestamp: new Date(),
      context: 'welcome',
      category: 'system'
    };
    setMessages([welcomeMessage]);

    // Load AI stats
    loadAIStats();

    // Check AI connection
    checkAIConnection();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadAIStats = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/ai/stats');
      if (response.ok) {
        const data = await response.json();
        setAiStats(data.stats);
      }
    } catch (error) {
      console.error('Error loading AI stats:', error);
    }
  };

  const checkAIConnection = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/ai/health');
      if (response.ok) {
        const data = await response.json();
        setIsConnected(data.status === 'healthy');
      }
    } catch (error) {
      setIsConnected(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
      context: context
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5001/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          context: context
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: data.response,
          timestamp: new Date(),
          context: context,
          category: 'response'
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error('Failed to get AI response');
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `❌ **Error:** Unable to connect to AI system. Please make sure the AI service is running on port 5001.`,
        timestamp: new Date(),
        context: 'error',
        category: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    const welcomeMessage: Message = {
      id: 'welcome',
      type: 'ai',
      content: "🤖 **AI Learning Assistant Ready!**\n\nI'm here to help you with:\n• Attack configuration and execution\n• Code debugging and optimization\n• System troubleshooting\n• Learning from your interactions\n\nWhat would you like to know?",
      timestamp: new Date(),
      context: 'welcome',
      category: 'system'
    };
    setMessages([welcomeMessage]);
  };

  const getMessageIcon = (message: Message) => {
    if (message.type === 'user') {
      return <PersonIcon />;
    }
    
    switch (message.category) {
      case 'attack_guidance':
        return <SecurityIcon />;
      case 'code_help':
        return <CodeIcon />;
      case 'troubleshooting':
        return <BugIcon />;
      case 'learning':
        return <SchoolIcon />;
      default:
        return <AIIcon />;
    }
  };

  const getMessageColor = (message: Message) => {
    if (message.type === 'user') {
      return 'primary';
    }
    
    switch (message.category) {
      case 'attack_guidance':
        return 'error';
      case 'code_help':
        return 'info';
      case 'troubleshooting':
        return 'warning';
      case 'learning':
        return 'success';
      default:
        return 'secondary';
    }
  };

  const formatMessage = (content: string) => {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code style="background: #f5f5f5; padding: 2px 4px; border-radius: 3px;">$1</code>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 0 }}>
        {/* Header */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <PsychologyIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">AI Learning Assistant</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  icon={isConnected ? <AIIcon /> : <ClearIcon />}
                  label={isConnected ? 'Connected' : 'Disconnected'}
                  color={isConnected ? 'success' : 'error'}
                  size="small"
                />
                {aiStats && (
                  <Chip
                    icon={<SchoolIcon />}
                    label={`${aiStats.total_interactions || 0} interactions`}
                    color="info"
                    size="small"
                  />
                )}
              </Box>
            </Box>
          </Box>
          <Box>
            <Tooltip title="Refresh AI Stats">
              <IconButton onClick={loadAIStats} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Clear Chat">
              <IconButton onClick={clearChat} size="small">
                <ClearIcon />
              </IconButton>
            </Tooltip>
            {onClose && (
              <IconButton onClick={onClose} size="small">
                <ClearIcon />
              </IconButton>
            )}
          </Box>
        </Box>

        {/* Messages */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
          <List>
            {messages.map((message) => (
              <Fade key={message.id} in={true} timeout={300}>
                <ListItem sx={{ mb: 1 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: `${getMessageColor(message)}.main` }}>
                      {getMessageIcon(message)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {message.type === 'user' ? 'You' : 'AI Assistant'} • {message.timestamp.toLocaleTimeString()}
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{
                            whiteSpace: 'pre-wrap',
                            '& strong': { fontWeight: 'bold' },
                            '& em': { fontStyle: 'italic' },
                            '& code': {
                              backgroundColor: '#f5f5f5',
                              padding: '2px 4px',
                              borderRadius: '3px',
                              fontFamily: 'monospace'
                            }
                          }}
                          dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                        />
                      </Box>
                    }
                  />
                </ListItem>
              </Fade>
            ))}
            {isLoading && (
              <ListItem>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'secondary.main' }}>
                    <AIIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={16} />
                      <Typography variant="body2">AI is thinking...</Typography>
                    </Box>
                  }
                />
              </ListItem>
            )}
            <div ref={messagesEndRef} />
          </List>
        </Box>

        {/* Input */}
        <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              multiline
              maxRows={3}
              placeholder="Ask me anything about attacks, code, or troubleshooting..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              size="small"
            />
            <Button
              variant="contained"
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isLoading}
              startIcon={isLoading ? <CircularProgress size={16} /> : <SendIcon />}
              sx={{ minWidth: 100 }}
            >
              Send
            </Button>
          </Box>
          
          {!isConnected && (
            <Alert severity="warning" sx={{ mt: 1 }}>
              AI service is not connected. Please start the AI service on port 5001.
            </Alert>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default AILearningChat;
