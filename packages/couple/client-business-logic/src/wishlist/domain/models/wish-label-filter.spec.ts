import { A_PARTNER_WISH, A_WISH } from '../../../testing/wishlist-fixtures';
import { filterWishesByLabel } from './wish-label-filter';

const WISHES = [A_WISH, A_PARTNER_WISH];

describe('Feature: a list filtered by a wish label (R6)', () => {
    it('keeps the whole list without a label', () => {
        expect(filterWishesByLabel(WISHES, null)).toEqual(WISHES);
    });

    it('keeps only the wishes of the label, in their order', () => {
        expect(filterWishesByLabel(WISHES, A_WISH.labelId)).toEqual([A_WISH]);
    });

    it('keeps nothing for a label no wish carries', () => {
        expect(filterWishesByLabel(WISHES, 'another-label')).toEqual([]);
    });
});
