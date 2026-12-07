import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    FULL_DA_MIMMO,
    NOW,
    PARTNER_A,
    TODAY,
    UNKNOWN_ID,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: read one date (R1)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    const get = (context: typeof AS_A, outingId: string) =>
        ctx.getOutingUseCase().execute(context, { outingId });

    it('gives both partners a shared date, read back from the store with every detail', async () => {
        const outing = ctx.givenOutingOf(AS_A, restaurant, FULL_DA_MIMMO, {
            done: true,
        });
        const memoryId = outing.toSnapshot().memories[0]?.id;
        await expect(get(AS_B, outing.id.getValue())).resolves.toEqual({
            outingId: outing.id.getValue(),
            ownerId: PARTNER_A,
            isOwner: false,
            name: 'Da Mimmo',
            labelId: restaurant.id.getValue(),
            address: '39 Boulevard de Magenta, 75010 Paris',
            countryCode: null,
            area: { kind: 'PARIS_DISTRICT', district: 10 },
            priceRange: 'MEDIUM',
            fixedPriceCents: 2_500,
            cuisine: 'Italienne',
            link: 'https://damimmo.example/',
            note: 'La burrata',
            latitude: 48.8724276,
            longitude: 2.3592417,
            photoId: null,
            visibility: 'SHARED',
            status: 'DONE',
            memories: [
                {
                    outingMemoryId: memoryId,
                    day: TODAY,
                    note: null,
                    photoId: null,
                },
            ],
            updatedAt: NOW,
        });
    });

    it('gives the author their private date', async () => {
        const outing = ctx.givenOutingOf(
            AS_A,
            restaurant,
            {},
            {
                visibility: OutingVisibilityEnum.PRIVATE,
            },
        );
        await expect(get(AS_A, outing.id.getValue())).resolves.toMatchObject({
            isOwner: true,
            visibility: 'PRIVATE',
        });
    });

    describe('Scenario: R1, a date the reader cannot see', () => {
        it.each([
            ['the partner, for a private date of the author', AS_B, true],
            ['another couple', AS_STRANGER, false],
        ])('answers not found to %s', async (_label, context, secret) => {
            const outing = ctx.givenOutingOf(
                AS_A,
                restaurant,
                {},
                {
                    visibility: secret
                        ? OutingVisibilityEnum.PRIVATE
                        : OutingVisibilityEnum.SHARED,
                },
            );
            await expect(
                get(context, outing.id.getValue()),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
        });

        it('answers not found to an unknown or deleted date', async () => {
            const outing = ctx.givenOutingOf(AS_A, restaurant);
            await ctx
                .deleteOutingUseCase()
                .execute(AS_A, { outingId: outing.id.getValue() });
            await expect(get(AS_A, outing.id.getValue())).rejects.toMatchObject(
                { code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND },
            );
            await expect(get(AS_A, UNKNOWN_ID)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
        });
    });
});
