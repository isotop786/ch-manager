# Chore Manager - Project Documentation

## Project Overview

A chore management application built with React, TypeScript, and Ant Design. The app features calendar visualization, recurring tasks, team member assignments, and localStorage persistence. It uses a dark theme throughout for better visual comfort.

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety with strict mode
- **Vite** - Build tool and dev server
- **Ant Design 5** - UI component library with dark theme
- **dayjs** - Date/time manipulation library
- **localStorage** - Client-side data persistence

## Project Structure

```
src/
├── types/
│   └── index.ts                     # TypeScript interfaces (Chore, TeamMember, RecurrencePattern)
├── utils/
│   ├── localStorage.ts              # CRUD operations for localStorage
│   ├── recurrence.ts                # Logic for generating recurring chore instances
│   └── hooks.ts                     # Custom React hooks (useChores, useTeamMembers)
├── components/
│   ├── Calendar/
│   │   └── ChoreCalendar.tsx        # Main calendar view with Ant Design Calendar
│   ├── Chore/
│   │   ├── ChoreForm.tsx            # Modal form for add/edit chores
│   │   ├── ChoreList.tsx            # List view with filters
│   │   └── ChoreCard.tsx            # Individual chore card component
│   └── Team/
│       ├── TeamMemberForm.tsx       # Modal form for add/edit team members
│       └── TeamMemberList.tsx       # List view of team members
├── App.tsx                          # Main app with ConfigProvider, Layout, Tabs
├── App.css                          # Minimal app styles
├── main.tsx                         # Entry point with Ant Design reset CSS
└── index.css                        # Global styles
```

## Data Models

### Chore
```typescript
interface Chore {
  id: string;                        // Format: "chore-{timestamp}"
  title: string;
  description?: string;
  date: string;                      // ISO date string (YYYY-MM-DD)
  time?: string;                     // 24-hour format (HH:mm)
  assignedTo: string[];              // Array of TeamMember IDs
  status: 'pending' | 'in-progress' | 'completed';
  recurrence?: RecurrencePattern;
  createdAt: string;                 // ISO timestamp
  updatedAt: string;                 // ISO timestamp
}
```

### TeamMember
```typescript
interface TeamMember {
  id: string;                        // Format: "member-{timestamp}"
  name: string;
  email?: string;
  avatar?: string;                   // Currently unused
  createdAt: string;                 // ISO timestamp
}
```

### RecurrencePattern
```typescript
interface RecurrencePattern {
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number;                  // Every N days/weeks/months
  daysOfWeek?: number[];            // For weekly: [0-6] where 0=Sunday
  endDate?: string;                  // Optional ISO date string
}
```

### ChoreInstance (used for display)
```typescript
interface ChoreInstance extends Chore {
  instanceDate?: string;             // Specific date for recurring instance
  isRecurring?: boolean;             // True for generated recurring instances
}
```

## Key Concepts & Patterns

### 1. Recurring Chores
- **Storage**: Only the base chore with recurrence pattern is stored
- **Display**: Instances are generated dynamically via `generateRecurringInstances()`
- **Date Range**: Instances are generated for the viewing range only (performance optimization)
- **Weekly Logic**: Iterates day-by-day checking if day-of-week matches selected days

### 2. Data Persistence
- **localStorage Keys**:
  - `chores` - Array of Chore objects
  - `teamMembers` - Array of TeamMember objects
- **Updates**: All CRUD operations immediately sync to localStorage
- **Hooks**: Custom hooks (`useChores`, `useTeamMembers`) manage state and persistence

### 3. Theme Configuration
- **Dark Theme**: Applied via `ConfigProvider` with `theme.darkAlgorithm`
- **Colors**:
  - Background: `#141414`
  - Container: `#1f1f1f`
  - Elevated: `#262626`
  - Border: `#434343`
  - Primary: `#1890ff`

### 4. Date Validation
- **Past Dates Disabled**: All DatePickers prevent selecting dates before today
- **Calendar Clicks**: Past dates on calendar show warning message when trying to add chores

## Important Files

### `src/utils/recurrence.ts`
**Critical logic for recurring chores**
- `generateRecurringInstances()`: Main function that creates chore instances for a date range
- **Key behavior**: Non-recurring chores only returned if date falls within range
- **Weekly recurrence**: Checks each day, respects `daysOfWeek` array
- **Safety**: Max 1000 instances to prevent infinite loops

### `src/utils/hooks.ts`
**State management layer**
- `useChores()`: Manages chore CRUD with localStorage sync
- `useTeamMembers()`: Manages team member CRUD
- `canDeleteMember()`: Prevents deleting members with assigned chores

### `src/App.tsx`
**Main application shell**
- ConfigProvider wrapper with dark theme
- Tab navigation between Calendar/List/Team views
- FloatButton for quick chore creation
- All CRUD operations passed down as props

## Development Guidelines

### Adding New Features
1. **Types First**: Define/update interfaces in `src/types/index.ts`
2. **Storage Layer**: Add functions to `src/utils/localStorage.ts` if needed
3. **Hooks**: Update custom hooks for state management
4. **Components**: Build UI components using Ant Design
5. **Dark Theme**: All new components inherit dark theme from ConfigProvider

### Modifying Recurrence Logic
- **File**: `src/utils/recurrence.ts`
- **Testing**: Always test with daily, weekly (multiple days), and monthly patterns
- **Performance**: Keep the 1000-instance safety limit
- **Edge Cases**: Consider leap years, month boundaries, DST

### Date Handling
- **Always use dayjs** for date manipulation
- **Format**: Store dates as ISO strings (`YYYY-MM-DD`)
- **Time**: Store separately in `HH:mm` format
- **Validation**: Use `disabledDate` prop on DatePickers to enforce rules

### Type Imports
- **Use**: `import type { ... }` for TypeScript interfaces
- **Reason**: Required by `verbatimModuleSyntax` in tsconfig

## Common Tasks

### Add New Chore Status
1. Update `Chore` interface in `src/types/index.ts`
2. Update `getStatusColor()` in ChoreCard.tsx and ChoreCalendar.tsx
3. Update status Select options in ChoreForm.tsx

### Add New Recurrence Frequency
1. Update `RecurrencePattern` interface frequency type
2. Add logic in `generateRecurringInstances()` switch statement
3. Add option to frequency Select in ChoreForm.tsx
4. Update interval InputNumber suffix logic

### Modify Theme Colors
- Edit `ConfigProvider` theme config in `src/App.tsx`
- Update `token` object with new color values
- Colors propagate automatically to all Ant Design components

## Known Issues & Gotchas

### 1. Weekly Recurrence Complexity
The weekly recurrence logic is more complex than daily/monthly because it needs to:
- Check each day individually
- Respect the `daysOfWeek` array
- Handle multi-week intervals (every 2 weeks, etc.)

### 2. Calendar Date Filtering
**Critical**: Non-recurring chores MUST be filtered by date range in `generateRecurringInstances()`, otherwise they appear on all dates.

### 3. Team Member Deletion
Cannot delete a team member if they have assigned chores. The UI shows a disabled delete button with a warning.

### 4. Past Dates
- DatePickers block past dates at input level
- Calendar view blocks past dates at click level with warning message
- Editing existing chores allows keeping original past dates

### 5. Time Display
- Stored in 24-hour format (`HH:mm`)
- Displayed in 12-hour format with AM/PM
- Uses dayjs for conversion

## Running the Project

### Development
```bash
npm install
npm run dev
# Opens at http://localhost:5173/
```

### Build
```bash
npm run build
# Output in dist/ directory
```

### Type Checking
```bash
npx tsc --noEmit
```

## Testing Checklist

When making changes, test:
- [ ] Create non-recurring chore - appears only on selected date
- [ ] Create daily recurring chore - appears every N days
- [ ] Create weekly recurring chore - appears only on selected days
- [ ] Create monthly recurring chore - appears on same date each month
- [ ] Assign multiple team members to a chore
- [ ] Try to delete assigned team member (should be blocked)
- [ ] Try to select past date (should be blocked/warned)
- [ ] Refresh page - data persists from localStorage
- [ ] Edit recurring chore - all future instances update
- [ ] Filter chores by status and team member
- [ ] Dark theme applies to all components

## Future Enhancements (Not Implemented)

- Drag-and-drop chores between dates
- Export/import data as JSON
- Backend API integration
- Email notifications for due chores
- Mobile app version
- Search/filter on calendar view
- Chore completion tracking/history
- Custom color coding per chore type
- Attach files to chores
- Comments/notes on chores

## Troubleshooting

### Chores appearing everywhere on calendar
- Check `generateRecurringInstances()` non-recurring chore logic
- Ensure date range filtering is working

### TypeScript errors about imports
- Use `import type { ... }` for interfaces
- Check `verbatimModuleSyntax` is enabled in tsconfig

### Theme not applying
- Verify ConfigProvider wraps entire app
- Check dark algorithm is imported: `import { theme } from 'antd'`

### Past dates selectable
- Check `disabledDate` prop on DatePicker
- Verify `handleAddChore` validation in ChoreCalendar.tsx

## Contact & Support

For issues or questions about this codebase, refer to this documentation first. Key files to investigate:
1. `src/utils/recurrence.ts` - Date/recurrence logic
2. `src/utils/hooks.ts` - State management
3. `src/App.tsx` - App structure and theme
