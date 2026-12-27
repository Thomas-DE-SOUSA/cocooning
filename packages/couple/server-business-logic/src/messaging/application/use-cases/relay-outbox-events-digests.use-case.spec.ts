import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS,
    NOTIFICATION_DIGEST_QUIET_MS,
} from '../../domain/models/notification-digest';
import { notificationPlanWith } from '../../domain/models/notification-planner';
import { digestedToPartner } from '../../domain/models/push-notification-rules';
import { FlashMessageId } from '../../domain/value-objects/flash-message-id.vo';
import { MessagingTestContext } from '../../__tests__/fixtures/messaging-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/messaging-test.data';
import {
    outboxEventOf,
    PHONE_OF_A,
    PHONE_OF_B,
} from '../../__tests__/fixtures/messaging-test.push-data';

// Fake events of lot B: no context publishes a grouped gesture yet (decision 0081).
const MARKED = 'test.grocery.marked';
const FOUND = 'test.grocery.found';
const WRITTEN = 'test.note.written';
const KIND = PushNotificationKindEnum.NOTE_SHARED;
const nameOf = (data: unknown): string =>
    (data as { readonly name: string }).name;
const groceries = (count: number) =>
    digestedToPartner(({ data }) => ({
        key: 'GROCERIES:HOME',
        kind: KIND,
        category: NotificationCategoryEnum.GROCERIES,
        title: null,
        path: '/lists/groceries/MINE',
        count,
        name: nameOf(data),
    }));
const PLANNER = notificationPlanWith(
    new Map([
        [MARKED, groceries(1)],
        [FOUND, groceries(-1)],
        [
            WRITTEN,
            digestedToPartner(({ aggregateId }) => ({
                key: `NOTE:${aggregateId}`,
                kind: KIND,
                category: NotificationCategoryEnum.NOTES,
                title: 'Noël',
                path: `/lists/${aggregateId}`,
                count: 1,
                name: null,
            })),
        ],
        ['test.nothing.said', digestedToPartner(() => null)],
    ]),
);

describe('Feature: the relay groups the groceries and the writing (R16)', () => {
    let ctx: MessagingTestContext;

    beforeEach(() => {
        ctx = new MessagingTestContext();
        ctx.pairedCoupleProvider.givenPairedCouple(COUPLE_ID, [
            PARTNER_A,
            PARTNER_B,
        ]);
        ctx.givenPushSubscriptionOf(AS_A, PHONE_OF_A);
        ctx.givenPushSubscriptionOf(AS_B, PHONE_OF_B);
    });
    afterEach(() => FlashMessageId.resetForTests());

    let eventNumber = 0;
    const gestures = (...events: ReadonlyArray<[string, string | null]>) =>
        ctx.outboxEventRepository.givenPending(
            events.map(([eventName, name]) => {
                eventNumber += 1;
                return outboxEventOf(eventNumber, eventName, AS_A, { name });
            }),
        );
    const relayAt = (milliseconds: number) => {
        ctx.dateTimeProvider.setNow(new Date(NOW.getTime() + milliseconds));
        return ctx.relayOutboxEventsUseCase(PLANNER).execute();
    };
    const sentDetails = () =>
        ctx.pushNotificationSender.sent.map(({ endpoint, detail, path }) => ({
            endpoint,
            detail,
            path,
        }));

    describe('Scenario: R16, my home changed in a row by the other partner', () => {
        it('rings the other partner once, two minutes after the last gesture, with the count and three names', async () => {
            gestures([MARKED, 'Lait'], [MARKED, 'Déodorant']);
            await relayAt(0);
            gestures([MARKED, 'Lavettes'], [MARKED, 'Pain']);
            await relayAt(60_000);
            await relayAt(60_000 + NOTIFICATION_DIGEST_QUIET_MS - 1);
            expect(ctx.pushNotificationSender.sent).toEqual([]);
            await relayAt(60_000 + NOTIFICATION_DIGEST_QUIET_MS);
            await relayAt(60_000 + NOTIFICATION_DIGEST_QUIET_MS * 2);
            expect(sentDetails()).toEqual([
                {
                    endpoint: PHONE_OF_B,
                    detail: {
                        count: 4,
                        names: ['Lait', 'Déodorant', 'Lavettes'],
                    },
                    path: '/lists/groceries/MINE',
                },
            ]);
            expect(ctx.notificationDigestRepository.stored).toEqual([
                expect.objectContaining({
                    recipientId: PARTNER_B,
                    count: 0,
                    names: [],
                    lastSentAt: new Date(
                        NOW.getTime() + 60_000 + NOTIFICATION_DIGEST_QUIET_MS,
                    ),
                }),
            ]);
        });

        it('counts nothing for a product found again before the digest left', async () => {
            gestures(
                [MARKED, 'Lait'],
                [FOUND, 'Lait'],
                ['test.nothing.said', null],
            );
            await relayAt(0);
            await relayAt(NOTIFICATION_DIGEST_QUIET_MS);
            expect(ctx.pushNotificationSender.sent).toEqual([]);
            expect(ctx.notificationDigestRepository.stored).toEqual([
                expect.objectContaining({
                    count: 0,
                    names: [],
                    lastSentAt: null,
                }),
            ]);
        });
    });

    describe('Scenario: R14, a couple no longer formed', () => {
        it('groups nothing, and marks the events published', async () => {
            ctx.outboxEventRepository.givenPending([
                outboxEventOf(90, MARKED, AS_STRANGER, { name: 'Lait' }),
            ]);
            await relayAt(0);
            expect(ctx.notificationDigestRepository.stored).toEqual([]);
            expect(ctx.outboxEventRepository.pendingEvents).toEqual([]);
        });
    });

    describe('Scenario: R16, the writing in a note', () => {
        it('rings when the other stops writing, at most once an hour', async () => {
            gestures([WRITTEN, null]);
            await relayAt(0);
            await relayAt(NOTIFICATION_DIGEST_QUIET_MS);
            gestures([WRITTEN, null], [WRITTEN, null]);
            await relayAt(NOTIFICATION_DIGEST_QUIET_MS);
            await relayAt(NOTIFICATION_DIGEST_QUIET_MS * 3);
            expect(sentDetails()).toHaveLength(1);
            await relayAt(
                NOTIFICATION_DIGEST_QUIET_MS +
                    NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS,
            );
            expect(sentDetails()).toEqual([
                expect.objectContaining({ detail: { count: 1, names: [] } }),
                expect.objectContaining({ detail: { count: 2, names: [] } }),
            ]);
        });
    });

    describe('Scenario: R18, the recipient switched the groceries off', () => {
        it('sends nothing and empties the digest: nothing is kept for later', async () => {
            await ctx.notificationPreferenceRepository.save(
                {
                    coupleId: COUPLE_ID,
                    partnerId: PARTNER_B,
                    category: NotificationCategoryEnum.GROCERIES,
                    enabled: false,
                },
                NOW,
            );
            gestures([MARKED, 'Lait']);
            await relayAt(0);
            await relayAt(NOTIFICATION_DIGEST_QUIET_MS);
            expect(ctx.pushNotificationSender.sent).toEqual([]);
            expect(ctx.notificationDigestRepository.stored).toEqual([
                expect.objectContaining({ count: 0, names: [] }),
            ]);
        });
    });
});
