import { presentMonthChoices } from './month-choices.presenter';

describe('Feature: the sheet of the twelve months (decision 0084)', () => {
    it('names the months of the year, the one shown and the month of today apart', () => {
        const choices = presentMonthChoices(2027, '2027-03', '2027-01-15');

        expect(choices).toHaveLength(12);
        expect(choices[0]).toEqual({
            month: '2027-01',
            name: 'Janvier',
            isShown: false,
            isCurrent: true,
        });
        expect(choices[2]).toMatchObject({ name: 'Mars', isShown: true });
    });
});
