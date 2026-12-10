import { NotificationCategoryEnum } from './notification-category.enum';

describe('Feature: the categories of notification (R12, R18 of messaging)', () => {
    describe('Scenario: listing the categories', () => {
        it('has the messages, the agenda, the wishlist, the dates, the groceries and the notes, in the order of « Nous », each value equal to its key', () => {
            expect(Object.entries(NotificationCategoryEnum)).toEqual([
                ['MESSAGES', 'MESSAGES'],
                ['AGENDA', 'AGENDA'],
                ['WISHLIST', 'WISHLIST'],
                ['OUTINGS', 'OUTINGS'],
                ['GROCERIES', 'GROCERIES'],
                ['NOTES', 'NOTES'],
            ]);
        });
    });
});
