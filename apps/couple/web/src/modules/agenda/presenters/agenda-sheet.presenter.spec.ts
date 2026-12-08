import { A_CALENDAR_TASK } from '@cocooning/couple-client-business-logic/testing';
import type { AgendaSheetTarget } from '../view-models/agenda-sheet.view-model';
import {
    creationDayOf,
    presentSheetCreation,
    switchSheetKind,
} from './agenda-sheet.presenter';

const AN_EDITED_TASK: AgendaSheetTarget = {
    kind: 'TASK',
    task: { mode: 'EDIT', task: A_CALENDAR_TASK },
};

describe('Feature: « Événement » | « Tâche » of a new sheet', () => {
    it('opens a new event on the chosen day', () => {
        expect(presentSheetCreation('EVENT', '2026-12-08')).toEqual({
            kind: 'EVENT',
            event: { mode: 'CREATE', day: '2026-12-08' },
        });
    });

    it('turns a new event into a new task on the same day', () => {
        const event = presentSheetCreation('EVENT', '2026-12-08');

        expect(switchSheetKind(event, 'TASK')).toEqual({
            kind: 'TASK',
            task: { mode: 'CREATE', day: '2026-12-08' },
        });
        expect(creationDayOf(event)).toBe('2026-12-08');
    });

    it('keeps an edited task as it is', () => {
        expect(switchSheetKind(AN_EDITED_TASK, 'EVENT')).toBe(AN_EDITED_TASK);
        expect(creationDayOf(AN_EDITED_TASK)).toBeNull();
    });
});
