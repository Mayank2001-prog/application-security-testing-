/**
 * AI Chat Assistant - Beautiful ChatGPT-like interface
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
  Tooltip,
  Fade,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
  Button,
  Divider,
  Card,
  CardContent,
  Grid,
  useTheme,
  alpha
} from '@mui/material';
import {
  Send as SendIcon,
  Psychology as PsychologyIcon,
  Person as PersonIcon,
  Delete as DeleteIcon,
  History as HistoryIcon,
  TrendingUp as TrendingUpIcon,
  Code as CodeIcon,
  Security as SecurityIcon,
  Lightbulb as LightbulbIcon,
  SmartToy as SmartToyIcon,
  AutoAwesome as AutoAwesomeIcon,
  ContentCopy as CopyIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

interface Message {
  id: string;
  type: 'user' | 'ai';
  message: string;
  timestamp: string;
  tags?: string[];
  isTyping?: boolean;
}

const AIChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('default');
  const [learningStats, setLearningStats] = useState<any>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  useEffect(() => {
    loadLearningStats();
    generateSessionId();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateSessionId = () => {
    const newSessionId = `session_${Date.now()}`;
    setSessionId(newSessionId);
  };

  const loadLearningStats = async () => {
    try {
      const response = await fetch('/api/ai/chat/stats');
      const data = await response.json();
      if (data.success) {
        setLearningStats(data.data);
      }
    } catch (error) {
      console.error('Error loading learning stats:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      type: 'user',
      message: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    // Add typing indicator
    const typingMessage: Message = {
      id: `typing_${Date.now()}`,
      type: 'ai',
      message: '',
      timestamp: new Date().toISOString(),
      isTyping: true
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      const response = await fetch('/api/ai/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputMessage,
          session_id: sessionId
        })
      });

      const data = await response.json();

      if (data.success) {
        // Remove typing indicator
        setMessages(prev => prev.filter(msg => !msg.isTyping));
        
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          type: 'ai',
          message: data.data.response,
          timestamp: data.data.timestamp,
          tags: data.data.context?.map((c: any) => c.type) || []
        };

        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.filter(msg => !msg.isTyping));
      
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        type: 'ai',
        message: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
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

  const clearConversation = () => {
    setMessages([]);
    generateSessionId();
  };

  const copyMessage = (message: string) => {
    navigator.clipboard.writeText(message);
  };

  const formatMessage = (message: string, messageType: string) => {
    const codeBg = 'rgba(255,255,255,0.2)';
    const codeColor = '#ffffff';
    return message
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, `<code style="background: ${codeBg}; color: ${codeColor}; padding: 2px 6px; border-radius: 4px; font-family: monospace;">$1</code>`)
      .replace(/\n/g, '<br/>');
  };

  const getMessageIcon = (type: string) => {
    return type === 'user' ? <PersonIcon /> : <SmartToyIcon />;
  };

  const getMessageColor = (type: string) => {
    return type === 'user' ? theme.palette.primary.main : theme.palette.secondary.main;
  };

  const quickActions = [
    { icon: <SecurityIcon />, text: 'XSS Attack Guide', action: 'How to perform XSS attacks?' },
    { icon: <CodeIcon />, text: 'Code Analysis', action: 'Analyze this code for vulnerabilities' },
    { icon: <LightbulbIcon />, text: 'Attack Ideas', action: 'Suggest attack techniques' },
    { icon: <TrendingUpIcon />, text: 'Security Tips', action: 'Give me security testing tips' }
  ];

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#424242' }}>
      {/* Modern Header */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          borderRadius: 0, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
              <SmartToyIcon sx={{ fontSize: 32 }} />
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                AI Security Assistant
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Your intelligent security testing companion
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Learning Stats">
              <IconButton onClick={loadLearningStats} sx={{ color: 'white' }}>
                <TrendingUpIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="New Chat">
              <IconButton onClick={clearConversation} sx={{ color: 'white' }}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Paper>

      {/* Learning Stats Card */}
      {learningStats && (
        <Fade in={true}>
          <Card sx={{ m: 2, borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoAwesomeIcon color="primary" />
                AI Learning Statistics
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                      {learningStats.total_sessions || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Sessions
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="secondary" sx={{ fontWeight: 700 }}>
                      {learningStats.total_messages || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Messages
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main" sx={{ fontWeight: 700 }}>
                      {learningStats.total_patterns || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Patterns
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Fade>
      )}

      {/* Main Chat Area */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Messages */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
            {messages.length === 0 ? (
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100%',
                textAlign: 'center',
                gap: 3
              }}>
                <Avatar sx={{ width: 120, height: 120, bgcolor: 'primary.main', mb: 2 }}>
                  <SmartToyIcon sx={{ fontSize: 60 }} />
                </Avatar>
                <Typography variant="h3" color="text.secondary" sx={{ fontWeight: 300 }}>
                  Welcome to AI Security Assistant
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
                  Ask me anything about security testing, penetration testing, or get help with your code!
                </Typography>
                
                {/* Quick Actions */}
                <Grid container spacing={2} sx={{ maxWidth: 600 }}>
                  {quickActions.map((action, index) => (
                    <Grid item xs={6} key={index}>
                      <Button
                        variant="outlined"
                        startIcon={action.icon}
                        onClick={() => setInputMessage(action.action)}
                        sx={{ 
                          width: '100%', 
                          py: 2, 
                          borderRadius: 2,
                          textTransform: 'none',
                          fontSize: '1rem'
                        }}
                      >
                        {action.text}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ) : (
              messages.map((message) => (
                <Box key={message.id} sx={{ mb: 3, display: 'flex', gap: 2 }}>
                  <Avatar sx={{ 
                    bgcolor: getMessageColor(message.type),
                    width: 40,
                    height: 40,
                    mt: 0.5
                  }}>
                    {getMessageIcon(message.type)}
                  </Avatar>
                  <Box sx={{ flex: 1, maxWidth: '80%' }}>
                    <Box sx={{ 
                      bgcolor: message.type === 'user' ? '#1976d2' : '#616161',
                      color: '#ffffff',
                      p: 3,
                      borderRadius: 3,
                      position: 'relative',
                      boxShadow: 2,
                      border: message.type === 'ai' ? '1px solid #757575' : 'none'
                    }}>
                      {message.isTyping ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CircularProgress size={20} />
                          <Typography variant="body2">
                            AI is thinking...
                          </Typography>
                        </Box>
                      ) : (
                        <>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              whiteSpace: 'pre-wrap',
                              lineHeight: 1.6,
                              '& code': {
                                backgroundColor: 'rgba(0,0,0,0.1)',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontFamily: 'monospace',
                                fontSize: '0.9em'
                              }
                            }}
                            dangerouslySetInnerHTML={{ 
                              __html: formatMessage(message.message, message.type) 
                            }}
                          />
                            <Box sx={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              mt: 2,
                              pt: 1,
                              borderTop: message.type === 'user' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)'
                            }}>
                            <Typography variant="caption" sx={{ 
                              opacity: 0.7,
                              color: '#ffffff'
                            }}>
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <IconButton 
                                size="small" 
                                onClick={() => copyMessage(message.message)}
                                sx={{ color: '#ffffff' }}
                              >
                                <CopyIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                              {message.type === 'ai' && (
                                <>
                                  <IconButton size="small" sx={{ color: '#ffffff' }}>
                                    <ThumbUpIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                  <IconButton size="small" sx={{ color: '#ffffff' }}>
                                    <ThumbDownIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </>
                              )}
                            </Box>
                          </Box>
                        </>
                      )}
                    </Box>
                    {message.tags && message.tags.length > 0 && (
                      <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {message.tags.map((tag, index) => (
                          <Chip 
                            key={index} 
                            label={tag} 
                            size="small" 
                            variant="outlined"
                            sx={{ fontSize: '0.75rem' }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              ))
            )}
            
            <div ref={messagesEndRef} />
          </Box>

          {/* Modern Input Area */}
          <Paper 
            elevation={8} 
            sx={{ 
              p: 3, 
              borderRadius: 0,
              background: 'linear-gradient(135deg, #616161 0%, #424242 100%)',
              borderTop: '1px solid #757575'
            }}
          >
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
              <TextField
                fullWidth
                multiline
                maxRows={4}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about security testing, code analysis, or get attack guidance..."
                variant="outlined"
                disabled={isLoading}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: 3,
                    bgcolor: '#616161',
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4
                    },
                    '& fieldset': {
                      borderColor: '#757575'
                    }
                  },
                  '& .MuiInputBase-input': {
                    fontSize: '1rem',
                    lineHeight: 1.5,
                    color: '#ffffff'
                  },
                  '& .MuiInputBase-input::placeholder': {
                    color: '#b0b0b0'
                  }
                }}
              />
              <IconButton
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading}
                sx={{ 
                  bgcolor: 'primary.main',
                  color: 'white',
                  width: 56,
                  height: 56,
                  '&:hover': { 
                    bgcolor: 'primary.dark',
                    transform: 'scale(1.05)'
                  },
                  '&:disabled': { 
                    bgcolor: 'grey.300',
                    transform: 'none'
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <SendIcon />
              </IconButton>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default AIChatAssistant;