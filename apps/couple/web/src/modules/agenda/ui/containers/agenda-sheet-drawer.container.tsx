'use client';

import { Drawer, DrawerContent } from '@cocooning/design-system';
import { creationDayOf } from '../../presenters/agenda-sheet.presenter';
import {
    type AgendaSheetKind,
    AgendaSheetKindEnum,
    type AgendaSheetTarget,
} from '../../view-models/agenda-sheet.view-model';
import type { CalendarLabelItem } from '../../view-models/calendar-label.view-model';
import { CalendarEventSheetContainer } from './calendar-event-sheet.container';
import { CalendarTaskSheetContainer } from './calendar-task-sheet.container';

type Props = {
    readonly target: AgendaSheetTarget | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly labels: readonly CalendarLabelItem[];
    readonly today: string;
    readonly onChooseKind: (kind: AgendaSheetKind) => void;
    readonly onClose: () => void;
};

// The sheet keeps its target while it slides down; keyed by the opening, a new opening starts from a fresh form. A new
// sheet offers « Événement » | « Tâche », an edited one stays what it is. One content for both forms: switching from
// one to the other swaps what the sheet holds, without sliding it down and up again.
export function AgendaSheetDrawerContainer({
    target,
    isOpen,
    opening,
    labels,
    today,
    onChooseKind,
    onClose,
}: Props) {
    const chooseKind =
        target !== null && creationDayOf(target) !== null ? onChooseKind : null;
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DrawerContent>
                {target?.kind === AgendaSheetKindEnum.EVENT ? (
                    <CalendarEventSheetContainer
                        key={opening}
                        target={target.event}
                        labels={labels}
                        onChooseKind={chooseKind}
                        onClose={onClose}
                    />
                ) : null}
                {target?.kind === AgendaSheetKindEnum.TASK ? (
                    <CalendarTaskSheetContainer
                        key={opening}
                        target={target.task}
                        today={today}
                        onChooseKind={chooseKind}
                        onClose={onClose}
                    />
                ) : null}
            </DrawerContent>
        </Drawer>
    );
}
