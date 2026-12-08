import type {
    CalendarTaskForm,
    CalendarTaskFormInput,
} from '@cocooning/couple-client-business-logic/agenda';
import { Drawer, DrawerContent } from '@cocooning/design-system';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { useCalendarTaskForm } from '../../hooks/use-calendar-task-form';
import { presentNewCalendarTask } from '../../presenters/calendar-task-form.presenter';
import {
    type CalendarTaskCommand,
    CalendarTaskCommandEnum,
} from '../../view-models/calendar-task-command.view-model';
import { CalendarTaskSheetView } from './calendar-task-sheet.view';

const TODAY = '2026-12-08';

type SheetState = {
    readonly initial: CalendarTaskFormInput;
    readonly isEdition: boolean;
    readonly showsPrivacy: boolean;
    readonly pending: CalendarTaskCommand | null;
    readonly isDeletionAsked: boolean;
};

function SheetHarness({
    state,
    events,
    submitted,
}: {
    readonly state: SheetState;
    readonly events: string[];
    readonly submitted: CalendarTaskForm[];
}) {
    const { form, stepInterval, nextOccurrences } = useCalendarTaskForm(
        state.initial,
        TODAY,
    );
    return (
        <Drawer open>
            <DrawerContent>
                <CalendarTaskSheetView
                    {...state}
                    isPrivate={false}
                    form={form}
                    nextOccurrences={nextOccurrences}
                    isBusy={state.pending !== null}
                    onChooseKind={
                        state.isEdition
                            ? null
                            : (kind) => events.push(`kind:${kind}`)
                    }
                    onStepInterval={stepInterval}
                    onCancel={() => events.push('cancel')}
                    onSubmit={(values) => submitted.push(values)}
                    onAskDeletion={() => events.push('askDeletion')}
                    onConfirmDeletion={() => events.push('confirmDeletion')}
                    onKeep={() => events.push('keep')}
                />
            </DrawerContent>
        </Drawer>
    );
}

function renderSheet(state: Partial<SheetState>) {
    const events: string[] = [];
    const submitted: CalendarTaskForm[] = [];
    render(
        <WithI18n>
            <SheetHarness
                state={{
                    initial: presentNewCalendarTask(TODAY),
                    isEdition: false,
                    showsPrivacy: true,
                    pending: null,
                    isDeletionAsked: false,
                    ...state,
                }}
                events={events}
                submitted={submitted}
            />
        </WithI18n>,
    );
    return { events, submitted, user: userEvent.setup() };
}

const button = (name: string) => screen.getByRole('button', { name });
const radio = (name: string) => screen.getByRole('radio', { name });

describe('Feature: the sheet of a task (R15 to R21)', () => {
    describe('Scenario: a new task', () => {
        it('is named « Nouvelle tâche », on « Tâche », and turns back into an event', async () => {
            const { events, user } = renderSheet({});

            expect(
                screen.getByRole('dialog', { name: 'Nouvelle tâche' }),
            ).toBeTruthy();
            expect(radio('Tâche').getAttribute('aria-checked')).toBe('true');
            await user.click(radio('Événement'));
            expect(events).toEqual(['kind:EVENT']);
            expect(screen.queryByText('Supprimer la tâche')).toBeNull();
        });

        it('R15, repeats every day, then every 2 days with « + », and lists the next times', async () => {
            const { user } = renderSheet({});

            expect(screen.getByText('Tous les jours')).toBeTruthy();
            expect(button('Plus souvent').hasAttribute('disabled')).toBe(true);
            await user.click(button('Moins souvent'));

            expect(screen.getByText('Tous les 2 jours')).toBeTruthy();
            expect(
                screen.getByText(
                    'Prochaines fois : jeudi 10, samedi 12, lundi 14 décembre…',
                ),
            ).toBeTruthy();
            expect(screen.getByText('Sans fin')).toBeTruthy();
        });

        it('R21, shows the hour of the reminder once it is switched on, at 20:00', async () => {
            const { user } = renderSheet({});

            expect(screen.queryByLabelText('À')).toBeNull();
            await user.click(
                screen.getByRole('switch', { name: 'Me le rappeler' }),
            );

            expect(screen.getByLabelText('À')).toHaveProperty('value', '20:00');
        });

        it('R20, offers « Rien que pour moi » only with « Moi »', async () => {
            const { user } = renderSheet({});

            expect(
                screen.queryByRole('switch', { name: 'Rien que pour moi' }),
            ).toBeNull();
            await user.click(radio('Moi'));

            expect(
                screen.getByRole('switch', { name: 'Rien que pour moi' }),
            ).toBeTruthy();
        });

        it('R15, sends the task typed, every 2 days with its reminder', async () => {
            const { submitted, user } = renderSheet({});

            await user.type(screen.getByLabelText('Titre'), 'Arroser');
            await user.click(button('Moins souvent'));
            await user.click(
                screen.getByRole('switch', { name: 'Me le rappeler' }),
            );
            await user.click(button('Ajouter'));

            expect(submitted).toEqual([
                {
                    title: 'Arroser',
                    audience: 'BOTH',
                    isPrivate: false,
                    intervalDays: 2,
                    startsOn: TODAY,
                    endsOn: null,
                    reminderAt: '20:00',
                },
            ]);
        });

        it('says a missing title under its field', async () => {
            const { submitted, user } = renderSheet({});

            await user.click(button('Ajouter'));

            expect(
                screen.getByText('Donnez un titre à la tâche.'),
            ).toBeTruthy();
            expect(submitted).toEqual([]);
        });
    });

    describe('Scenario: R19, an edited task', () => {
        it('is named « Modifier la tâche », without the kind, and asks before deleting', async () => {
            const { events, user } = renderSheet({ isEdition: true });

            expect(
                screen.getByRole('dialog', { name: 'Modifier la tâche' }),
            ).toBeTruthy();
            expect(screen.queryByRole('radio', { name: 'Tâche' })).toBeNull();
            await user.click(button('Supprimer la tâche'));
            expect(events).toEqual(['askDeletion']);
        });

        it('confirms the deletion for both, spinning while it runs', () => {
            renderSheet({
                isEdition: true,
                isDeletionAsked: true,
                pending: CalendarTaskCommandEnum.DELETE_CALENDAR_TASK,
            });

            expect(screen.getByLabelText('Suppression en cours')).toBeTruthy();
            expect(button('Garder').hasAttribute('disabled')).toBe(true);
        });
    });
});
