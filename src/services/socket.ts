import { io, Socket } from 'socket.io-client';
import type { Chore, TeamMember } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

type EventCallback = (...args: any[]) => void;

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, EventCallback[]> = new Map();

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    // Disconnect existing socket before reconnecting
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      autoConnect: true,
    });

    // Re-register any queued listeners on the new socket
    this.listeners.forEach((callbacks, event) => {
      callbacks.forEach((cb) => {
        this.socket?.on(event, cb);
      });
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.reconnectAttempts = 0;
      this.reconnectDelay = 1000;

      // Authenticate after connection
      this.socket?.emit('authenticate', { token });
    });

    this.socket.on('authenticated', (data) => {
      console.log('Socket authenticated:', data.user.username);
      // Request sync after authentication
      this.socket?.emit('sync:request');
    });

    this.socket.on('auth:error', (data) => {
      console.error('Socket auth error:', data.message);
      this.disconnect();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);

      if (reason === 'io server disconnect') {
        this.handleReconnect(token);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
      this.handleReconnect(token);
    });
  }

  private handleReconnect(token: string): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

      console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

      setTimeout(() => {
        this.connect(token);
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Register a listener — works even if socket isn't connected yet
  private on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
    this.socket?.on(event, callback);
  }

  // Chore events
  emitChoreCreate(chore: Chore): void {
    this.socket?.emit('chore:create', { chore });
  }

  emitChoreUpdate(id: string, updates: Partial<Chore>): void {
    this.socket?.emit('chore:update', { id, updates });
  }

  emitChoreDelete(id: string): void {
    this.socket?.emit('chore:delete', { id });
  }

  onChoreCreated(callback: (chore: Chore) => void): void {
    this.on('chore:created', callback);
  }

  onChoreUpdated(callback: (data: { id: string; chore: Chore }) => void): void {
    this.on('chore:updated', callback);
  }

  onChoreDeleted(callback: (data: { id: string }) => void): void {
    this.on('chore:deleted', callback);
  }

  // Team member events
  emitMemberCreate(member: TeamMember): void {
    this.socket?.emit('member:create', { member });
  }

  emitMemberUpdate(id: string, updates: Partial<TeamMember>): void {
    this.socket?.emit('member:update', { id, updates });
  }

  emitMemberDelete(id: string): void {
    this.socket?.emit('member:delete', { id });
  }

  onMemberCreated(callback: (member: TeamMember) => void): void {
    this.on('member:created', callback);
  }

  onMemberUpdated(callback: (data: { id: string; member: TeamMember }) => void): void {
    this.on('member:updated', callback);
  }

  onMemberDeleted(callback: (data: { id: string }) => void): void {
    this.on('member:deleted', callback);
  }

  // Sync events
  emitSyncRequest(): void {
    this.socket?.emit('sync:request');
  }

  onSyncData(callback: (data: { chores: Chore[]; teamMembers: TeamMember[] }) => void): void {
    this.on('sync:data', callback);
  }

  // Connection status events
  onUserConnected(callback: (data: { username: string; count: number }) => void): void {
    this.on('user:connected', callback);
  }

  onUserDisconnected(callback: (data: { username: string; count: number }) => void): void {
    this.on('user:disconnected', callback);
  }

  // Remove all listeners
  removeAllListeners(): void {
    this.socket?.removeAllListeners();
    this.listeners.clear();
  }

  // Get connection status
  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
