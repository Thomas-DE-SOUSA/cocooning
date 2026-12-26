'use client';

import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import { Drawer } from '@cocooning/design-system';
import type {
    AgendaDayItem,
    AgendaDayViewModel,
} from '../../view-models/agenda-screen.view-model';
import { AgendaDaySheetView } from '../views/agenda-day-sheet.view';
import { AgendaDayContainer } from './agenda-day.container';

type Props = {
    readonly day: AgendaDayViewModel;
    readonly tasks: readonly CalendarTaskResponse[];
    readonly today: string;
    readonly isOpen: boolean;
    readonly onAdd: () => void;
    readonly onClose: () => void;
    readonly onOpenEvent: (item: AgendaDayItem) => void;
    readonly onOpenTask: (calendarTaskId: string) => void;
};

// The sheet of the chosen day (decision 0084): an event or a task opens its own sheet over it, and an event swiped to
// the left is deleted there, never on the grid (decision 0049).
export function AgendaDayDrawerContainer({
    day,
    tasks,
    today,
    isOpen,
    onAdd,
    onClose,
    onOpenEvent,
    onOpenTask,
}: Props) {
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <AgendaDaySheetView
                day={day}
                onAdd={onAdd}
            >
                <AgendaDayContainer
                    day={day}
                    tasks={tasks}
                    today={today}
                    onOpenEvent={onOpenEvent}
                    onOpenTask={onOpenTask}
                />
            </AgendaDaySheetView>
        </Drawer>
    );
}
