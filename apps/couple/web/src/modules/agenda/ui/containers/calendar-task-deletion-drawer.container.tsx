'use client';

import { Drawer } from '@cocooning/design-system';
import type { AgendaTaskItem } from '../../view-models/agenda-task.view-model';
import { CalendarTaskDeletionSheetView } from '../views/calendar-task-deletion-sheet.view';

type Props = {
    readonly task: AgendaTaskItem | null;
    readonly isOpen: boolean;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly onConfirm: () => void;
    readonly onClose: () => void;
};

// The deletion asked by a long press keeps its task while it slides down (R19).
export function CalendarTaskDeletionDrawerContainer({
    task,
    isOpen,
    onClose,
    ...command
}: Props) {
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {task === null ? null : (
                <CalendarTaskDeletionSheetView
                    title={task.title}
                    isPrivate={task.isPrivate}
                    onKeep={onClose}
                    {...command}
                />
            )}
        </Drawer>
    );
}
