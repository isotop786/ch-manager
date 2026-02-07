# Chore Manager

A modern chore management application built with React, TypeScript, and Ant Design. Features include calendar view, recurring tasks, team member assignments, and persistent local storage.

## Features

### 1. Calendar View
- Outlook-style monthly calendar view
- Visual display of chores on specific dates
- Color-coded status indicators (pending, in-progress, completed)
- Time display for scheduled chores
- Hover popover for quick chore details
- Team member avatars on calendar events

### 2. Chore Management
- Add, edit, and delete chores
- Assign chores to multiple team members
- Set specific dates and times
- Three status levels: pending, in-progress, completed
- Description field for additional details

### 3. Recurring Chores
- **Daily**: Repeat every N days
- **Weekly**: Select specific days of the week (Mon, Wed, Fri, etc.) and repeat every N weeks
- **Monthly**: Repeat on the same date every N months
- Optional end date for recurrence
- Visual indicator for recurring chores

### 4. Team Member Management
- Add and remove team members
- Assign multiple members to a single chore
- Cannot delete members with assigned chores (safety feature)
- Display member names and email addresses

### 5. Multiple Views
- **Calendar View**: See all chores in a monthly calendar
- **Chore List**: View all chores in a filterable list
- **Team Members**: Manage your team

### 6. Data Persistence
- All data stored in localStorage
- Data persists across browser sessions
- No backend required

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Ant Design 5** - UI component library
- **dayjs** - Date manipulation
- **localStorage** - Data persistence

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at http://localhost:5173/

### Build

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Usage Guide

### Adding Team Members

1. Navigate to the "Team Members" tab
2. Click "Add Member"
3. Enter name and email (optional)
4. Click "Add"

### Creating a Chore

1. Click the floating "+" button or "Add Chore" button in Calendar/List view
2. Fill in the chore details:
   - Title (required)
   - Description (optional)
   - Date (required)
   - Time (optional)
   - Assign to team members
   - Set status
3. For recurring chores:
   - Check "Make this a recurring chore"
   - Select frequency (daily/weekly/monthly)
   - Set interval
   - For weekly: select specific days
   - Optional: set end date

### Viewing Chores

- **Calendar View**: Click on any date to see chores for that day
- **List View**: See all chores sorted by date and time, with filtering options
- Hover over calendar events for quick details
- Click on any chore to edit it

### Managing Recurring Chores

- Recurring chores appear automatically on their scheduled dates
- Edit the original chore to update all future instances
- Recurring chores show a reload icon indicator
- When editing, changes apply to all future occurrences

## Project Structure

```
src/
├── types/
│   └── index.ts              # TypeScript interfaces
├── utils/
│   ├── localStorage.ts       # localStorage utilities
│   ├── recurrence.ts         # Recurring chore logic
│   └── hooks.ts              # Custom React hooks
├── components/
│   ├── Calendar/
│   │   └── ChoreCalendar.tsx # Main calendar view
│   ├── Chore/
│   │   ├── ChoreForm.tsx     # Add/edit chore modal
│   │   ├── ChoreList.tsx     # List view of chores
│   │   └── ChoreCard.tsx     # Individual chore display
│   └── Team/
│       ├── TeamMemberForm.tsx    # Add/edit team member modal
│       └── TeamMemberList.tsx    # List of team members
├── App.tsx                   # Main app component
└── main.tsx                  # Entry point
```

## Data Models

### Chore
- id, title, description
- date, time
- assignedTo (array of team member IDs)
- status (pending, in-progress, completed)
- recurrence pattern (optional)

### Team Member
- id, name, email

### Recurrence Pattern
- frequency (daily, weekly, monthly)
- interval
- daysOfWeek (for weekly)
- endDate (optional)

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires localStorage support

## License

MIT
# ch-manager
