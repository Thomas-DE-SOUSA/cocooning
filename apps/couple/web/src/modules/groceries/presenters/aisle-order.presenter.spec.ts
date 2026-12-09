import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { aisleDropIndex } from './aisle-drop-index.presenter';
import { orderGroceryAisles } from './aisle-order.presenter';
import { resolveGroceryFailureFollowUp } from './grocery-failure.presenter';

const entry = (aisleId: string) => ({
    aisleId,
    name: aisleId,
    productCount: 0,
    products: [],
});

// Rows of 50 px: middles at 25, 75, 125, 175.
const MIDDLES = [25, 75, 125, 175];

describe('Feature: dragging an aisle in the order of the shop (R8)', () => {
    it('drops it before the first row whose middle is below the finger', () => {
        expect(aisleDropIndex(MIDDLES, 0, 100)).toBe(1);
        expect(aisleDropIndex(MIDDLES, 3, 10)).toBe(0);
        expect(aisleDropIndex(MIDDLES, 1, 400)).toBe(3);
    });

    it('leaves it in place while the finger stays on its own row', () => {
        expect(aisleDropIndex(MIDDLES, 2, 120)).toBe(2);
    });

    it('shows the aisles in the order just dropped, a new aisle last', () => {
        const shown = orderGroceryAisles(
            [entry('a'), entry('b'), entry('c'), entry('new')],
            ['c', 'a', 'b'],
        ).map(({ aisleId }) => aisleId);

        expect(shown).toEqual(['c', 'a', 'b', 'new']);
    });

    it('keeps the order of the API when no drop is pending', () => {
        const aisles = [entry('a'), entry('b')];
        expect(orderGroceryAisles(aisles, null)).toBe(aisles);
    });
});

describe('Feature: what follows a refused command', () => {
    it.each([
        [ApiErrorCodeEnum.UNAUTHORIZED, 'SIGN_IN'],
        [ApiErrorCodeEnum.NOT_FOUND, 'REFRESH'],
        [ApiErrorCodeEnum.CONFLICT, 'REFRESH'],
        [ApiErrorCodeEnum.NETWORK_ERROR, 'NONE'],
    ])('after %s, %s', (code, followUp) => {
        expect(
            resolveGroceryFailureFollowUp({
                code,
                message: 'Refused',
                backendCode: null,
            }),
        ).toBe(followUp);
    });
});
