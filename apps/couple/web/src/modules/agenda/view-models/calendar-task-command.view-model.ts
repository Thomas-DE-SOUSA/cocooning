// What the task rows and the task sheet send (R15 to R19).
export const CalendarTaskCommandEnum = {
    CREATE_CALENDAR_TASK: 'CREATE_CALENDAR_TASK',
    SAVE_CALENDAR_TASK: 'SAVE_CALENDAR_TASK',
    DELETE_CALENDAR_TASK: 'DELETE_CALENDAR_TASK',
    CHECK_CALENDAR_TASK: 'CHECK_CALENDAR_TASK',
    UNCHECK_CALENDAR_TASK: 'UNCHECK_CALENDAR_TASK',
} as const;

export type CalendarTaskCommand =
    (typeof CalendarTaskCommandEnum)[keyof typeof CalendarTaskCommandEnum];

// What touching the box of a row does: uncheck it, check it for today, or ask « faite quand ? » for an earlier day (R18).
export const CalendarTaskToggleEnum = {
    UNCHECK: 'UNCHECK',
    CHECK: 'CHECK',
    ASK_WHEN: 'ASK_WHEN',
} as const;

export type CalendarTaskToggle =
    (typeof CalendarTaskToggleEnum)[keyof typeof CalendarTaskToggleEnum];
