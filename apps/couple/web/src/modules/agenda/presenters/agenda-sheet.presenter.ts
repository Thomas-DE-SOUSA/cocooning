import {
    type AgendaSheetKind,
    AgendaSheetKindEnum,
    type AgendaSheetTarget,
} from '../view-models/agenda-sheet.view-model';
import { CalendarEventDrawerModeEnum } from '../view-models/calendar-event-drawer.view-model';

const { CREATE } = CalendarEventDrawerModeEnum;

export const presentSheetCreation = (
    kind: AgendaSheetKind,
    day: string,
): AgendaSheetTarget =>
    kind === AgendaSheetKindEnum.EVENT
        ? { kind, event: { mode: CREATE, day } }
        : { kind, task: { mode: CREATE, day } };

// The day of a new event or task, null for an edition, which never changes kind.
export const creationDayOf = (target: AgendaSheetTarget): string | null => {
    const sheet =
        target.kind === AgendaSheetKindEnum.EVENT ? target.event : target.task;
    return sheet.mode === CREATE ? sheet.day : null;
};

// « Événement » | « Tâche »: a new sheet changes kind on the same day; an edited one stays as it is.
export const switchSheetKind = (
    target: AgendaSheetTarget,
    kind: AgendaSheetKind,
): AgendaSheetTarget => {
    const day = creationDayOf(target);
    return day === null ? target : presentSheetCreation(kind, day);
};
