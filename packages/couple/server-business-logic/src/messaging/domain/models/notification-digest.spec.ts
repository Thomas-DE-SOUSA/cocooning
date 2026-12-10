import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/messaging-test.data';
import {
    type DigestGesture,
    NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS,
    NOTIFICATION_DIGEST_QUIET_MS,
    type NotificationDigest,
} from './notification-digest';
import { digestsWith, flushOf } from './notification-digest-flush';

const COUPLES = [{ coupleId: COUPLE_ID, partnerIds: [PARTNER_A, PARTNER_B] }];
const at = (milliseconds: number) => new Date(NOW.getTime() + milliseconds);
const QUIET = at(NOTIFICATION_DIGEST_QUIET_MS);

const gesture = (
    count: number,
    name: string | null,
    overrides: Partial<DigestGesture> = {},
): DigestGesture => ({
    coupleId: COUPLE_ID,
    actorId: PARTNER_A,
    key: 'GROCERIES:HOME',
    kind: 'NOTE_SHARED',
    category: 'GROCERIES',
    title: null,
    path: '/lists/groceries/HOME',
    count,
    name,
    ...overrides,
});

const digest = (
    overrides: Partial<NotificationDigest>,
): NotificationDigest => ({
    coupleId: COUPLE_ID,
    recipientId: PARTNER_B,
    key: 'GROCERIES:HOME',
    kind: 'NOTE_SHARED',
    category: 'GROCERIES',
    title: null,
    path: '/lists/groceries/HOME',
    count: 1,
    names: ['Lait'],
    lastGestureAt: NOW,
    lastSentAt: null,
    ...overrides,
});

const fold = (
    gestures: ReadonlyArray<DigestGesture>,
    stored: ReadonlyArray<NotificationDigest> = [],
) => digestsWith(stored, gestures, COUPLES, NOW);

describe('Feature: the gestures grouped in a digest (R16)', () => {
    describe('Scenario: R14, R16, the gestures of one partner', () => {
        it('counts them for the other partner only, three names at most, each once', () => {
            expect(
                fold([
                    gesture(1, 'Lait'),
                    gesture(1, 'Déodorant'),
                    gesture(1, 'Lait'),
                    gesture(1, 'Lavettes'),
                    gesture(1, 'Pain'),
                    gesture(1, null),
                ]),
            ).toEqual([
                digest({
                    count: 6,
                    names: ['Lait', 'Déodorant', 'Lavettes'],
                }),
            ]);
        });

        it('takes back a product found again before the digest left', () => {
            expect(
                fold([gesture(-1, 'Lait')], [digest({ lastSentAt: QUIET })]),
            ).toEqual([digest({ count: 0, names: [], lastSentAt: QUIET })]);
        });

        it('groups nothing for a couple no longer formed', () => {
            expect(
                fold([gesture(1, 'Lait', { coupleId: OTHER_COUPLE_ID })]),
            ).toEqual([]);
        });
    });

    describe('Scenario: R16, the relay flushes the quiet digests', () => {
        it('rings a digest quiet for two minutes and empties it, never one a millisecond younger', () => {
            const quiet = digest({ count: 2, names: ['Lait', 'Pain'] });
            expect(
                flushOf([quiet], at(NOTIFICATION_DIGEST_QUIET_MS - 1)),
            ).toEqual({ notifications: [], emptied: [] });
            expect(flushOf([quiet], QUIET)).toEqual({
                notifications: [
                    {
                        coupleId: COUPLE_ID,
                        kind: 'NOTE_SHARED',
                        category: 'GROCERIES',
                        excludedPartnerId: null,
                        recipientId: PARTNER_B,
                        title: null,
                        detail: { count: 2, names: ['Lait', 'Pain'] },
                        path: '/lists/groceries/HOME',
                    },
                ],
                emptied: [{ ...quiet, count: 0, names: [], lastSentAt: QUIET }],
            });
        });

        it('empties a digest that counts nothing, silently, keeping its last send', () => {
            const empty = digest({ count: -1, names: [], lastSentAt: NOW });
            expect(flushOf([empty], QUIET)).toEqual({
                notifications: [],
                emptied: [{ ...empty, count: 0 }],
            });
        });

        it('rings the writing in a note at most once an hour', () => {
            const note = (lastSentAt: Date | null) =>
                digest({ key: 'NOTE:n1', names: [], lastSentAt });
            const hourAgo = new Date(
                QUIET.getTime() - NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS,
            );
            expect(flushOf([note(null)], QUIET).notifications).toHaveLength(1);
            expect(flushOf([note(hourAgo)], QUIET).notifications).toHaveLength(
                1,
            );
            expect(
                flushOf([note(new Date(hourAgo.getTime() + 1))], QUIET),
            ).toEqual({ notifications: [], emptied: [] });
        });
    });
});
