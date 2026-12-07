import { OutingStatusEnum } from './outing-status.enum';

describe('Feature: the status of a date', () => {
    describe('Scenario: listing the values', () => {
        it('has planned and done, each value equal to its key', () => {
            expect(OutingStatusEnum).toEqual({
                PLANNED: 'PLANNED',
                DONE: 'DONE',
            });
        });
    });
});
