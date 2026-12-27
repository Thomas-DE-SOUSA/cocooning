import {
    GroceryAisleResponseSchema,
    GroceryProductResponseSchema,
} from '@cocooning/couple-contract/groceries';
import {
    OutingLabelResponseSchema,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { PushNotificationKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { MessagingTestApp } from './messaging-test-app';
import { NOW, PARTNER_A, PARTNER_B } from './messaging-test-data';
import { PHONE_OF_A, PHONE_OF_B } from './push-test-data';

const AFTER_THE_QUIET = new Date(NOW.getTime() + 2 * 60 * 1000);

// Decision 0081, R12 to R16 of messaging: the gestures of the other partner, end to end through the relay.
describe('Feature: the relay tells the common gestures of the other partner', () => {
    const messaging = new MessagingTestApp();

    beforeAll(() => messaging.start());
    afterAll(() => messaging.stop());
    beforeEach(async () => {
        await messaging.reset();
        await messaging.subscribe(PARTNER_A, PHONE_OF_A);
        await messaging.subscribe(PARTNER_B, PHONE_OF_B);
    });

    const pushesTo = (endpoint: string) =>
        messaging.pushSender.sent.filter((sent) => sent.endpoint === endpoint);
    const createdAisleId = async (name: string) =>
        GroceryAisleResponseSchema.parse(
            (
                await messaging
                    .as(PARTNER_A)
                    .post(ApiRouterEnum.GROCERY_AISLE_CREATE, { name })
            ).body,
        ).aisleId;
    const createdProductId = async (name: string, aisleId: string) =>
        GroceryProductResponseSchema.parse(
            (
                await messaging
                    .as(PARTNER_A)
                    .post(ApiRouterEnum.GROCERY_PRODUCT_CREATE, {
                        name,
                        aisleId,
                        missingIn: null,
                    })
            ).body,
        ).productId;
    const markedBy = (userId: string, kind: string, productId: string) =>
        messaging
            .as(userId)
            .put(
                ApiRouterEnum.GROCERY_MISSING_PRODUCT_MARK.replace(
                    ':kind',
                    kind,
                ).replace(':productId', productId),
                {},
            );

    describe('Scenario: R16, decision 0087, the groceries put in my home by the other partner, in one notification', () => {
        it('rings the partner whose home it is once, two minutes after the last gesture, with the count and three names; never his own home', async () => {
            const aisle = await createdAisleId('Frais');
            const names = ['Lait', 'Œufs', 'Beurre', 'Yaourts'];
            const ids = await Promise.all(
                names.map((name) => createdProductId(name, aisle)),
            );
            // One after the other: the digest names the first products marked.
            await ids.reduce<Promise<unknown>>(
                (marked, id) =>
                    marked.then(() => markedBy(PARTNER_B, 'PARTNER', id)),
                Promise.resolve(),
            );
            await markedBy(PARTNER_B, 'MINE', ids[0] as string);
            await messaging.relay();
            expect(pushesTo(PHONE_OF_A)).toEqual([]);
            messaging.clock.setNow(AFTER_THE_QUIET);
            await messaging.relay();
            expect(pushesTo(PHONE_OF_A)).toEqual([
                {
                    endpoint: PHONE_OF_A,
                    ownerId: PARTNER_A,
                    kind: PushNotificationKindEnum.GROCERIES_HOME_CHANGED,
                    title: null,
                    detail: { count: 4, names: ['Lait', 'Œufs', 'Beurre'] },
                    path: '/lists/groceries/MINE',
                },
            ]);
            expect(pushesTo(PHONE_OF_B)).toEqual([
                expect.objectContaining({
                    kind: PushNotificationKindEnum.GROCERIES_CATALOG_CHANGED,
                    detail: { count: 5, names: [] },
                    path: '/lists/groceries/MINE/aisles',
                }),
            ]);
        });
    });

    describe('Scenario: R13, a date of « Nos dates », never one of « Mes dates »', () => {
        it('rings the other partner for the shared date only, by its name, on its page', async () => {
            const labelId = OutingLabelResponseSchema.parse(
                (
                    await messaging
                        .as(PARTNER_A)
                        .post(ApiRouterEnum.OUTING_LABEL_CREATE, {
                            name: 'Balade',
                            color: 'SAGE',
                        })
                ).body,
            ).outingLabelId;
            const create = async (name: string, visibility: string) =>
                OutingResponseSchema.parse(
                    (
                        await messaging
                            .as(PARTNER_A)
                            .post(ApiRouterEnum.OUTING_CREATE, {
                                name,
                                labelId,
                                address: null,
                                countryCode: null,
                                priceRange: null,
                                fixedPriceCents: null,
                                cuisine: null,
                                link: null,
                                note: null,
                                latitude: null,
                                longitude: null,
                                visibility,
                            })
                    ).body,
                ).outingId;
            await create('Surprise', 'PRIVATE');
            const shared = await create('Canal Saint-Martin', 'SHARED');
            await messaging.relay();
            expect(pushesTo(PHONE_OF_B)).toEqual([
                {
                    endpoint: PHONE_OF_B,
                    ownerId: PARTNER_B,
                    kind: PushNotificationKindEnum.OUTING_ADDED,
                    title: 'Canal Saint-Martin',
                    detail: null,
                    path: `/dates/${shared}`,
                },
            ]);
        });
    });
});
