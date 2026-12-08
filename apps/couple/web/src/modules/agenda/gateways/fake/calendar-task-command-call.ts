import type { CheckCalendarTaskCommand } from '@cocooning/couple-client-business-logic/agenda';

export type CalendarTaskCommandCall =
    | {
          readonly operation: 'checkCalendarTask';
          readonly command: CheckCalendarTaskCommand;
      }
    | {
          readonly operation: 'uncheckCalendarTask';
          readonly calendarTaskId: string;
          readonly scheduledOn: string;
      };
