import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    createTestOutingLabels,
    readOutingEvents,
} from '@cocooning/couple-e2e-shared/fixtures';
import { OutingLabelCreatedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OUTING_LABEL_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import { OutingsTestApp } from './outings-test-app';
import {
    CONCERT,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    outingLabelOf,
} from './outings-test-data';

describe('Feature: a partner creates a date label (R7)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    it('answers 201 with the label of the couple’s own kind, and writes its outbox row', async () => {
        const response = await outings.createLabel(PARTNER_B, {
            name: ' Concert ',
            color: 'OCHRE',
        });
        const { outingLabelId } = outingLabelOf(response);
        expect(response).toEqual({
            status: 201,
            body: {
                outingLabelId,
                ...CONCERT,
                kind: 'CUSTOM',
                updatedAt: NOW.toISOString(),
            },
        });
        expect(await readOutingEvents(outings.prisma, outingLabelId)).toEqual([
            {
                eventName: OutingLabelCreatedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: outingLabelId,
                userId: PARTNER_B,
                version: 1,
                published: false,
                eventData: {
                    ownerId: PARTNER_B,
                    color: 'OCHRE',
                    kind: 'CUSTOM',
                },
            },
        ]);
    });

    it('refuses one more than OUTING_LABEL_MAX_COUNT with 409', async () => {
        await createTestOutingLabels(
            outings.prisma,
            Array.from({ length: OUTING_LABEL_MAX_COUNT }, (_, index) => ({
                outingLabelId: `01936b2e-7c4a-7000-8000-${String(index).padStart(12, '0')}`,
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: `Étiquette ${index}`,
                color: 'SAGE',
                kind: 'CUSTOM',
                createdAt: NOW,
                deletedAt: null,
            })),
        );
        expect(await outings.createLabel(PARTNER_A)).toEqual({
            status: 409,
            body: {
                status: 409,
                code: OutingsExceptionCodeEnum.OUTING_LABEL_LIMIT_REACHED,
                message: 'The couple has as many outing labels as allowed',
                context: { max: OUTING_LABEL_MAX_COUNT },
            },
        });
    });

    it('refuses a colour outside the palette with 422', async () => {
        expect(
            (
                await outings.createLabel(PARTNER_A, {
                    name: 'Sport',
                    color: 'RED',
                })
            ).status,
        ).toBe(422);
    });
});
