import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { CalendarEventSharedEvent } from '../../../agenda/domain/events';
import { NoteSharedEvent } from '../../../notes/domain/events';
import { WishSetAsideEvent } from '../../../wishlist/domain/events';
import { AS_A } from '../../__tests__/fixtures/messaging-test.data';
import { outboxEventOf } from '../../__tests__/fixtures/messaging-test.push-data';
import { FlashMessageSentEvent } from '../events/flash-message-sent.event';
import { PhotoPromptIssuedEvent } from '../events/photo-prompt-issued.event';
import type { OutboxEvent } from './outbox-event';
import { pushNotificationsOf as planOf } from './push-notification-plan';

// The notifications that ring at once: none of these events is grouped (R16).
const pushNotificationsOf = (events: ReadonlyArray<OutboxEvent>) =>
    planOf(events).notifications;

const notice = (eventName: string, data: unknown, eventNumber = 1) =>
    pushNotificationsOf([
        outboxEventOf(eventNumber, eventName, AS_A, data),
    ]).map(({ kind, category, title, detail, path }) => ({
        kind,
        category,
        title,
        detail,
        path,
    }));

describe('Feature: what a notification says and opens (R15, R17, R18)', () => {
    describe('Scenario: R10, a word stays discreet', () => {
        it('says neither text nor title, and opens the messages', () => {
            expect(
                notice(FlashMessageSentEvent.EVENT_NAME, {
                    ownerId: 'a',
                    title: 'never said',
                }),
            ).toEqual([
                {
                    kind: PushNotificationKindEnum.MESSAGE_RECEIVED,
                    category: NotificationCategoryEnum.MESSAGES,
                    title: null,
                    detail: null,
                    path: '/messages',
                },
            ]);
        });

        it('rings the photo prompt in no category, on the messages', () => {
            expect(notice(PhotoPromptIssuedEvent.EVENT_NAME, null)).toEqual([
                {
                    kind: PushNotificationKindEnum.PHOTO_PROMPT_ISSUED,
                    category: null,
                    title: null,
                    detail: null,
                    path: '/messages',
                },
            ]);
        });
    });

    describe('Scenario: R15, R17, the thing by its name', () => {
        it('names a calendar event and opens the agenda on its day', () => {
            expect(
                notice(CalendarEventSharedEvent.EVENT_NAME, {
                    title: 'Dîner chez Léa',
                    day: '2026-12-12',
                }),
            ).toEqual([
                {
                    kind: PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
                    category: NotificationCategoryEnum.AGENDA,
                    title: 'Dîner chez Léa',
                    detail: { day: '2026-12-12' },
                    path: '/agenda?day=2026-12-12',
                },
            ]);
        });

        it.each([
            ['a day that does not exist', { day: '2026-02-30' }],
            ['a day that is no text', { day: 12 }],
        ])('opens the agenda on today for %s', (_label, data) => {
            expect(notice(CalendarEventSharedEvent.EVENT_NAME, data)).toEqual([
                expect.objectContaining({ detail: null, path: '/agenda' }),
            ]);
        });

        it('names a note and a wish when their event carries the title', () => {
            expect(
                notice(NoteSharedEvent.EVENT_NAME, { title: 'Noël' })[0],
            ).toMatchObject({ title: 'Noël' });
            expect(
                notice(WishSetAsideEvent.EVENT_NAME, {
                    claimedByPartner: true,
                    title: 'Sac en cuir',
                })[0],
            ).toMatchObject({ title: 'Sac en cuir' });
        });

        it('names nothing from a title that is no text', () => {
            expect(
                notice(NoteSharedEvent.EVENT_NAME, { title: 3 })[0],
            ).toMatchObject({ title: null });
        });
    });

    describe('Scenario: two notifications of one batch', () => {
        it('rings twice for two notes, once for two words', () => {
            const note = (eventNumber: number, noteId: string) => ({
                ...outboxEventOf(eventNumber, NoteSharedEvent.EVENT_NAME, AS_A),
                aggregateId: noteId,
            });
            const word = (eventNumber: number) =>
                outboxEventOf(
                    eventNumber,
                    FlashMessageSentEvent.EVENT_NAME,
                    AS_A,
                );
            expect(
                pushNotificationsOf([
                    note(1, 'note-1'),
                    note(2, 'note-2'),
                    word(3),
                    word(4),
                ]).map(({ path }) => path),
            ).toEqual(['/lists/note-1', '/lists/note-2', '/messages']);
        });
    });
});
