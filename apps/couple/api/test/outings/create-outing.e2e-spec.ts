import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingCreatedEvent } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { OutingsTestApp } from './outings-test-app';
import {
    ALONE,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    daMimmo,
    outingOf,
    refusal,
} from './outings-test-data';

describe('Feature: a partner creates a date (R1, R3 to R5, R10)', () => {
    const outings = new OutingsTestApp();
    let labels: Record<string, string>;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        labels = await outings.starterLabelIds(PARTNER_A);
    });

    it('answers 201 with the date and its area, and writes its outbox row', async () => {
        const restaurant = labels['Restaurant'] ?? '';
        const response = await outings.create(PARTNER_B, daMimmo(restaurant));
        const { outingId } = outingOf(response);
        expect(response).toEqual({
            status: 201,
            body: {
                outingId,
                ownerId: PARTNER_B,
                isOwner: true,
                ...daMimmo(restaurant),
                area: { kind: 'PARIS_DISTRICT', district: 10 },
                photoId: null,
                visibility: 'SHARED',
                status: 'PLANNED',
                memories: [],
                updatedAt: NOW.toISOString(),
            },
        });
        expect(await readOutingEvents(outings.prisma, outingId)).toEqual([
            {
                eventName: OutingCreatedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: outingId,
                userId: PARTNER_B,
                version: 1,
                published: false,
                eventData: {
                    ownerId: PARTNER_B,
                    visibility: 'SHARED',
                    title: 'Da Mimmo',
                },
            },
        ]);
    });

    it('creates a private date « Rien que pour moi » (R1)', async () => {
        const response = await outings.create(
            PARTNER_A,
            aWalk(labels['Balade'] ?? ''),
            'PRIVATE',
        );
        expect(response.status).toBe(201);
        expect(outingOf(response).visibility).toBe('PRIVATE');
    });

    it('keeps the position and the country of a place found, abroad in the world (R10, decision 0069)', async () => {
        const response = await outings.create(PARTNER_A, {
            ...aWalk(labels['Balade'] ?? ''),
            address: 'Via Roma 1, 00100 Roma',
            countryCode: 'IT',
            latitude: 41.9,
            longitude: 12.49,
        });
        expect(response.status).toBe(201);
        expect(outingOf(response)).toMatchObject({
            countryCode: 'IT',
            area: { kind: 'WORLD', district: null },
            latitude: 41.9,
            longitude: 12.49,
        });
        const { outingId } = outingOf(response);
        expect(outingOf(await outings.get(PARTNER_B, outingId))).toMatchObject({
            latitude: 41.9,
            longitude: 12.49,
        });
    });

    it('refuses a latitude without its longitude with 422', async () => {
        const response = await outings.create(PARTNER_A, {
            ...aWalk(labels['Balade'] ?? ''),
            latitude: 41.9,
        });
        expect(response.status).toBe(422);
    });

    it('refuses a cuisine outside the Restaurant with 422 (R5)', async () => {
        expect(
            await outings.create(PARTNER_A, daMimmo(labels['Bar'] ?? '')),
        ).toEqual(
            refusal(
                422,
                OutingsExceptionCodeEnum.OUTING_CUISINE_NOT_ALLOWED,
                'Only a restaurant has a cuisine',
            ),
        );
    });

    it('refuses a date without a label with 422, and the label of another couple with 404 (R3)', async () => {
        const withoutLabel = Object.fromEntries(
            Object.entries({ ...aWalk(''), visibility: 'SHARED' }).filter(
                ([field]) => field !== 'labelId',
            ),
        );
        expect(
            (
                await outings
                    .as(PARTNER_A)
                    .post(ApiRouterEnum.OUTING_CREATE, withoutLabel)
            ).status,
        ).toBe(422);
        expect(
            await outings.create(STRANGER, aWalk(labels['Bar'] ?? '')),
        ).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_LABEL_NOT_FOUND,
                'Outing label not found',
            ),
        );
    });

    it('answers 404 to a partner without a formed couple, 401 without a session', async () => {
        expect(await outings.create(ALONE, aWalk(labels['Bar'] ?? ''))).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_COUPLE_NOT_PAIRED,
                'The dates need a formed couple',
            ),
        );
        expect(
            (await outings.unauthenticated().get(ApiRouterEnum.OUTING_LIST))
                .status,
        ).toBe(401);
    });
});
