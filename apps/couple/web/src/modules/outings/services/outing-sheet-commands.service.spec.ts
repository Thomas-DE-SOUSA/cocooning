import {
    CreateOutingUseCase,
    EditOutingUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import {
    A_RESTAURANT_OUTING_LABEL,
    AN_OUTING,
    FakeOutingsGateway,
} from '@cocooning/couple-client-business-logic/testing';
import { ok } from '@cocooning/shared-kernel/utils';
import { createOuting, editOuting } from './outing-sheet-commands.service';

const t = (key: string) => key;
const DA_MIMMO = {
    labelId: A_RESTAURANT_OUTING_LABEL.outingLabelId,
    name: ' Da Mimmo ',
    address: '',
    countryCode: null,
    latitude: null,
    longitude: null,
    priceRange: 'MEDIUM',
    fixedPrice: '12,50',
    cuisine: 'Italien',
    link: '',
    note: '',
    visibility: 'SHARED',
};

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the writes of the date sheet sent by the server actions (R1, R3 to R5)', () => {
    let outings: FakeOutingsGateway;

    beforeEach(() => {
        outings = new FakeOutingsGateway();
    });

    it('creates the date read again by the schema, price in cents, and gives back its id', async () => {
        const result = await createOuting(DA_MIMMO, 'RESTAURANT', {
            t,
            createOuting: new CreateOutingUseCase(outings),
        });

        expect(result).toEqual(ok({ outingId: AN_OUTING.outingId }));
        expect(outings.calls).toEqual([
            {
                operation: 'create',
                request: expect.objectContaining({
                    name: 'Da Mimmo',
                    fixedPriceCents: 1250,
                    cuisine: 'Italien',
                    visibility: 'SHARED',
                }),
            },
        ]);
    });

    it('R5: leaves the cuisine out for a label that is not Restaurant', async () => {
        await editOuting(AN_OUTING.outingId, DA_MIMMO, 'CUSTOM', {
            t,
            editOuting: new EditOutingUseCase(outings),
        });

        expect(outings.calls).toEqual([
            expect.objectContaining({
                operation: 'edit',
                request: expect.objectContaining({ cuisine: null }),
            }),
        ]);
    });

    it.each([
        [
            'a date without a label (R3)',
            { ...DA_MIMMO, labelId: '' },
            'RESTAURANT',
        ],
        ['an unknown label kind', DA_MIMMO, 'BAR'],
        [
            'a price that is not one',
            { ...DA_MIMMO, fixedPrice: 'cher' },
            'RESTAURANT',
        ],
    ])('refuses %s without calling the API', async (_label, form, kind) => {
        const result = await createOuting(form, kind, {
            t,
            createOuting: new CreateOutingUseCase(outings),
        });

        expect(codeOf(result)).toBe('VALIDATION_ERROR');
        expect(outings.calls).toEqual([]);
    });

    it('refuses an edit of an invalid date id', async () => {
        const result = await editOuting('x', DA_MIMMO, 'RESTAURANT', {
            t,
            editOuting: new EditOutingUseCase(outings),
        });

        expect(codeOf(result)).toBe('VALIDATION_ERROR');
    });
});
