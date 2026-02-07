import { Server, Socket } from 'socket.io';
import { verifyToken } from '../auth';
import {
  createChore,
  updateChore,
  deleteChore,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  getAllChores,
  getAllTeamMembers,
} from '../storage';
import { SOCKET_EVENTS } from './events';
import type {
  AuthenticatePayload,
  ChoreCreatePayload,
  ChoreUpdatePayload,
  ChoreDeletePayload,
  MemberCreatePayload,
  MemberUpdatePayload,
  MemberDeletePayload,
} from '../types';

// Store authenticated users
const authenticatedUsers = new Map<string, { userId: string; username: string }>();

export const setupSocketHandlers = (io: Server) => {
  io.on(SOCKET_EVENTS.CONNECTION, (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Authentication handler
    socket.on(SOCKET_EVENTS.AUTHENTICATE, (payload: AuthenticatePayload) => {
      const { token } = payload;
      const decoded = verifyToken(token);

      if (!decoded) {
        socket.emit(SOCKET_EVENTS.AUTH_ERROR, { message: 'Invalid or expired token' });
        socket.disconnect();
        return;
      }

      // Store authenticated user
      authenticatedUsers.set(socket.id, {
        userId: decoded.userId,
        username: decoded.username,
      });

      socket.emit(SOCKET_EVENTS.AUTHENTICATED, {
        user: { id: decoded.userId, username: decoded.username },
      });

      // Notify all clients about new connection
      io.emit(SOCKET_EVENTS.USER_CONNECTED, {
        username: decoded.username,
        count: authenticatedUsers.size,
      });

      console.log(`User authenticated: ${decoded.username} (${socket.id})`);
    });

    // Chore create handler
    socket.on(SOCKET_EVENTS.CHORE_CREATE, (payload: ChoreCreatePayload) => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const chore = createChore({
        ...payload.chore,
        createdBy: user.username,
        updatedBy: user.username,
      });

      // Broadcast to all clients
      io.emit(SOCKET_EVENTS.CHORE_CREATED, chore);
      console.log(`Chore created: ${chore.title} by ${user.username}`);
    });

    // Chore update handler
    socket.on(SOCKET_EVENTS.CHORE_UPDATE, (payload: ChoreUpdatePayload) => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const updated = updateChore(payload.id, {
        ...payload.updates,
        updatedBy: user.username,
      });

      if (updated) {
        // Broadcast to all clients
        io.emit(SOCKET_EVENTS.CHORE_UPDATED, { id: payload.id, chore: updated });
        console.log(`Chore updated: ${updated.title} by ${user.username}`);
      }
    });

    // Chore delete handler
    socket.on(SOCKET_EVENTS.CHORE_DELETE, (payload: ChoreDeletePayload) => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const deleted = deleteChore(payload.id);

      if (deleted) {
        // Broadcast to all clients
        io.emit(SOCKET_EVENTS.CHORE_DELETED, { id: payload.id });
        console.log(`Chore deleted: ${payload.id} by ${user.username}`);
      }
    });

    // Team member create handler
    socket.on(SOCKET_EVENTS.MEMBER_CREATE, (payload: MemberCreatePayload) => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const member = createTeamMember(payload.member);

      // Broadcast to all clients
      io.emit(SOCKET_EVENTS.MEMBER_CREATED, member);
      console.log(`Team member created: ${member.name} by ${user.username}`);
    });

    // Team member update handler
    socket.on(SOCKET_EVENTS.MEMBER_UPDATE, (payload: MemberUpdatePayload) => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const updated = updateTeamMember(payload.id, payload.updates);

      if (updated) {
        // Broadcast to all clients
        io.emit(SOCKET_EVENTS.MEMBER_UPDATED, { id: payload.id, member: updated });
        console.log(`Team member updated: ${updated.name} by ${user.username}`);
      }
    });

    // Team member delete handler
    socket.on(SOCKET_EVENTS.MEMBER_DELETE, (payload: MemberDeletePayload) => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const deleted = deleteTeamMember(payload.id);

      if (deleted) {
        // Broadcast to all clients
        io.emit(SOCKET_EVENTS.MEMBER_DELETED, { id: payload.id });
        console.log(`Team member deleted: ${payload.id} by ${user.username}`);
      }
    });

    // Sync request handler
    socket.on(SOCKET_EVENTS.SYNC_REQUEST, () => {
      const user = authenticatedUsers.get(socket.id);
      if (!user) return;

      const chores = getAllChores();
      const teamMembers = getAllTeamMembers();

      socket.emit(SOCKET_EVENTS.SYNC_DATA, { chores, teamMembers });
      console.log(`Sync data sent to ${user.username}`);
    });

    // Disconnect handler
    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      const user = authenticatedUsers.get(socket.id);
      if (user) {
        authenticatedUsers.delete(socket.id);
        io.emit(SOCKET_EVENTS.USER_DISCONNECTED, {
          username: user.username,
          count: authenticatedUsers.size,
        });
        console.log(`User disconnected: ${user.username} (${socket.id})`);
      } else {
        console.log(`Client disconnected: ${socket.id}`);
      }
    });
  });
};
