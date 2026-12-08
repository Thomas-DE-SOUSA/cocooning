import type {
    CalendarTaskForm,
    CheckCalendarTaskCommand,
} from '@cocooning/couple-client-business-logic/agenda';

export type CalendarTaskCommandCall =
    | {
          readonly operation: 'createCalendarTask';
          readonly form: CalendarTaskForm;
      }
    | {
          readonly operation: 'editCalendarTask';
          readonly calendarTaskId: string;
          readonly form: CalendarTaskForm;
          readonly isOwner: boolean;
      }
    | {
          readonly operation: 'deleteCalendarTask';
          readonly calendarTaskId: string;
      }
    | {
          readonly operation: 'checkCalendarTask';
          readonly command: CheckCalendarTaskCommand;
      }
    | {
          readonly operation: 'uncheckCalendarTask';
          readonly calendarTaskId: string;
          readonly scheduledOn: string;
      };
