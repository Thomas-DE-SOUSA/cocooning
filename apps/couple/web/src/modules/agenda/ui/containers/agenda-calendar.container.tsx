'use client';

import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import { useAgendaScreen } from '../../hooks/use-agenda-screen';
import { useAgendaSheet } from '../../hooks/use-agenda-sheet';
import { presentShortDay } from '../../presenters/day-label.presenter';
import type { AgendaCalendarScreen } from '../../view-models/agenda-screen.view-model';
import { NewCalendarEventButton } from '../components/new-calendar-event-button';
import { AgendaCalendarView } from '../views/agenda-calendar.view';
import { AgendaHeaderView } from '../views/agenda-header.view';
import { AgendaDayContainer } from './agenda-day.container';
import { AgendaSheetDrawerContainer } from './agenda-sheet-drawer.container';

// The page keys this container by the day and month it read: a new reading starts from its own chosen day.
export function AgendaCalendarContainer({
    viewModel,
}: {
    readonly viewModel: AgendaCalendarScreen;
}) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const screen = useAgendaScreen(viewModel);
    const drawer = useAgendaSheet(viewModel.tasks);
    // Only days the view model holds are ever chosen: the initial one and the tapped ones of the grid.
    const day = viewModel.days[screen.selectedDay];
    return (
        <>
            <AgendaHeaderView onShowToday={screen.showToday} />
            <AgendaCalendarView
                calendar={viewModel.calendar}
                selectedDay={screen.selectedDay}
                onSelectDay={screen.selectDay}
                onChangeMonth={screen.showMonth}
            />
            {day === undefined ? null : (
                <AgendaDayContainer
                    day={day}
                    tasks={viewModel.tasks}
                    today={viewModel.calendar.today}
                    onOpenEvent={drawer.openEventEdition}
                    onOpenTask={drawer.openTaskEdition}
                />
            )}
            <NewCalendarEventButton
                label={t('drawer.newEventOn', {
                    day: presentShortDay(
                        screen.selectedDay,
                        viewModel.calendar.today,
                    ),
                })}
                onClick={() => drawer.openCreation(screen.selectedDay)}
            />
            <AgendaSheetDrawerContainer
                target={drawer.target}
                isOpen={drawer.isOpen}
                opening={drawer.opening}
                labels={viewModel.labels}
                today={viewModel.calendar.today}
                onChooseKind={drawer.chooseKind}
                onClose={drawer.close}
            />
        </>
    );
}
