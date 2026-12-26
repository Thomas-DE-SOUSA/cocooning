'use client';

import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import { useAgendaMonthNavigation } from '../../hooks/use-agenda-month-navigation';
import { useAgendaSheet } from '../../hooks/use-agenda-sheet';
import { useElementHeight } from '../../hooks/use-element-height';
import { presentShortDay } from '../../presenters/day-label.presenter';
import type { AgendaCalendarScreen } from '../../view-models/agenda-screen.view-model';
import { AgendaDaySummaryView } from '../views/agenda-day-summary.view';
import { AgendaMonthStripView } from '../views/agenda-month-strip.view';
import { AgendaDayDrawerContainer } from './agenda-day-drawer.container';
import { AgendaMonthHeaderContainer } from './agenda-month-header.container';
import { AgendaSheetDrawerContainer } from './agenda-sheet-drawer.container';

// Decision 0084: the month fills the screen and changes by a swipe; the chosen day sums up at the bottom and opens its
// sheet. The page keys this container by the month it read: reading the same month again keeps the day and its sheet.
export function AgendaCalendarContainer({
    viewModel,
}: {
    readonly viewModel: AgendaCalendarScreen;
}) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const screen = useAgendaMonthNavigation(viewModel);
    const drawer = useAgendaSheet(viewModel.tasks);
    const grid = useElementHeight();
    const { calendar } = viewModel;
    const day = viewModel.days[screen.selectedDay];
    const addEvent = () => drawer.openCreation(screen.selectedDay);
    return (
        <>
            <AgendaMonthHeaderContainer
                shownMonth={screen.shownMonth}
                today={calendar.today}
                firstYear={calendar.firstYear}
                lastYear={calendar.lastYear}
                onShowToday={screen.showToday}
                onPickMonth={(month) => screen.goTo(month, null)}
            />
            <AgendaMonthStripView
                months={calendar.months}
                selectedDay={screen.selectedDay}
                gridRef={grid.ref}
                gridHeight={grid.height}
                offset={screen.swipe.offset}
                step={screen.swipe.step}
                isDragging={screen.swipe.isDragging}
                isNavigating={screen.isNavigating}
                handlers={screen.swipe.handlers}
                onPickDay={screen.pickDay}
            />
            {day === undefined ? null : (
                <>
                    <AgendaDaySummaryView
                        day={day}
                        addLabel={t('drawer.newEventOn', {
                            day: presentShortDay(
                                screen.selectedDay,
                                calendar.today,
                            ),
                        })}
                        onOpen={screen.openChosenDay}
                        onAdd={addEvent}
                    />
                    <AgendaDayDrawerContainer
                        day={day}
                        tasks={viewModel.tasks}
                        today={calendar.today}
                        isOpen={screen.isDayOpen}
                        onAdd={addEvent}
                        onClose={screen.closeDay}
                        onOpenEvent={drawer.openEventEdition}
                        onOpenTask={drawer.openTaskEdition}
                    />
                </>
            )}
            <AgendaSheetDrawerContainer
                target={drawer.target}
                isOpen={drawer.isOpen}
                opening={drawer.opening}
                labels={viewModel.labels}
                today={calendar.today}
                onChooseKind={drawer.chooseKind}
                onClose={drawer.close}
            />
        </>
    );
}
