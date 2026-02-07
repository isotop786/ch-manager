export interface RecurrencePattern {
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number; // e.g., every 2 weeks
  daysOfWeek?: number[]; // For weekly: 0=Sunday, 1=Monday, etc. (e.g., [1, 3, 5] for Mon, Wed, Fri)
  endDate?: string; // Optional end date for recurrence
}

export interface Chore {
  id: string;
  title: string;
  description?: string;
  date: string; // ISO date string
  time?: string; // Time in HH:mm format (e.g., "14:30")
  assignedTo: string[]; // Array of TeamMember ids for multiple assignments
  status: 'pending' | 'in-progress' | 'completed';
  recurrence?: RecurrencePattern;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  createdAt: string;
}
