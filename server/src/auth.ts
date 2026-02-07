import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { User } from './types';
import { createUser, getUserByUsername } from './storage';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';
const SALT_ROUNDS = 10;

export interface JWTPayload {
  userId: string;
  username: string;
}

// Hash password
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

// Verify password
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

// Generate JWT token
export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Verify JWT token
export const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
};

// Register new user
export const registerUser = async (username: string, password: string): Promise<{ user: User; token: string } | { error: string }> => {
  // Check if user already exists
  const existingUser = getUserByUsername(username);
  if (existingUser) {
    return { error: 'Username already exists' };
  }

  // Validate username
  if (username.length < 3) {
    return { error: 'Username must be at least 3 characters' };
  }

  // Validate password
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' };
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user: User = {
    id: `user-${Date.now()}`,
    username,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  };

  createUser(user);

  // Generate token
  const token = generateToken({ userId: user.id, username: user.username });

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;

  return { user: userWithoutPassword as User, token };
};

// Login user
export const loginUser = async (username: string, password: string): Promise<{ user: User; token: string } | { error: string }> => {
  // Find user
  const user = getUserByUsername(username);
  if (!user) {
    return { error: 'Invalid username or password' };
  }

  // Verify password
  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    return { error: 'Invalid username or password' };
  }

  // Generate token
  const token = generateToken({ userId: user.id, username: user.username });

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;

  return { user: userWithoutPassword as User, token };
};
