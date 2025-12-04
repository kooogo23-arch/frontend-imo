import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private messageCallbacks: ((message: any) => void)[] = [];
  private notificationCallbacks: ((notification: any) => void)[] = [];
  private eventCallbacks: Map<string, ((data: any) => void)[]> = new Map();

  connect(userId: string) {
    if (this.socket?.connected) return;
    
    try {
      // Only connect if backend is available
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      this.socket = io(apiUrl, {
        timeout: 5000,
        transports: ['websocket', 'polling'],
        autoConnect: false,
        forceNew: true
      });
      
      this.socket.on('connect', () => {
        console.log('Socket connecté');
        if (userId && this.socket) {
          this.socket.emit('join_room', userId);
        }
        
        // Re-register event callbacks
        this.eventCallbacks.forEach((callbacks, event) => {
          callbacks.forEach(callback => {
            if (this.socket) {
              this.socket.on(event, callback);
            }
          });
        });
      });

      this.socket.on('connect_error', (error) => {
        // Silently handle connection errors to avoid spam
        if (error.message !== 'Invalid namespace') {
          console.log('Erreur de connexion Socket.io:', error.message);
        }
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Socket déconnecté:', reason);
      });

      this.socket.on('new_message', (message) => {
        try {
          this.messageCallbacks.forEach(callback => {
            if (typeof callback === 'function') {
              callback(message);
            }
          });
        } catch (error) {
          console.error('Erreur lors du traitement du message:', error);
        }
      });

      this.socket.on('notification', (notification) => {
        try {
          this.notificationCallbacks.forEach(callback => {
            if (typeof callback === 'function') {
              callback(notification);
            }
          });
        } catch (error) {
          console.error('Erreur lors du traitement de la notification:', error);
        }
      });

      this.socket.connect();
    } catch (error) {
      // Silently handle socket connection errors in development
      if (process.env.NODE_ENV === 'development') {
        return;
      }
      console.log('Impossible de se connecter au serveur Socket.io:', error);
    }
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  onMessage(callback: (message: any) => void) {
    this.messageCallbacks.push(callback);
  }

  onNotification(callback: (notification: any) => void) {
    this.notificationCallbacks.push(callback);
  }

  removeMessageListener(callback: (message: any) => void) {
    this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
  }

  removeNotificationListener(callback: (notification: any) => void) {
    this.notificationCallbacks = this.notificationCallbacks.filter(cb => cb !== callback);
  }

  on(event: string, callback: (data: any) => void) {
    if (!this.eventCallbacks.has(event)) {
      this.eventCallbacks.set(event, []);
    }
    this.eventCallbacks.get(event)!.push(callback);
    
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (data: any) => void) {
    if (callback) {
      const callbacks = this.eventCallbacks.get(event) || [];
      this.eventCallbacks.set(event, callbacks.filter(cb => cb !== callback));
      if (this.socket) {
        this.socket.off(event, callback);
      }
    } else {
      this.eventCallbacks.delete(event);
      if (this.socket) {
        this.socket.off(event);
      }
    }
  }

  emit(event: string, data?: any) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }
}

export const socketService = new SocketService();