import {
    type NotificationDigest,
    NotificationDigestRepository,
    PairedCoupleProvider,
} from '@cocooning/couple-server-business-logic/messaging';
import { UnitOfWork } from '@cocooning/shared-kernel/ports';
import { MessagingTestApp } from './messaging-test-app';
import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './messaging-test-data';
import { PHONE_OF_A, PHONE_OF_B } from './push-test-data';

const QUIET_MS = 2 * 60 * 1000;
const at = (milliseconds: number) => new Date(NOW.getTime() + milliseconds);
const digest = (
    overrides: Partial<NotificationDigest> = {},
): NotificationDigest => ({
    coupleId: COUPLE_ID,
    recipientId: PARTNER_B,
    key: 'GROCERIES:HOME',
    kind: 'NOTE_SHARED',
    category: 'GROCERIES',
    title: null,
    path: '/lists/groceries/HOME',
    count: 3,
    names: ['Lait', 'Déodorant', 'Lavettes'],
    lastGestureAt: NOW,
    lastSentAt: null,
    ...overrides,
});

// R16: no context publishes a grouped gesture yet (lot B); the digests are seeded through the repository.
describe('Feature: the digests of the notifications (R16, decision 0081)', () => {
    const messaging = new MessagingTestApp();

    beforeAll(() => messaging.start());
    afterAll(() => messaging.stop());
    beforeEach(() => messaging.reset());

    const digests = () => messaging.get(NotificationDigestRepository);
    const inTransaction = <T>(work: () => Promise<T>) =>
        messaging.get(UnitOfWork).run(work);

    describe('Scenario: the repository', () => {
        it('creates and replaces digests in one statement, read back by couple and key only', async () => {
            const note = digest({
                key: 'NOTE:n1',
                title: 'Noël',
                names: [],
                count: 1,
                lastSentAt: NOW,
            });
            await inTransaction(() =>
                digests().saveAll([
                    digest(),
                    note,
                    digest({
                        coupleId: OTHER_COUPLE_ID,
                        recipientId: STRANGER,
                    }),
                ]),
            );
            await inTransaction(() =>
                digests().saveAll([digest({ count: 4, lastGestureAt: at(1) })]),
            );
            expect(
                await inTransaction(() =>
                    digests().findOfKeys(
                        [COUPLE_ID],
                        ['GROCERIES:HOME', 'NOTE:n1'],
                    ),
                ),
            ).toEqual([digest({ count: 4, lastGestureAt: at(1) }), note]);
        });

        it('claims only the open digests quiet since the given instant', async () => {
            await inTransaction(() =>
                digests().saveAll([
                    digest(),
                    digest({ key: 'NOTE:recent', lastGestureAt: at(1) }),
                    digest({ key: 'NOTE:empty', count: 0, names: [] }),
                ]),
            );
            expect(
                (await inTransaction(() => digests().claimQuiet(NOW))).map(
                    ({ key }) => key,
                ),
            ).toEqual(['GROCERIES:HOME']);
        });
    });

    describe('Scenario: R14, the partners of a formed couple', () => {
        it('reads the partners of the given couples in one query', async () => {
            expect(
                await messaging
                    .get(PairedCoupleProvider)
                    .findPartnersOf([COUPLE_ID, OTHER_COUPLE_ID]),
            ).toEqual([
                {
                    coupleId: COUPLE_ID,
                    partnerIds: expect.arrayContaining([PARTNER_A, PARTNER_B]),
                },
                { coupleId: OTHER_COUPLE_ID, partnerIds: [STRANGER] },
            ]);
        });
    });

    describe('Scenario: R16, the relay rings a quiet digest once', () => {
        it('sends it to the recipient two minutes after the last gesture, then empties it', async () => {
            await messaging.subscribe(PARTNER_A, PHONE_OF_A);
            await messaging.subscribe(PARTNER_B, PHONE_OF_B);
            await inTransaction(() => digests().saveAll([digest()]));
            messaging.clock.setNow(at(QUIET_MS - 1));
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([]);
            messaging.clock.setNow(at(QUIET_MS));
            await messaging.relay();
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([
                {
                    endpoint: PHONE_OF_B,
                    ownerId: PARTNER_B,
                    kind: 'NOTE_SHARED',
                    title: null,
                    detail: {
                        count: 3,
                        names: ['Lait', 'Déodorant', 'Lavettes'],
                    },
                    path: '/lists/groceries/HOME',
                },
            ]);
            expect(
                await inTransaction(() =>
                    digests().findOfKeys([COUPLE_ID], ['GROCERIES:HOME']),
                ),
            ).toEqual([
                digest({ count: 0, names: [], lastSentAt: at(QUIET_MS) }),
            ]);
        });
    });
});
