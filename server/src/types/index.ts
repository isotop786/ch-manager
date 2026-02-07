// Shared types between frontend and backend

export interface User {
  id: string;
  username: string;
  password: string; // hashed
  createdAt: string;
}

export interface Session {
  userId: string;
  username: string;
  token: string;
  socketId?: string;
}

export interface Chore {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  assignedTo: string[];
  status: 'pending' | 'in-progress' | 'completed';
  recurrence?: RecurrencePattern;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecurrencePattern {
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number;
  daysOfWeek?: number[];
  endDate?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  createdAt: string;
}

// Socket event payloads
export interface AuthenticatePayload {
  token: string;
}

export interface ChoreCreatePayload {
  chore: Chore;
}

export interface ChoreUpdatePayload {
  id: string;
  updates: Partial<Chore>;
}

export interface ChoreDeletePayload {
  id: string;
}

export interface MemberCreatePayload {
  member: TeamMember;
}

export interface MemberUpdatePayload {
  id: string;
  updates: Partial<TeamMember>;
}

export interface MemberDeletePayload {
  id: string;
}

export interface SyncDataPayload {
  chores: Chore[];
  teamMembers: TeamMember[];
}
