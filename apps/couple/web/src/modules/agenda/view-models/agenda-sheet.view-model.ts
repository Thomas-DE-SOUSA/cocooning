import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import {
    type CalendarEventDrawerTarget,
    CalendarEventDrawerModeEnum,
} from './calendar-event-drawer.view-model';

// « Événement » | « Tâche » at the top of a new sheet (decision 0075).
export const AgendaSheetKindEnum = {
    EVENT: 'EVENT',
    TASK: 'TASK',
} as const;

export type AgendaSheetKind =
    (typeof AgendaSheetKindEnum)[keyof typeof AgendaSheetKindEnum];

// What the task sheet works on: a new task from the chosen day, or a task of « À faire ».
export type CalendarTaskSheetTarget =
    | {
          readonly mode: typeof CalendarEventDrawerModeEnum.CREATE;
          readonly day: string;
      }
    | {
          readonly mode: typeof CalendarEventDrawerModeEnum.EDIT;
          readonly task: CalendarTaskResponse;
      };

export type AgendaSheetTarget =
    | {
          readonly kind: typeof AgendaSheetKindEnum.EVENT;
          readonly event: CalendarEventDrawerTarget;
      }
    | {
          readonly kind: typeof AgendaSheetKindEnum.TASK;
          readonly task: CalendarTaskSheetTarget;
      };
