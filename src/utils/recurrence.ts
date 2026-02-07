import dayjs from 'dayjs';
import type { Chore } from '../types';

export interface ChoreInstance extends Chore {
  instanceDate?: string; // For recurring chores, the specific instance date
  isRecurring?: boolean;
}

/**
 * Generate recurring chore instances for a given time range
 * @param chore - The base chore with recurrence pattern
 * @param startDate - Start of the range to generate instances
 * @param endDate - End of the range to generate instances
 * @returns Array of chore instances
 */
export const generateRecurringInstances = (
  chore: Chore,
  startDate: string,
  endDate: string
): ChoreInstance[] => {
  if (!chore.recurrence) {
    // For non-recurring chores, only return if the chore date is within the range
    const choreDate = dayjs(chore.date);
    const start = dayjs(startDate);
    const end = dayjs(endDate);

    if (
      (choreDate.isAfter(start, 'day') || choreDate.isSame(start, 'day')) &&
      (choreDate.isBefore(end, 'day') || choreDate.isSame(end, 'day'))
    ) {
      return [{ ...chore, isRecurring: false }];
    }
    return [];
  }

  const instances: ChoreInstance[] = [];
  const { frequency, interval, daysOfWeek, endDate: recurrenceEndDate } = chore.recurrence;

  const start = dayjs(startDate);
  const end = dayjs(endDate);
  const choreDate = dayjs(chore.date);
  const recurrenceEnd = recurrenceEndDate ? dayjs(recurrenceEndDate) : null;

  let currentDate = choreDate;

  // Generate instances within the range
  while (currentDate.isBefore(end) || currentDate.isSame(end, 'day')) {
    // Check if we've passed the recurrence end date
    if (recurrenceEnd && currentDate.isAfter(recurrenceEnd)) {
      break;
    }

    // Check if current date is within or after the viewing range
    if (currentDate.isAfter(start) || currentDate.isSame(start, 'day')) {
      let shouldInclude = false;

      if (frequency === 'daily') {
        shouldInclude = true;
      } else if (frequency === 'weekly' && daysOfWeek && daysOfWeek.length > 0) {
        // Check if current date's day of week matches any selected days
        const dayOfWeek = currentDate.day();
        shouldInclude = daysOfWeek.includes(dayOfWeek);
      } else if (frequency === 'monthly') {
        shouldInclude = true;
      }

      if (shouldInclude) {
        instances.push({
          ...chore,
          date: currentDate.format('YYYY-MM-DD'),
          instanceDate: currentDate.format('YYYY-MM-DD'),
          isRecurring: true,
        });
      }
    }

    // Increment date based on frequency
    if (frequency === 'daily') {
      currentDate = currentDate.add(interval, 'day');
    } else if (frequency === 'weekly') {
      // For weekly, we need to check each day in the week
      currentDate = currentDate.add(1, 'day');

      // Skip to next interval period if we've completed a week cycle
      if (interval > 1 && currentDate.diff(choreDate, 'week') >= interval) {
        const weeksPassed = Math.floor(currentDate.diff(choreDate, 'week') / interval);
        const nextIntervalStart = choreDate.add(weeksPassed * interval, 'week');
        if (currentDate.isAfter(nextIntervalStart.add(7, 'day'))) {
          currentDate = nextIntervalStart.add(interval, 'week');
        }
      }
    } else if (frequency === 'monthly') {
      currentDate = currentDate.add(interval, 'month');
    }

    // Safety check to prevent infinite loops
    if (instances.length > 1000) {
      break;
    }
  }

  return instances;
};

/**
 * Get all chore instances (including recurring) for a specific date range
 * @param chores - Array of chores
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Array of chore instances
 */
export const getChoresInRange = (
  chores: Chore[],
  startDate: string,
  endDate: string
): ChoreInstance[] => {
  const allInstances: ChoreInstance[] = [];

  chores.forEach((chore) => {
    const instances = generateRecurringInstances(chore, startDate, endDate);
    allInstances.push(...instances);
  });

  return allInstances;
};

/**
 * Get chores for a specific date
 * @param chores - Array of chores
 * @param date - Date to filter by
 * @returns Array of chore instances for that date
 */
export const getChoresForDate = (chores: Chore[], date: string): ChoreInstance[] => {
  return getChoresInRange(chores, date, date);
};
