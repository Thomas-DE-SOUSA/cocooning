import '@/testing/pointer-event-stub';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import {
    LONG_PRESS_MS,
    useLongPress,
} from '@/shared/application/long-press/use-long-press';
import { WithI18n } from '@/testing/with-i18n';
import type { AgendaTaskItem } from '../../view-models/agenda-task.view-model';
import { AgendaDayTasksView } from './agenda-day-tasks.view';
import { aTaskItem, dayTasksOf } from './__tests__/task-items';

const PLANTS = aTaskItem({ calendarTaskId: 'task-plants' });
const MEDICINE = aTaskItem({
    calendarTaskId: 'task-medicine',
    title: 'Médicament du chat',
    intervalDays: 1,
    reminderAt: null,
    pill: 'ME',
    audience: 'ME',
    completion: { doneOn: '2026-12-08', doneBy: 'YOU', doneAt: '8:12' },
});

type HarnessProps = {
    readonly items: readonly AgendaTaskItem[];
    readonly isBusy: boolean;
    readonly toggled: string[];
};

function Harness({ items, isBusy, toggled }: HarnessProps) {
    const bind = useLongPress((calendarTaskId) =>
        toggled.push(`hold:${calendarTaskId}`),
    );
    return (
        <AgendaDayTasksView
            tasks={dayTasksOf(items)}
            isBusy={isBusy}
            onToggleTask={(item) => toggled.push(item.calendarTaskId)}
            onOpenTask={(item) => toggled.push(`open:${item.calendarTaskId}`)}
            pressHandlersOf={(item) => bind(item.calendarTaskId)}
        />
    );
}

function renderTasks(items: readonly AgendaTaskItem[], isBusy = false) {
    const toggled: string[] = [];
    render(
        <WithI18n>
            <Harness
                items={items}
                isBusy={isBusy}
                toggled={toggled}
            />
        </WithI18n>,
    );
    return { toggled };
}

const holdDown = (element: HTMLElement) => {
    fireEvent.pointerDown(element, { button: 0, clientX: 10, clientY: 10 });
    act(() => jest.advanceTimersByTime(LONG_PRESS_MS));
    fireEvent.pointerUp(element);
    fireEvent.click(element);
};

const rowOf = (title: string) => within(screen.getByText(title).closest('li')!);
const boxOf = (title: string) =>
    screen.getByRole('checkbox', { name: `« ${title} » faite` });

describe('Feature: « À faire » of the chosen day (R16 to R18)', () => {
    it('R16, counts the tasks done of the day, « 1 sur 2 »', () => {
        renderTasks([PLANTS, MEDICINE]);

        expect(screen.getByRole('heading', { name: 'À faire' })).toBeTruthy();
        expect(screen.getByText('1 sur 2')).toBeTruthy();
    });

    it('shows nothing on a day without a task', () => {
        renderTasks([]);

        expect(screen.queryByText('À faire')).toBeNull();
    });

    it('R11, R15, says who does an open task, how often and its reminder', () => {
        renderTasks([PLANTS]);

        const plants = rowOf('Arroser les plantes');
        expect(plants.getByText('Nous deux').getAttribute('data-pill')).toBe(
            'BOTH',
        );
        expect(plants.getByText('Tous les 2 jours · 20:00')).toBeTruthy();
        expect(boxOf('Arroser les plantes').getAttribute('aria-checked')).toBe(
            'false',
        );
    });

    it('R17, ticks a task done by the other, struck through, with who and when', () => {
        renderTasks([MEDICINE]);

        const medicine = rowOf('Médicament du chat');
        expect(medicine.getByText('Fait par toi à 8:12')).toBeTruthy();
        expect(medicine.getByText('Moi').getAttribute('data-pill')).toBe('ME');
        expect(
            screen.getByText('Médicament du chat').closest('p')!.className,
        ).toContain('line-through');
        expect(boxOf('Médicament du chat').getAttribute('aria-checked')).toBe(
            'true',
        );
    });

    it('R17, says « Fait par moi » for my own check', () => {
        renderTasks([
            {
                ...MEDICINE,
                completion: { ...MEDICINE.completion!, doneBy: 'ME' },
            },
        ]);

        expect(screen.getByText('Fait par moi à 8:12')).toBeTruthy();
    });

    it.each([
        [{ isYesterday: true, weekday: 'lundi' }, 'Prévue hier'],
        [{ isYesterday: false, weekday: 'lundi' }, 'Prévue lundi'],
    ])('R18, marks a late task, %o', (late, text) => {
        renderTasks([aTaskItem({ late, scheduledOn: '2026-12-07' })]);

        expect(screen.getByText(text).className).toContain('text-primary');
    });

    it('touches the box of a task', () => {
        const { toggled } = renderTasks([PLANTS]);
        fireEvent.click(boxOf('Arroser les plantes'));
        expect(toggled).toEqual(['task-plants']);
    });

    it('R19, opens the task whose text is touched', () => {
        const { toggled } = renderTasks([PLANTS]);
        fireEvent.click(
            screen.getByRole('button', { name: 'Arroser les plantes' }),
        );
        expect(toggled).toEqual(['open:task-plants']);
    });

    describe('R19, a long press on a task (decision 0062)', () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        it('asks to delete the task held down by its text, without opening it', () => {
            const { toggled } = renderTasks([PLANTS, MEDICINE]);

            holdDown(
                screen.getByRole('button', { name: 'Arroser les plantes' }),
            );

            expect(toggled).toEqual(['hold:task-plants']);
        });

        it('asks to delete the task held down by its box, without checking it', () => {
            const { toggled } = renderTasks([PLANTS, MEDICINE]);

            holdDown(boxOf('Médicament du chat'));

            expect(toggled).toEqual(['hold:task-medicine']);
        });

        it('keeps the 44 px target of the box', () => {
            renderTasks([PLANTS]);

            expect(boxOf('Arroser les plantes').className).toContain('size-11');
        });
    });

    it('keeps the box of an occurrence to come untouchable', () => {
        renderTasks([aTaskItem({ isCheckable: false })]);
        expect(boxOf('Arroser les plantes')).toHaveProperty('disabled', true);
    });
});
