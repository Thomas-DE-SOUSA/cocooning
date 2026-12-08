import type {
    AgendaDayTasks,
    AgendaTaskItem,
} from '../../../view-models/agenda-task.view-model';

let nextId = 0;

// A row of « À faire » on Tuesday 8 December, open, every 2 days and reminded at 20:00, with only what a scenario needs.
export const aTaskItem = (
    overrides: Partial<AgendaTaskItem>,
): AgendaTaskItem => ({
    calendarTaskId: `task-${++nextId}`,
    title: 'Arroser les plantes',
    audience: 'BOTH',
    isPrivate: false,
    intervalDays: 2,
    reminderAt: '20:00',
    scheduledOn: '2026-12-08',
    late: null,
    completion: null,
    pill: 'BOTH',
    isCheckable: true,
    ...overrides,
});

export const dayTasksOf = (
    items: readonly AgendaTaskItem[],
): AgendaDayTasks => ({
    items,
    doneCount: items.filter((item) => item.completion !== null).length,
    totalCount: items.length,
});
