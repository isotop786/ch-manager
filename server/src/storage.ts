import type { User, Chore, TeamMember } from './types';

// In-memory storage
const users = new Map<string, User>();
const chores = new Map<string, Chore>();
const teamMembers = new Map<string, TeamMember>();

// User operations
export const createUser = (user: User): void => {
  users.set(user.id, user);
};

export const getUserById = (id: string): User | undefined => {
  return users.get(id);
};

export const getUserByUsername = (username: string): User | undefined => {
  return Array.from(users.values()).find(u => u.username === username);
};

export const getAllUsers = (): User[] => {
  return Array.from(users.values());
};

// Chore operations
export const createChore = (chore: Chore): Chore => {
  chores.set(chore.id, chore);
  return chore;
};

export const updateChore = (id: string, updates: Partial<Chore>): Chore | null => {
  const chore = chores.get(id);
  if (!chore) return null;

  const updated = { ...chore, ...updates, updatedAt: new Date().toISOString() };
  chores.set(id, updated);
  return updated;
};

export const deleteChore = (id: string): boolean => {
  return chores.delete(id);
};

export const getChoreById = (id: string): Chore | undefined => {
  return chores.get(id);
};

export const getAllChores = (): Chore[] => {
  return Array.from(chores.values());
};

// Team Member operations
export const createTeamMember = (member: TeamMember): TeamMember => {
  teamMembers.set(member.id, member);
  return member;
};

export const updateTeamMember = (id: string, updates: Partial<TeamMember>): TeamMember | null => {
  const member = teamMembers.get(id);
  if (!member) return null;

  const updated = { ...member, ...updates };
  teamMembers.set(id, updated);
  return updated;
};

export const deleteTeamMember = (id: string): boolean => {
  return teamMembers.delete(id);
};

export const getTeamMemberById = (id: string): TeamMember | undefined => {
  return teamMembers.get(id);
};

export const getAllTeamMembers = (): TeamMember[] => {
  return Array.from(teamMembers.values());
};

// Initialize with some seed data for testing
export const initializeSeedData = (): void => {
  console.log('Initializing seed data...');
  // You can add seed data here if needed
};
