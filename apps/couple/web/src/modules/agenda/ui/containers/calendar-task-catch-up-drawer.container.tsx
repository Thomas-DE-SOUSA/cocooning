'use client';

import { Drawer } from '@cocooning/design-system';
import type { CalendarTaskCatchUpViewModel } from '../../view-models/agenda-task.view-model';
import { CalendarTaskCatchUpSheetView } from '../views/calendar-task-catch-up-sheet.view';

type Props = {
    readonly catchUp: CalendarTaskCatchUpViewModel | null;
    readonly isOpen: boolean;
    readonly pendingAnswer: string | null;
    readonly isBusy: boolean;
    readonly onAnswer: (doneOn: string) => void;
    readonly onClose: () => void;
};

// « Faite quand ? » keeps its task while it slides down (R18).
export function CalendarTaskCatchUpDrawerContainer({
    catchUp,
    isOpen,
    onClose,
    ...answers
}: Props) {
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {catchUp === null ? null : (
                <CalendarTaskCatchUpSheetView
                    catchUp={catchUp}
                    {...answers}
                />
            )}
        </Drawer>
    );
}
