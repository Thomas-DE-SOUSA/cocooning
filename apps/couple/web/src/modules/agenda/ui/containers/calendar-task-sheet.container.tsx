'use client';

import { toCalendarTaskFormInput } from '@cocooning/couple-client-business-logic/agenda';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { calendarTaskCommandGateway } from '../../gateways';
import { useCalendarTaskForm } from '../../hooks/use-calendar-task-form';
import { useCalendarTaskSheet } from '../../hooks/use-calendar-task-sheet';
import { presentNewCalendarTask } from '../../presenters/calendar-task-form.presenter';
import type {
    AgendaSheetKind,
    CalendarTaskSheetTarget,
} from '../../view-models/agenda-sheet.view-model';
import { CalendarEventDrawerModeEnum } from '../../view-models/calendar-event-drawer.view-model';
import { CalendarTaskSheetView } from '../views/calendar-task-sheet.view';

type Props = {
    readonly target: CalendarTaskSheetTarget;
    readonly today: string;
    readonly onChooseKind: ((kind: AgendaSheetKind) => void) | null;
    readonly onClose: () => void;
};

const initialFormOf = (target: CalendarTaskSheetTarget) =>
    target.mode === CalendarEventDrawerModeEnum.CREATE
        ? presentNewCalendarTask(target.day)
        : toCalendarTaskFormInput(target.task);

// R15, R19, R20: « Rien que pour moi » shows at creation and to the author of an edited task only.
export function CalendarTaskSheetContainer({
    target,
    today,
    onChooseKind,
    onClose,
}: Props) {
    const { form, stepInterval, nextOccurrences } = useCalendarTaskForm(
        initialFormOf(target),
        today,
    );
    const sheet = useCalendarTaskSheet({
        gateway: calendarTaskCommandGateway,
        target,
        onClose,
    });
    const task =
        target.mode === CalendarEventDrawerModeEnum.EDIT ? target.task : null;
    return (
        <CalendarTaskSheetView
            isEdition={task !== null}
            isPrivate={task?.visibility === CalendarEventVisibilityEnum.PRIVATE}
            form={form}
            showsPrivacy={task === null || task.isOwner}
            nextOccurrences={nextOccurrences}
            pending={sheet.pending}
            isBusy={sheet.isBusy}
            isDeletionAsked={sheet.isDeletionAsked}
            onChooseKind={onChooseKind}
            onStepInterval={stepInterval}
            onCancel={onClose}
            onSubmit={sheet.submit}
            onAskDeletion={sheet.askDeletion}
            onConfirmDeletion={sheet.deleteCalendarTask}
            onKeep={sheet.keepCalendarTask}
        />
    );
}
