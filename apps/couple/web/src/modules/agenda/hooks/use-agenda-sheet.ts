import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import { useCallback, useState } from 'react';
import {
    presentSheetCreation,
    switchSheetKind,
} from '../presenters/agenda-sheet.presenter';
import type { AgendaDayItem } from '../view-models/agenda-screen.view-model';
import {
    type AgendaSheetKind,
    AgendaSheetKindEnum,
    type AgendaSheetTarget,
} from '../view-models/agenda-sheet.view-model';
import { CalendarEventDrawerModeEnum } from '../view-models/calendar-event-drawer.view-model';

const { EDIT } = CalendarEventDrawerModeEnum;

// The target stays while the sheet slides down; each opening starts a new form (the container keys it by `opening`).
// « + » opens a new event, which « Tâche » turns into a new task on the same day.
export function useAgendaSheet(tasks: readonly CalendarTaskResponse[]) {
    const [target, setTarget] = useState<AgendaSheetTarget | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const open = useCallback((next: AgendaSheetTarget) => {
        setTarget(next);
        setIsOpen(true);
        setOpening((count) => count + 1);
    }, []);
    const openTaskEdition = (calendarTaskId: string) => {
        const task = tasks.find(
            (read) => read.calendarTaskId === calendarTaskId,
        );
        if (task === undefined) throw new Error('Calendar task not read');
        open({ kind: AgendaSheetKindEnum.TASK, task: { mode: EDIT, task } });
    };
    return {
        target,
        isOpen,
        opening,
        openCreation: (day: string) =>
            open(presentSheetCreation(AgendaSheetKindEnum.EVENT, day)),
        openEventEdition: (item: AgendaDayItem) =>
            open({
                kind: AgendaSheetKindEnum.EVENT,
                event: { mode: EDIT, item },
            }),
        openTaskEdition,
        chooseKind: useCallback(
            (kind: AgendaSheetKind) =>
                setTarget((current) =>
                    current === null ? null : switchSheetKind(current, kind),
                ),
            [],
        ),
        close: useCallback(() => setIsOpen(false), []),
    };
}
