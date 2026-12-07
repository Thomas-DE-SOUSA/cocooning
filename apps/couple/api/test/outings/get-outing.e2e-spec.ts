import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    UNKNOWN_ID,
    daMimmo,
    outingOf,
    refusal,
} from './outings-test-data';

const NOT_FOUND = refusal(
    404,
    OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
    'Outing not found',
);

describe('Feature: a partner reads one date (R1)', () => {
    const outings = new OutingsTestApp();
    let restaurant: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        restaurant =
            (await outings.starterLabelIds(PARTNER_A))['Restaurant'] ?? '';
    });

    it('answers 200 with a shared date to both partners', async () => {
        const outingId = await outings.createdId(
            PARTNER_A,
            daMimmo(restaurant),
        );
        const response = await outings.get(PARTNER_B, outingId);
        expect(response).toEqual({
            status: 200,
            body: {
                outingId,
                ownerId: PARTNER_A,
                isOwner: false,
                ...daMimmo(restaurant),
                area: { kind: 'PARIS_DISTRICT', district: 10 },
                photoId: null,
                visibility: 'SHARED',
                status: 'PLANNED',
                memories: [],
                updatedAt: NOW.toISOString(),
            },
        });
        expect(outingOf(await outings.get(PARTNER_A, outingId)).isOwner).toBe(
            true,
        );
    });

    it('answers 404 to the partner for a private date, and to another couple', async () => {
        const secret = await outings.createdId(
            PARTNER_A,
            daMimmo(restaurant),
            'PRIVATE',
        );
        expect((await outings.get(PARTNER_A, secret)).status).toBe(200);
        expect(await outings.get(PARTNER_B, secret)).toEqual(NOT_FOUND);
        expect(await outings.get(STRANGER, secret)).toEqual(NOT_FOUND);
        expect(await outings.get(PARTNER_A, UNKNOWN_ID)).toEqual(NOT_FOUND);
    });
});
