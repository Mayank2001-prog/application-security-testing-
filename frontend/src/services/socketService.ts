import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private eventListeners: Map<string, ((...args: any[]) => void)[]> = new Map();

  connect(url: string = 'http://localhost:5000') {
    try {
      // Disconnect existing connection if any
      if (this.socket) {
        this.socket.removeAllListeners();
        this.socket.disconnect();
        this.socket = null;
      }

      console.log('🔌 Initiating socket connection to:', url);

      this.socket = io(url, {
        transports: ['websocket', 'polling'], // Prioritize websocket
        timeout: 20000,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        forceNew: true,
        autoConnect: false, // Don't auto-connect, we'll connect manually
        upgrade: true,
        rememberUpgrade: true
      });

      this.setupEventHandlers();

      // Connect manually after setting up handlers
      this.socket.connect();
      console.log('✅ Socket connection initiated to:', url);
    } catch (error) {
      console.error('❌ Failed to connect to socket server:', error);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Connected to socket server');
      this.emit('connected', { data: 'Connected to Security Testing Server' });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from socket server:', reason);
      // Don't emit disconnect event to avoid infinite loops
      this.emit('disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error);
      this.emit('connect_error', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`🔄 Reconnected to socket server after ${attemptNumber} attempts`);
      this.emit('reconnect', { attemptNumber });
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('❌ Socket reconnection error:', error);
      this.emit('reconnect_error', error);
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`🔄 Attempting to reconnect... (${attemptNumber})`);
    });

    this.socket.on('reconnecting', (attemptNumber) => {
      console.log(`🔄 Reconnecting... (${attemptNumber})`);
    });

    // Handle attack updates
    this.socket.on('attack_update', (data) => {
      console.log('📊 Attack update received:', data);
      this.emit('attack_update', data);
    });

    this.socket.on('attack_complete', (data) => {
      console.log('✅ Attack completed:', data);
      this.emit('attack_complete', data);
    });

    this.socket.on('attack_list', (data) => {
      console.log('📋 Attack list received:', data);
      this.emit('attack_list', data);
    });

    // Handle ping/pong for connection health
    this.socket.on('ping', () => {
      this.socket?.emit('pong');
    });
  }

  // Emit event to server
  emit(event: string, data?: any) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
      // Try to reconnect if disconnected
      if (event !== 'disconnect' && event !== 'connect_error') {
        this.connect();
      }
    }
  }

  // Listen for events from server
  on(event: string, callback: (...args: any[]) => void) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  // Remove event listener
  off(event: string, callback?: (...args: any[]) => void) {
    if (callback) {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
      if (this.socket) {
        this.socket.off(event, callback);
      }
    } else {
      this.eventListeners.delete(event);
      if (this.socket) {
        this.socket.off(event);
      }
    }
  }

  // Subscribe to attack updates
  subscribeToAttack(attackId: string) {
    this.emit('subscribe_to_attack', { attack_id: attackId });
  }

  // Check connection status
  isConnected(): boolean {
    return this.socket ? this.socket.connected : false;
  }

  // Get socket instance
  getSocket(): Socket | null {
    return this.socket;
  }
}

export const socketService = new SocketService();
