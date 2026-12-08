import { Drawer } from '@cocooning/design-system';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import type { CalendarTaskCatchUpViewModel } from '../../view-models/agenda-task.view-model';
import { CalendarTaskCatchUpSheetView } from './calendar-task-catch-up-sheet.view';

const YESTERDAY_MEDICINE: CalendarTaskCatchUpViewModel = {
    calendarTaskId: 'task-medicine',
    title: 'Médicament du chat',
    scheduledOn: '2026-12-07',
    today: '2026-12-08',
    isYesterday: true,
    lateDay: 'lundi',
    scheduledDay: 'lundi 7',
    nextDayAfterToday: 'vendredi 11',
};

function renderSheet(
    catchUp: CalendarTaskCatchUpViewModel,
    pendingAnswer: string | null = null,
) {
    const answers: string[] = [];
    render(
        <WithI18n>
            <Drawer open>
                <CalendarTaskCatchUpSheetView
                    catchUp={catchUp}
                    pendingAnswer={pendingAnswer}
                    isBusy={pendingAnswer !== null}
                    onAnswer={(doneOn) => answers.push(doneOn)}
                />
            </Drawer>
        </WithI18n>,
    );
    return { answers };
}

describe('Feature: « faite quand ? » of a late task (R18)', () => {
    it('asks when it was done and says where today moves the next one', () => {
        renderSheet(YESTERDAY_MEDICINE);

        expect(
            screen.getByRole('heading', {
                name: 'Médicament du chat, faite quand ?',
            }),
        ).toBeTruthy();
        expect(screen.getByText('Elle était prévue hier.')).toBeTruthy();
        expect(
            screen.getByText(
                "Aujourd'hui décale les suivantes : la prochaine passe au vendredi 11.",
            ),
        ).toBeTruthy();
    });

    it('answers the day it fell, or today', () => {
        const { answers } = renderSheet(YESTERDAY_MEDICINE);

        fireEvent.click(screen.getByRole('button', { name: 'Hier, lundi 7' }));
        fireEvent.click(screen.getByRole('button', { name: "Aujourd'hui" }));

        expect(answers).toEqual(['2026-12-07', '2026-12-08']);
    });

    it('names an older day by its weekday, and keeps silent when nothing moves', () => {
        renderSheet({
            ...YESTERDAY_MEDICINE,
            isYesterday: false,
            nextDayAfterToday: null,
        });

        expect(screen.getByText('Elle était prévue lundi.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Le lundi 7' })).toBeTruthy();
        expect(screen.queryByText(/décale les suivantes/)).toBeNull();
    });

    it('spins on the answer sent, every button waiting', () => {
        renderSheet(YESTERDAY_MEDICINE, '2026-12-08');

        expect(
            screen.getByRole('button', { name: 'Enregistrement en cours' }),
        ).toHaveProperty('disabled', true);
        expect(
            screen.getByRole('button', { name: 'Hier, lundi 7' }),
        ).toHaveProperty('disabled', true);
    });
});
