'use client';

import type { CalendarTaskForm } from '@cocooning/couple-client-business-logic/agenda';
import { DrawerContent } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import {
    type AgendaSheetKind,
    AgendaSheetKindEnum,
} from '../../view-models/agenda-sheet.view-model';
import {
    type CalendarTaskCommand,
    CalendarTaskCommandEnum,
} from '../../view-models/calendar-task-command.view-model';
import type { CalendarTaskFormApi } from '../../view-models/calendar-task-form.view-model';
import { SheetDeletion } from '../components/sheet-deletion';
import { SheetKindSwitch } from '../components/sheet-kind-switch';
import { SheetTopBar } from '../components/sheet-top-bar';
import { CalendarTaskFormView } from './calendar-task-form.view';

type Props = {
    readonly isEdition: boolean;
    readonly isPrivate: boolean;
    readonly form: CalendarTaskFormApi;
    readonly showsPrivacy: boolean;
    readonly nextOccurrences: string | null;
    readonly pending: CalendarTaskCommand | null;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onChooseKind: ((kind: AgendaSheetKind) => void) | null;
    readonly onStepInterval: (step: number) => void;
    readonly onCancel: () => void;
    readonly onSubmit: (form: CalendarTaskForm) => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

const FORM_ID = 'calendar-task-form';

const LABEL_KEYS = {
    create: {
        title: 'sheet.createTitle',
        submit: 'sheet.create',
        pending: 'sheet.creating',
    },
    edit: {
        title: 'sheet.editTitle',
        submit: 'sheet.save',
        pending: 'sheet.saving',
    },
} as const;

// The bottom sheet of a task: cancel, title and submit on top, « Événement » | « Tâche » on a new one, the form, then the
// deletion of an edited task (R19).
export function CalendarTaskSheetView(props: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const keys = LABEL_KEYS[props.isEdition ? 'edit' : 'create'];
    const isDeleting =
        props.pending === CalendarTaskCommandEnum.DELETE_CALENDAR_TASK;
    return (
        <DrawerContent>
            <SheetTopBar
                formId={FORM_ID}
                title={t(keys.title)}
                description={t('sheet.description')}
                cancelLabel={t('sheet.cancel')}
                submitLabel={t(keys.submit)}
                pendingLabel={t(keys.pending)}
                isSubmitting={props.pending !== null && !isDeleting}
                isBusy={props.isBusy}
                onCancel={props.onCancel}
            />
            <div className="flex flex-col gap-6 overflow-y-auto px-5 pt-2 pb-6">
                {props.onChooseKind === null ? null : (
                    <SheetKindSwitch
                        kind={AgendaSheetKindEnum.TASK}
                        onChoose={props.onChooseKind}
                    />
                )}
                <CalendarTaskFormView
                    formId={FORM_ID}
                    form={props.form}
                    showsPrivacy={props.showsPrivacy}
                    nextOccurrences={props.nextOccurrences}
                    onStepInterval={props.onStepInterval}
                    onSubmit={props.onSubmit}
                />
                {props.isEdition ? (
                    <SheetDeletion
                        labels={{
                            ask: t('sheet.delete'),
                            confirm: t(
                                props.isPrivate
                                    ? 'sheet.confirmDeletePrivate'
                                    : 'sheet.confirmDelete',
                            ),
                            deleting: t('sheet.deleting'),
                            keep: t('sheet.keep'),
                        }}
                        isPending={isDeleting}
                        isBusy={props.isBusy}
                        isDeletionAsked={props.isDeletionAsked}
                        onAskDeletion={props.onAskDeletion}
                        onConfirmDeletion={props.onConfirmDeletion}
                        onKeep={props.onKeep}
                    />
                ) : null}
            </div>
        </DrawerContent>
    );
}
