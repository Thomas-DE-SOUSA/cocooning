// Shared by the domain, the contract and the event form (contracts.md rule 11, decision 0046).
export const CALENDAR_EVENT_TITLE_MAX_LENGTH = 120;
export const CALENDAR_EVENT_DESCRIPTION_MAX_LENGTH = 2000;
// The widest day range one list request reads: two months of the grid.
export const CALENDAR_EVENT_RANGE_MAX_DAYS = 62;

// R12 of agenda: the name of a label, and the live labels of one couple (decision 0056).
export const CALENDAR_LABEL_NAME_MAX_LENGTH = 30;
export const CALENDAR_LABEL_MAX_COUNT = 20;

// R15 of agenda: a task falls every 1 to 365 days (decision 0075); its title has the bounds of an event's (decision 0076).
export const CALENDAR_TASK_INTERVAL_MIN_DAYS = 1;
export const CALENDAR_TASK_INTERVAL_MAX_DAYS = 365;
// The completions a task is read with: those of the last 60 days, enough for « À faire » and the month on screen.
export const CALENDAR_TASK_COMPLETION_WINDOW_DAYS = 60;
