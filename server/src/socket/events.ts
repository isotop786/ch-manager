// Socket event names
export const SOCKET_EVENTS = {
  // Authentication
  AUTHENTICATE: 'authenticate',
  AUTHENTICATED: 'authenticated',
  AUTH_ERROR: 'auth:error',

  // Chores
  CHORE_CREATE: 'chore:create',
  CHORE_CREATED: 'chore:created',
  CHORE_UPDATE: 'chore:update',
  CHORE_UPDATED: 'chore:updated',
  CHORE_DELETE: 'chore:delete',
  CHORE_DELETED: 'chore:deleted',

  // Team Members
  MEMBER_CREATE: 'member:create',
  MEMBER_CREATED: 'member:created',
  MEMBER_UPDATE: 'member:update',
  MEMBER_UPDATED: 'member:updated',
  MEMBER_DELETE: 'member:delete',
  MEMBER_DELETED: 'member:deleted',

  // Sync
  SYNC_REQUEST: 'sync:request',
  SYNC_DATA: 'sync:data',

  // Connection
  USER_CONNECTED: 'user:connected',
  USER_DISCONNECTED: 'user:disconnected',

  // Connection events
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
} as const;
