import {
    isGroceryAisleFolded,
    toggleGroceryAisleFold,
} from './grocery-aisle-folding';
import {
    GroceryAisleFoldsSchema,
    NO_GROCERY_AISLE_FOLDS,
} from './grocery-aisle-folds.zod';

const TO_BUY = { aisleId: 'fresh', missingCount: 2 };
const ALL_THERE = { aisleId: 'hygiene', missingCount: 0 };

describe('Feature: folding an aisle by touching its title (R4)', () => {
    it('opens an aisle where everything is there folded, the others unfolded', () => {
        expect(isGroceryAisleFolded(ALL_THERE, NO_GROCERY_AISLE_FOLDS)).toBe(
            true,
        );
        expect(isGroceryAisleFolded(TO_BUY, NO_GROCERY_AISLE_FOLDS)).toBe(
            false,
        );
    });

    it('keeps what the partner folded or unfolded on this phone', () => {
        const folds = toggleGroceryAisleFold(
            toggleGroceryAisleFold(NO_GROCERY_AISLE_FOLDS, TO_BUY),
            ALL_THERE,
        );
        expect(folds).toEqual({ fresh: true, hygiene: false });
        expect(isGroceryAisleFolded(TO_BUY, folds)).toBe(true);
        expect(isGroceryAisleFolded(ALL_THERE, folds)).toBe(false);
    });

    it('unfolds again on a second touch', () => {
        const twice = toggleGroceryAisleFold(
            toggleGroceryAisleFold(NO_GROCERY_AISLE_FOLDS, TO_BUY),
            TO_BUY,
        );
        expect(isGroceryAisleFolded(TO_BUY, twice)).toBe(false);
    });

    it('never folds an aisle by a key of the prototype', () => {
        expect(
            isGroceryAisleFolded(
                { aisleId: 'constructor', missingCount: 1 },
                NO_GROCERY_AISLE_FOLDS,
            ),
        ).toBe(false);
    });

    it('reads back only a map of aisles to booleans', () => {
        expect(GroceryAisleFoldsSchema.safeParse({ fresh: true }).success).toBe(
            true,
        );
        expect(
            GroceryAisleFoldsSchema.safeParse({ fresh: 'yes' }).success,
        ).toBe(false);
    });
});
